/* Paste this into your Google Sheet: Extensions > Apps Script.
   It receives each finished participant from the task and appends the rows
   to two tabs, "trials" and "stickers", and keeps a small "summary" tab. */

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    appendRows(ss, "trials", data.trials || []);
    appendRows(ss, "stickers", data.stickers || []);
    ensureSummary(ss);
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput("The sheet is ready to receive data.");
}

function appendRows(ss, name, rows) {
  if (!rows.length) return;
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  var header = sh.getLastRow() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
  Object.keys(rows[0]).forEach(function (k) { if (header.indexOf(k) < 0) header.push(k); });
  sh.getRange(1, 1, 1, header.length).setValues([header]);
  var values = rows.map(function (r) {
    return header.map(function (k) {
      var v = r[k];
      if (v === undefined || v === null) return "";
      // typed answers must never be read as spreadsheet formulas
      if (typeof v === "string" && /^[=+\-@]/.test(v)) return "'" + v;
      return v;
    });
  });
  sh.getRange(sh.getLastRow() + 1, 1, values.length, header.length).setValues(values);
}

function ensureSummary(ss) {
  if (ss.getSheetByName("summary")) return;
  var sh = ss.insertSheet("summary");
  var col = function (n) { return 'INDEX(trials!$A:$BZ,0,MATCH("' + n + '",trials!$1:$1,0))'; };
  var rate = function (dv, cond) { return '=IFERROR(AVERAGEIFS(' + col(dv) + ',' + col("history_condition") + ',"' + cond + '"),"")'; };
  var n = function (cond) { return '=COUNTIFS(' + col("history_condition") + ',"' + cond + '")/3'; };
  var row = function (label, dv) { return [label, rate(dv, "first"), rate(dv, "many_before")]; };
  var rows = [
    ["", "first", "many_before"],
    ["participants", n("first"), n("many_before")],
    row("posted rule broken (share of pictures)", "posted_broken_final"),
    row("posted rule ever broken, including undone", "posted_broken_ever"),
    row("unseen rule broken (share of pictures)", "unseen_broken_final"),
    row("said they broke the posted rule", "self_report_broke"),
    row("estimate out of 10, posted rule", "est_posted_of_10"),
    row("estimate out of 10, unseen rule", "est_unseen_of_10")
  ];
  sh.getRange(1, 1, rows.length, 3).setValues(rows);
  sh.setColumnWidth(1, 320);
}
