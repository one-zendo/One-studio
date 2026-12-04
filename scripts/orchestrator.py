#!/usr/bin/env python3
"""One Studio orchestrator (Layer 2): moves a client job through the delivery pipeline ONLY via validation gates.

State store (private, never in the public repo): $OSOPS_HOME (default ./ops/jobs is git-ignored)
  jobs/<id>/state.json   current state, history, attempts, last good state, failure reason
  jobs/<id>/log.jsonl    append-only execution log (one JSON event per line)
  jobs/<id>/brief.json   the job brief (from 04 Client Intake)
  jobs/<id>/approvals/   one JSON file per human approval (founder, client, deposit, balance, go-live)
  jobs/<id>/reports/     gate reports (qa_gate JSON)
  locks/<resource>.lock  one lock per shared resource (a site folder, a repo branch); refuses conflicting edits

Commands
  new <id> --brief brief.json [--site DIR] [--resource NAME]
  advance <id>            try exactly one transition (runs its gate)
  run <id>                advance until the job needs a human, is blocked, failed, or done
  status [<id>]           print state(s)
  resume <id>             recover after a crash: release own stale lock, return to last good state, run
  approve <id> <kind> --by NAME [--note TEXT]   record a human approval (kinds below)
  unblock <id>            clear a Blocked flag after its cause is fixed (e.g. Claude limit reset)
  unlock <resource>       remove a stale lock (refused if the owning process is alive)

Rules this script enforces (Guide v4.1 sec 9, 11, 13):
  * no build before agreement accepted AND deposit verified by Zee
  * no founder review before deterministic QA (preview + independent) PASS
  * no client preview before Zee approval; max 2 revision rounds, then founder decision
  * no launch QA before balance verified; deploy is never run by this script (go-live is Zee's)
  * a gate that fails is retried up to max_attempts; then the job is Failed with the reason
"""
import argparse, datetime as dt, json, os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
HOME = os.environ.get("OSOPS_HOME", os.path.join(REPO, "ops", "jobs"))
JOBS, LOCKS = os.path.join(HOME, "jobs"), os.path.join(HOME, "locks")
MAX_ATTEMPTS = int(os.environ.get("OSOPS_MAX_ATTEMPTS", "3"))
QA_GATE = os.environ.get("OSOPS_QA_GATE", os.path.join(HERE, "qa_gate.py"))

# state -> (next state, gate, who acts in this state)
PIPELINE = [
    ("intake", "brief_ready", "brief_complete", "Grokbot"),
    ("brief_ready", "building", "contract_and_deposit", "Grokbot"),
    ("building", "self_qa", "build_exists", "Claude (frontend-builder)"),
    ("self_qa", "independent_qa", "qa_preview", "Claude (self-QA)"),
    ("independent_qa", "founder_review", "qa_independent", "qa-reviewer + Grokbot"),
    ("founder_review", "client_review", "founder_approved", "Zee"),
    ("client_review", "balance_due", "client_approved", "Client (via Grokbot)"),
    ("balance_due", "launch_qa", "balance_verified", "Zee"),
    ("launch_qa", "ready_to_launch", "qa_launch", "Claude + Grokbot"),
    ("ready_to_launch", "done", "golive_approved", "Zee"),
]
NEXT = {a: (b, g, who) for a, b, g, who in PIPELINE}
HUMAN_GATES = {"founder_approved": "founder", "client_approved": "client", "balance_verified": "balance",
               "golive_approved": "golive", "contract_and_deposit": "deposit"}
REQUIRED_BRIEF = ["business_name", "category", "city", "package", "booking_link", "phone", "services", "hosting_route"]


def now():
    return dt.datetime.now().astimezone().isoformat(timespec="seconds")


def jdir(j):
    return os.path.join(JOBS, j)


def write_json(path, data):
    tmp = path + ".tmp"
    with open(tmp, "w") as f:
        json.dump(data, f, indent=2)
        f.flush(); os.fsync(f.fileno())
    os.replace(tmp, path)  # atomic: a crash leaves either the old or the new state, never half


def log(j, event, **kw):
    rec = {"t": now(), "job": j, "event": event, **kw}
    with open(os.path.join(jdir(j), "log.jsonl"), "a") as f:
        f.write(json.dumps(rec) + "\n")
    print(f"[{j}] {event} " + " ".join(f"{k}={v}" for k, v in kw.items() if k not in ("report",)))


def load(j):
    p = os.path.join(jdir(j), "state.json")
    if not os.path.exists(p):
        sys.exit(f"no job {j}")
    return json.load(open(p))


def save(s):
    s["updated"] = now()
    write_json(os.path.join(jdir(s["id"]), "state.json"), s)


# ---------- locks ----------
def lock_path(res):
    return os.path.join(LOCKS, res.replace("/", "__") + ".lock")


