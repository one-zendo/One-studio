# Updating your website — [Business name]

You can change your everyday details yourself. Everything else (design, new sections, new pages) is handled by One Studio.

## What you can change yourself

| What | File | Look for |
| --- | --- | --- |
| Opening hours | [file] | `<!-- EDIT: hours -->` |
| Prices | [file] | `<!-- EDIT: prices -->` |
| Phone and email | [file] | `<!-- EDIT: contact -->` |
| Address | [file] | `<!-- EDIT: address -->` |
| Announcement (holiday hours, specials) | [file] | `<!-- EDIT: announcement -->` |

Bookings, open times and booking prices are changed in your booking app ([app name]), not on the website.

## How to make a change with AI

1. Open the file listed above in [where the files live, e.g. your GitHub or Cloudflare account].
2. Copy the whole file into Claude or ChatGPT with this message:

   > Here is a file from my website. Change only the text between `<!-- EDIT: hours -->` and `<!-- /EDIT -->` so it says: [your new hours]. Don't change anything else. Give me back the whole file.

3. Paste the result back in place of the old file and save.
4. Open your website on your phone and check the change.

## Rules that keep your site safe

- Change only text between the `EDIT` markers.
- Never delete the markers themselves.
- If something looks wrong, undo your change. On GitHub, open the file's history and restore the last version.

## Anything else

For design changes, new sections or new pages, email onestudio.page@gmail.com.
