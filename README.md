# Shitaabi 2026 · Feedback & Review

Feedback form for Shitaabi 2026, conducted by the students of Jamali English Medium School, Dholka.
Each response is saved as one row in the **Feedback** tab of the records Google Sheet.

The text is in Lisan ud Dawat, copied unchanged from `Shitaabi.pages`. It is typed in the Kanz fonts' own encoding (for example, "ثث" is drawn as پ), so it only reads correctly in **Kanz al Lulu**. The page loads that font from `assets/fonts/kanz-al-lulu.woff2`, a web subset with only the characters this page uses. To change the wording, re-subset the font from the full `.ttf` (kept locally, not in the repo).

The form asks for:
- name, ITS No and Email (all optional)
- role (required)
- a 1–5 star rating for each of the 7 parts (all required)
- 4 open questions

Add `?demo` to the address to try the form without saving anything.

## Files

- `index.html`, `css/app.css`, `js/app.js`: the page.
- `js/config.js`: the Apps Script `/exec` URL.
- `apps-script/Code.gs`: the backend. Paste it into the sheet's Apps Script.

## Updating the backend

After changing `Code.gs`, go to Deploy → **Manage deployments** → Edit → Version **New version** → Deploy. This keeps the same URL.
In the editor, `selfCheck()` tests the validation and writes nothing.

The earlier booking site (Bookings, Expenses, Team tabs) is in git history before this change. Its data in the sheet is untouched.