def pid_alive(pid):
    try:
        os.kill(pid, 0); return True
    except (ProcessLookupError, TypeError):
        return False
    except PermissionError:
        return True


def acquire(res, job):
    os.makedirs(LOCKS, exist_ok=True)
    p = lock_path(res)
    try:
        fd = os.open(p, os.O_CREAT | os.O_EXCL | os.O_WRONLY)  # atomic create: only one job can win
        os.write(fd, json.dumps({"job": job, "pid": os.getpid(), "t": now()}).encode()); os.close(fd)
        return True, None
    except FileExistsError:
        try:
            held = json.load(open(p))
        except Exception:
            held = {"job": "?"}
        if held.get("job") == job:
            return True, held  # re-entrant for the same job
        return False, held


def release(res, job):
    p = lock_path(res)
    if os.path.exists(p):
        try:
            held = json.load(open(p))
        except Exception:
            held = {}
        if held.get("job") in (job, None):
            os.remove(p)


# ---------- gates ----------
def approval(j, kind):
    p = os.path.join(jdir(j), "approvals", kind + ".json")
    return json.load(open(p)) if os.path.exists(p) else None


def gate(s, name):
    j = s["id"]
    if name == "brief_complete":
        b = json.load(open(os.path.join(jdir(j), "brief.json")))
        missing = [k for k in REQUIRED_BRIEF if not str(b.get(k, "")).strip() or "MISSING" in str(b.get(k))]
        return (not missing), {"missing": missing}
    if name in HUMAN_GATES:
        kinds = ["agreement", "deposit"] if name == "contract_and_deposit" else [HUMAN_GATES[name]]
        got = {k: approval(j, k) for k in kinds}
        lacking = [k for k, v in got.items() if not v]
        return (not lacking), {"waiting_on": lacking, "needs_human": bool(lacking)}
    if name == "build_exists":
        if not os.path.exists(os.path.join(s["site"], "index.html")) and os.environ.get("OSOPS_BUILDER") == "claude":
            res = dispatch_claude(s)
            if res.get("blocked"):
                return False, {"blocked": res["blocked"]}
        ok = os.path.exists(os.path.join(s["site"], "index.html"))
        return ok, {"site": s["site"], "hint": None if ok else "builder has not produced index.html"}
    if name.startswith("qa_"):
        mode = {"qa_preview": "preview", "qa_independent": "independent", "qa_launch": "launch"}[name]
        os.makedirs(os.path.join(jdir(j), "reports"), exist_ok=True)
        rep = os.path.join(jdir(j), "reports", f"{mode}-{int(time.time())}.json")
        cmd = [sys.executable, QA_GATE, s["site"], "--mode", mode, "--json", rep]
        if os.environ.get("OSOPS_NO_LIGHTHOUSE"):
            cmd.append("--no-lighthouse")
        r = subprocess.run(cmd, capture_output=True, text=True)
        fails = [l for l in r.stdout.splitlines() if l.startswith("FAIL")]
        return r.returncode == 0, {"report": rep, "fails": fails, "tooling_error": r.returncode == 2}
    raise ValueError(name)


CLAUDE = os.environ.get("OSOPS_CLAUDE", os.path.expanduser("~/.local/bin/claude"))
LIMIT_MARKERS = ("hit your", "usage limit", "limit reached", "rate limit")


def dispatch_claude(s):
    """Hand the build to Claude Code headless with the frontend-builder subagent. Detects the usage limit -> Blocked."""
    prompt = (f"Use the frontend-builder subagent. Build the site for job {s['id']} from the brief at "
              f"{os.path.join(jdir(s['id']), 'brief.json')} into {s['site']} following AGENTS.md, DESIGN-PRINCIPLE.md "
              f"and .claude/agents/frontend-builder.md. Static HTML/CSS only. Do not push, deploy or email.")
    try:
        r = subprocess.run([CLAUDE, "-p", prompt, "--permission-mode", "acceptEdits"], cwd=REPO,
                           capture_output=True, text=True, timeout=1800)
    except (FileNotFoundError, subprocess.TimeoutExpired) as e:
        return {"blocked": f"Claude unavailable: {e!r}"}
    out = (r.stdout + r.stderr).strip()
    log(s["id"], "claude_dispatch", rc=r.returncode, tail=out[-200:])
    if r.returncode != 0 or any(m in out.lower() for m in LIMIT_MARKERS) and not os.path.exists(os.path.join(s["site"], "index.html")):
        return {"blocked": "Claude: " + out[-160:]}
    return {}


