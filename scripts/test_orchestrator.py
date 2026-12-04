#!/usr/bin/env python3
"""Tests for scripts/orchestrator.py: gates, retries, human approvals, revision cap, locks, crash recovery.
Run: python3 scripts/test_orchestrator.py   (stdlib only; uses a stub QA gate, no network, no Claude)"""
import json, os, subprocess, sys, tempfile, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ORCH = os.path.join(HERE, "orchestrator.py")
STUB = """import sys,os
site=sys.argv[1]; mode=sys.argv[sys.argv.index('--mode')+1]
f=os.path.join(site,'FAIL_'+mode)
print(('FAIL  stub_'+mode) if os.path.exists(f) else 'PASS  stub'); sys.exit(1 if os.path.exists(f) else 0)
"""
BRIEF = {"SIMULATION": True, "business_name": "Test Co (fictional)", "category": "pet", "city": "Calgary", "package": "Starter CA$189",
         "booking_link": "https://example.com/b", "phone": "403-555-0100", "services": ["a"], "hosting_route": "Care"}


class T(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.mkdtemp()
        self.env = dict(os.environ, OSOPS_HOME=os.path.join(self.d, "home"), OSOPS_QA_GATE=os.path.join(self.d, "stub.py"))
        open(self.env["OSOPS_QA_GATE"], "w").write(STUB)

    def o(self, *a, env=None):
        return subprocess.run([sys.executable, ORCH, *a], env=env or self.env, capture_output=True, text=True)

    def new(self, jid, brief=None, resource=None):
        bp = os.path.join(self.d, jid + ".json"); json.dump(brief or BRIEF, open(bp, "w"))
        site = os.path.join(self.d, jid + "-site"); os.makedirs(site, exist_ok=True)
        args = ["new", jid, "--brief", bp, "--site", site] + (["--resource", resource] if resource else [])
        self.assertEqual(self.o(*args).returncode, 0)
        return site

    def st(self, jid):
        return json.load(open(os.path.join(self.env["OSOPS_HOME"], "jobs", jid, "state.json")))

    def test_happy_path_needs_every_human_gate(self):
        site = self.new("J1")
        self.o("run", "J1"); self.assertEqual(self.st("J1")["status"], "needs_human")  # deposit
        self.o("approve", "J1", "agreement", "--by", "client"); self.o("approve", "J1", "deposit", "--by", "Zee")
        self.o("run", "J1"); self.assertEqual(self.st("J1")["state"], "building")  # no index.html yet -> retry
        open(os.path.join(site, "index.html"), "w").write("<html></html>")
        self.o("resume", "J1"); self.assertEqual(self.st("J1")["state"], "founder_review")
        for k in ("founder", "client", "balance", "golive"):
            self.o("approve", "J1", k, "--by", "Zee" if k != "client" else "client"); self.o("run", "J1")
        s = self.st("J1"); self.assertEqual((s["state"], s["status"]), ("done", "done"))

    def test_incomplete_brief_fails_then_passes(self):
        b = dict(BRIEF, phone="MISSING"); self.new("J2", brief=b)
        self.o("run", "J2"); s = self.st("J2"); self.assertEqual((s["state"], s["status"]), ("intake", "retry"))
        self.assertIn("phone", s["failure_reason"])

    def test_gate_fails_to_max_attempts(self):
        site = self.new("J3"); open(os.path.join(site, "index.html"), "w").write("x"); open(os.path.join(site, "FAIL_preview"), "w").close()
        self.o("approve", "J3", "agreement", "--by", "c"); self.o("approve", "J3", "deposit", "--by", "Zee")
        for _ in range(4):
            self.o("run", "J3")
        s = self.st("J3"); self.assertEqual((s["state"], s["status"]), ("self_qa", "failed")); self.assertEqual(s["attempts"]["qa_preview"], 3)

    def test_duplicate_job_refused(self):
        self.new("JD1", resource="site-x")
        bp = os.path.join(self.d, "d.json"); json.dump(BRIEF, open(bp, "w"))
        r = self.o("new", "JD2", "--brief", bp, "--site", os.path.join(self.d, "other"))
        self.assertNotEqual(r.returncode, 0); self.assertIn("same business", r.stderr)

    def test_parallel_lock_has_one_winner(self):
        sites = []
        for i in range(5):
            b = dict(BRIEF, business_name=f"P{i}")
            sites.append(self.new(f"P{i}", brief=b, resource=f"own-{i}"))
        # five processes race for one shared lock file through the real acquire()
        code = ("import sys,os;sys.path.insert(0,%r);os.environ['OSOPS_HOME']=%r;import importlib,orchestrator as o;"
                "ok,_=o.acquire('race',sys.argv[1]);print('WIN' if ok else 'LOSE')") % (HERE, self.env["OSOPS_HOME"])
        ps = [subprocess.Popen([sys.executable, "-c", code, f"P{i}"], stdout=subprocess.PIPE, text=True, env=self.env) for i in range(5)]
        outs = [p.communicate()[0].strip() for p in ps]
        self.assertEqual(outs.count("WIN"), 1, outs)

    def test_lock_conflict(self):
        a = self.new("JA", resource="shared-site"); b = self.new("JB", brief=dict(BRIEF, business_name="Other Co"), resource="shared-site2")
        # same resource is now refused at intake, so simulate a second job reaching the same lock (e.g. a portfolio edit)
        st = self.st("JB"); st["resource"] = "shared-site"
        json.dump(st, open(os.path.join(self.env["OSOPS_HOME"], "jobs", "JB", "state.json"), "w"))
        for j in ("JA", "JB"):
            self.o("approve", j, "agreement", "--by", "c"); self.o("approve", j, "deposit", "--by", "Zee")
        self.o("run", "JA")  # JA holds the lock while building (no index.html)
        r = self.o("run", "JB"); self.assertIn("lock_conflict", r.stdout); self.assertEqual(self.st("JB")["status"], "waiting_lock")

    def test_crash_recovery(self):
        site = self.new("JC"); open(os.path.join(site, "index.html"), "w").write("x")
        self.o("approve", "JC", "agreement", "--by", "c"); self.o("approve", "JC", "deposit", "--by", "Zee")
        r = self.o("run", "JC", env=dict(self.env, OSOPS_CRASH_AT="self_qa")); self.assertEqual(r.returncode, 9)
        s = self.st("JC"); self.assertIn("in_flight", s)
        self.o("resume", "JC"); self.assertEqual(self.st("JC")["state"], "founder_review")

    def test_third_revision_escalates(self):
        site = self.new("JR"); open(os.path.join(site, "index.html"), "w").write("x")
        for k in ("agreement", "deposit"):
            self.o("approve", "JR", k, "--by", "Zee")
        self.o("run", "JR"); self.o("approve", "JR", "founder", "--by", "Zee"); self.o("run", "JR")
        for _ in range(2):
            self.o("revise", "JR"); self.o("run", "JR")
            self.assertEqual(self.st("JR")["state"], "founder_review")  # each round needs a fresh founder review
            self.o("approve", "JR", "founder", "--by", "Zee"); self.o("run", "JR")
        self.assertEqual(self.st("JR")["revision_rounds"], 2)
        self.o("revise", "JR"); self.o("run", "JR"); self.assertEqual(self.st("JR")["status"], "needs_founder")


if __name__ == "__main__":
    unittest.main(verbosity=2)
