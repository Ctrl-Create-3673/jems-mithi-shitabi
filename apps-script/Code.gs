/************************************************
 SHITAABI 2026 FEEDBACK — JSON API (Code.gs)
 Jamali English Medium School, Dholka.
 Frontend (index.html on GitHub Pages / Vercel) posts each response here; it is saved as one row in the "Feedback" tab.

 Setup: paste this file as Code.gs in the sheet's Apps Script and save.
 Deploy → Manage deployments → Edit → Version: New version → Deploy (keeps the same /exec URL).
 Earlier tabs (Bookings, Expenses, Team, ...) are left untouched.
************************************************/

const ROLES = ["Guest", "Parent", "Teacher", "Student", "Khidmat Guzaar", "Other"];
// [request key, column heading] — keep in step with SEGMENTS in js/app.js
const SEGMENTS = [["majlis", "Shitaabi Majlis"], ["seating", "Seating Arrangements"], ["barnamaj", "Barnamaj Programme"], ["jaman", "Jaman Arrangements"],
  ["coordination", "Overall Coordination"], ["time", "Time Management"], ["students", "Student Participation and Discipline"]];
const FEEDBACK_HEADERS = ["Submitted At", "Name", "Role"].concat(SEGMENTS.map(s => s[1]),
  ["Overall Experience", "Most Appreciated Part", "Liked Most", "Could Be Better", "Suggestions"]);

function doGet() { return json({ ok: true, app: "Shitaabi 2026 Feedback API" }); }

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    if (req.action !== "feedback") return json({ ok: false, error: "Unknown action." });
    feedbackRow(req); // validates before anything is written
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: err instanceof SyntaxError ? "Bad request." : err.message });
  }
}

function feedbackRow(req) {
  if (req.website) throw new Error("Bad request."); // honeypot field, hidden from people
  if (ROLES.indexOf(req.role) < 0) throw new Error("Please choose your role.");
  const r = req.ratings || {};
  const stars = SEGMENTS.concat([["overall", "Overall experience"]]).map(s => {
    const n = Number(r[s[0]]);
    if (!Number.isInteger(n) || n < 1 || n > 5) throw new Error("Please rate " + s[1] + " from 1 to 5.");
    return n;
  });
  const appreciated = SEGMENTS.some(s => s[1] === req.appreciated) ? req.appreciated : "";
  const row = [new Date(), clean(req.name, 80), req.role].concat(stars, [appreciated, clean(req.liked), clean(req.better), clean(req.suggestions)]);
  if (req.dryRun) return row; // used by selfCheck
  tab().appendRow(row);
  return row;
}

function clean(v, max) { return String(v == null ? "" : v).trim().replace(/^[=+\-@]/, "'$&").slice(0, max || 1000); } // leading = + - @ would run as a formula
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function tab() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("Feedback");
  if (!sh) { sh = ss.insertSheet("Feedback"); sh.appendRow(FEEDBACK_HEADERS); sh.setFrozenRows(1); }
  return sh;
}

/** Run from the editor: throws if validation is broken. Writes nothing. */
function selfCheck() {
  const good = { role: "Parent", ratings: { majlis: 5, seating: 4, barnamaj: 3, jaman: 2, coordination: 1, time: 5, students: 4, overall: 5 }, liked: "=1+1", dryRun: true };
  const row = feedbackRow(good);
  if (row.length !== FEEDBACK_HEADERS.length || row[10] !== 5 || row[12] !== "'=1+1") throw new Error("Row layout broken.");
  ["website", "role", "ratings"].forEach(k => {
    const bad = JSON.parse(JSON.stringify(good)); if (k === "website") bad.website = "x"; else if (k === "role") bad.role = "Boss"; else bad.ratings.time = 6;
    try { feedbackRow(bad); } catch (e) { return; }
    throw new Error("Accepted bad " + k + ".");
  });
  Logger.log("OK: %s columns, validation works.", FEEDBACK_HEADERS.length);
}