# ---------- transitions ----------
def advance(j):
    s = load(j)
    if s["status"] in ("done", "failed"):
        return s, "stop"
    if s.get("blocked"):
        log(j, "still_blocked", reason=s["blocked"]); return s, "stop"
    cur = s["state"]
    if cur == "client_review" and s.get("revision_requested"):
        if s["revision_rounds"] >= 2:
            s["status"] = "needs_founder"; s["failure_reason"] = "client asked for a 3rd revision round; quote via Zee (Guide sec 9)"
            save(s); log(j, "escalate_founder", reason=s["failure_reason"]); return s, "stop"
        s["revision_rounds"] += 1; s["revision_requested"] = False
        s["history"].append({"from": cur, "to": "building", "t": now(), "why": f"revision round {s['revision_rounds']}"})
        s["state"] = "building"; s["last_good_state"] = "building"; save(s)
        log(j, "revision_round", round=s["revision_rounds"]); return s, "moved"
    nxt, gname, who = NEXT[cur]
    ok_lock, held = acquire(s["resource"], j)
    if not ok_lock:
        s["status"] = "waiting_lock"; save(s)
        log(j, "lock_conflict", resource=s["resource"], held_by=held.get("job"), since=held.get("t"))
        return s, "stop"
    s["status"] = "running"; s["in_flight"] = {"from": cur, "to": nxt, "gate": gname, "t": now()}; save(s)
    if os.environ.get("OSOPS_CRASH_AT") == cur:  # test hook: simulate the runner dying mid-transition
        log(j, "simulated_crash", at=cur); os._exit(9)
    s["attempts"][gname] = s["attempts"].get(gname, 0) + 1
    try:
        ok, info = gate(s, gname)
    except Exception as e:  # a crashing gate is a failure, never a pass
        ok, info = False, {"exception": repr(e)}
    s.pop("in_flight", None)
    if ok:
        s["history"].append({"from": cur, "to": nxt, "t": now(), "gate": gname})
        s["state"] = nxt; s["last_good_state"] = nxt; s["failure_reason"] = None
        s["status"] = "done" if nxt == "done" else "ready"
        save(s); log(j, "gate_pass", gate=gname, to=nxt, attempt=s["attempts"][gname], report=info.get("report"))
        if nxt in ("founder_review", "done") or nxt == "client_review":
            release(s["resource"], j)  # nobody edits while humans review
        return s, "moved"
    if info.get("blocked"):
        s["attempts"][gname] -= 1; s["blocked"] = info["blocked"]; s["status"] = "blocked"
        s["failure_reason"] = info["blocked"]; save(s); log(j, "blocked", gate=gname, reason=info["blocked"])
        release(s["resource"], j)
        return s, "stop"
    if info.get("needs_human"):
        s["status"] = "needs_human"; s["attempts"][gname] -= 1
        s["failure_reason"] = f"waiting on {', '.join(info['waiting_on'])} ({who})"
        save(s); log(j, "needs_human", gate=gname, waiting_on=info["waiting_on"])
        release(s["resource"], j)
        return s, "stop"
    s["failure_reason"] = f"{gname} failed: {info}"
    if s["attempts"][gname] >= MAX_ATTEMPTS:
        s["status"] = "failed"; save(s)
        log(j, "gate_fail_final", gate=gname, attempts=s["attempts"][gname], info=info)
        release(s["resource"], j)
        return s, "stop"
    s["status"] = "retry"; save(s)
    log(j, "gate_fail", gate=gname, attempt=s["attempts"][gname], of=MAX_ATTEMPTS, info=info)
    return s, "stop"


