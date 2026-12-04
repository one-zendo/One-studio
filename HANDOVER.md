# Updating your website — [Business name]

Your website belongs to you. [With One Studio Care: One Studio hosts it for you, and its files are kept on GitHub ([repository link]), where you've been invited to edit your everyday details.] [Without Care: your site files are in the ZIP we sent; you host them yourself, and the steps below work the same way in your own copy of the files.] Your domain stays in your name. Anything else (design, new sections, new pages) is handled by One Studio.

## What you can change yourself

| What | File | Look for |
| --- | --- | --- |
| Opening hours | [file] | `<!-- EDIT: hours -->` |
| Prices | [file] | `<!-- EDIT: prices -->` |
| Phone and email | [file] | `<!-- EDIT: contact -->` |
| Address | [file] | `<!-- EDIT: address -->` |
| Announcement (holiday hours, specials) | [file] | `<!-- EDIT: announcement -->` |

Bookings, open times and booking prices are changed in your booking app ([app name]), not on the website.

## How to make a change

1. Sign in at github.com and open your website repository: [repository link].
2. Open the `site` folder, then the file listed above.
3. Select the pencil icon (Edit this file).
4. Change only the text between `<!-- EDIT: ... -->` and `<!-- /EDIT -->`.
5. Select **Commit changes**, then **Commit changes** again to confirm.
6. Wait about two minutes, then open your website on your phone and check the change.

Not sure about the wording or the code around it? Copy the whole file into Claude or ChatGPT with this message, then paste the result back in step 4:

> Here is a file from my website. Change only the text between `<!-- EDIT: hours -->` and `<!-- /EDIT -->` so it says: [your new hours]. Don't change anything else. Give me back the whole file.

## Rules that keep your site safe

- Change only text between the `EDIT` markers, and never delete the markers themselves.
- Don't change your domain settings; they keep your site and email working.
- If something looks wrong, undo it: open the file, select **History**, open the previous version and copy it back, or email us.

## Anything else

For design changes, new sections or new pages, email onestudio.page@gmail.com.
