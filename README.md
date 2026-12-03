# Shitaabi 2026 · Feedback & Review

Feedback form for Shitaabi 2026, conducted by the students of Jamali English Medium School, Dholka.
Each response is saved as one row in the **Feedback** tab of the records Google Sheet.

The form has four sections:
1. **General information:** name (optional) and role.
2. **Segment ratings (1–5):** Shitaabi Majlis, seating, Barnamaj programme, jaman, coordination, time management, student participation and discipline.
3. **Overall experience:** an overall rating, plus the part they appreciated most.
4. **Suggestions:** three open questions.

Add `?demo` to the address to try the form without saving anything.

## Files

- `index.html`, `css/app.css`, `js/app.js`: the page.
- `js/config.js`: the Apps Script `/exec` URL.
- `apps-script/Code.gs`: the backend. Paste it into the sheet's Apps Script.

## Updating the backend

After changing `Code.gs`, go to Deploy → **Manage deployments** → Edit → Version **New version** → Deploy. This keeps the same URL.
In the editor, `selfCheck()` tests the validation and writes nothing.

The earlier booking site (Bookings, Expenses, Team tabs) is in git history before this change. Its data in the sheet is untouched.