def run(j):
    while True:
        s, r = advance(j)
        if r != "moved" or s["status"] in ("done", "failed"):
            return s


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    n = sub.add_parser("new"); n.add_argument("id"); n.add_argument("--brief", required=True)
    n.add_argument("--site"); n.add_argument("--resource")
    n.add_argument("--allow-duplicate", action="store_true", help="only with Zee's say-so")
    for c in ("advance", "run", "resume", "unblock"):
        sub.add_parser(c).add_argument("id")
    st = sub.add_parser("status"); st.add_argument("id", nargs="?")
    a2 = sub.add_parser("approve"); a2.add_argument("id")
    a2.add_argument("kind", choices=["agreement", "deposit", "founder", "client", "balance", "golive"])
    a2.add_argument("--by", required=True); a2.add_argument("--note", default="")
    rv = sub.add_parser("revise"); rv.add_argument("id"); rv.add_argument("--note", default="")
    bl = sub.add_parser("block"); bl.add_argument("id"); bl.add_argument("--reason", required=True)
    ul = sub.add_parser("unlock"); ul.add_argument("resource")
    a = ap.parse_args()
    os.makedirs(JOBS, exist_ok=True)
    if a.cmd == "new":
        d = jdir(a.id)
        if os.path.exists(d):
            sys.exit(f"job {a.id} exists")
        brief = json.load(open(a.brief))
        site = os.path.abspath(a.site or os.path.join(d, "site"))
        resource = a.resource or os.path.basename(site)
        name = " ".join(str(brief.get("business_name", "")).lower().split())
        for other in sorted(os.listdir(JOBS)):
            try:
                o = json.load(open(os.path.join(jdir(other), "state.json")))
                ob = json.load(open(os.path.join(jdir(other), "brief.json")))
            except (FileNotFoundError, json.JSONDecodeError):
                continue
            if o["status"] in ("done", "failed") or a.allow_duplicate:
                continue
            same_name = name and " ".join(str(ob.get("business_name", "")).lower().split()) == name
            if o["resource"] == resource or o["site"] == site or same_name:
                sys.exit(f"refused: active job {other} already covers this client/resource "
                         f"({'same business' if same_name else 'same site/resource'}). Merge into {other} instead.")
        os.makedirs(os.path.join(d, "approvals"))
        write_json(os.path.join(d, "brief.json"), brief)
        s = {"id": a.id, "created": now(), "state": "intake", "status": "ready", "last_good_state": "intake",
             "site": site, "resource": resource, "attempts": {}, "revision_rounds": 0,
             "history": [], "failure_reason": None, "blocked": None, "simulation": bool(brief.get("SIMULATION"))}
        save(s); log(a.id, "created", resource=s["resource"], simulation=s["simulation"])
    elif a.cmd == "advance":
        advance(a.id)
    elif a.cmd == "run":
        s = run(a.id); print(f"[{a.id}] stopped at {s['state']} status={s['status']} reason={s.get('failure_reason')}")
    elif a.cmd == "resume":
        s = load(a.id)
        if s.get("in_flight"):
            log(a.id, "recover_in_flight", interrupted=s["in_flight"], back_to=s["last_good_state"])
            s.pop("in_flight"); s["state"] = s["last_good_state"]; s["status"] = "ready"
            p = lock_path(s["resource"])
            if os.path.exists(p):
                held = json.load(open(p))
                if held.get("job") == a.id and not pid_alive(held.get("pid")):
                    os.remove(p); log(a.id, "stale_lock_released", resource=s["resource"], dead_pid=held.get("pid"))
            save(s)
        elif s["status"] in ("retry", "waiting_lock", "needs_human", "failed"):
            if s["status"] == "failed":
                s["attempts"] = {k: 0 for k in s["attempts"]}
            s["status"] = "ready"; save(s); log(a.id, "resumed", from_state=s["state"])
        s = run(a.id); print(f"[{a.id}] stopped at {s['state']} status={s['status']} reason={s.get('failure_reason')}")
    elif a.cmd == "approve":
        rec = {"kind": a.kind, "by": a.by, "note": a.note, "t": now(), "simulation": load(a.id).get("simulation")}
        write_json(os.path.join(jdir(a.id), "approvals", a.kind + ".json"), rec)
        if a.kind == "client":
            s = load(a.id); s["revision_requested"] = False; save(s)
        log(a.id, "approval_recorded", kind=a.kind, by=a.by)
    elif a.cmd == "revise":
        s = load(a.id)
        if s["state"] != "client_review":
            sys.exit(f"refused: revise only from client_review (job is in {s['state']})")
        arch = os.path.join(jdir(a.id), "approvals", "archive"); os.makedirs(arch, exist_ok=True)
        for k in ("founder", "client"):  # a new round needs a fresh founder review and client approval
            p = os.path.join(jdir(a.id), "approvals", k + ".json")
            if os.path.exists(p):
                os.replace(p, os.path.join(arch, f"{k}-round{s['revision_rounds']}.json"))
        s["revision_requested"] = True; s["status"] = "ready"; save(s); log(a.id, "revision_requested", note=a.note)
    elif a.cmd == "block":
        s = load(a.id); s["blocked"] = a.reason; s["status"] = "blocked"; save(s); log(a.id, "blocked", reason=a.reason)
    elif a.cmd == "unblock":
        s = load(a.id); log(a.id, "unblocked", was=s.get("blocked")); s["blocked"] = None; s["status"] = "ready"; save(s)
    elif a.cmd == "unlock":
        p = lock_path(a.resource)
        if not os.path.exists(p):
            print("no lock"); return
        held = json.load(open(p))
        if pid_alive(held.get("pid")) and held.get("pid") != os.getpid():
            sys.exit(f"refused: lock held by live process {held}")
        os.remove(p); print(f"removed stale lock {held}")
    elif a.cmd == "status":
        ids = [a.id] if a.id else sorted(os.listdir(JOBS))
        for j in ids:
            s = load(j)
            print(f"{j:14} {s['state']:16} {s['status']:13} rounds={s['revision_rounds']} {s.get('failure_reason') or ''}"[:220])


if __name__ == "__main__":
    main()
