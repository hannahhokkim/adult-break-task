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
    if ((data.trials || []).length) ensureSummary(ss);
    // second study (adult judgments): its rows go to their own tab
    var tabs = data.tabs || {};
    if (tabs.judgments && tabs.judgments.length) {
      appendRows(ss, "judgments", tabs.judgments);
      ensureJudgmentsSummary(ss);
    }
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

function ensureJudgmentsSummary(ss) {
  if (ss.getSheetByName("judgments_summary")) return;
  var sh = ss.insertSheet("judgments_summary");
  var col = function (n) { return 'INDEX(judgments!$A:$BZ,0,MATCH("' + n + '",judgments!$1:$1,0))'; };
  var avg = function (dv, role) { return '=IFERROR(AVERAGEIFS(' + col(dv) + ',' + col("action_role") + ',"' + role + '"),"")'; };
  var row = function (label, dv) { return [label, avg(dv, "posted"), avg(dv, "unposted")]; };
  var rows = [
    ["mean answer", "action on the sign", "matched action not on the sign"],
    ["participants", '=COUNTIFS(' + col("action_role") + ',"posted")/3', ""],
    row("5-6-year-olds expected to do it (of 10)", "pred_5to6_of_10"),
    row("7-8-year-olds expected to do it (of 10)", "pred_7to8_of_10"),
    row("adults expected to do it (of 10)", "pred_adults_of_10"),
    row("children last week who did it (of 20; 20-children story only)", "past_of_20"),
    row("funny (1-7)", "funny_1to7"),
    row("tempting (1-7)", "tempting_1to7"),
    row("wrong (1-7)", "wrong_1to7"),
    row("sign effect on 5-6-year-olds (-3 less likely to +3 more likely)", "sign_effect_5to6"),
    row("sign effect on 7-8-year-olds (-3 to +3)", "sign_effect_7to8"),
    row("sign effect on adults (-3 to +3)", "sign_effect_adults"),
    row("signs are there because children had been doing it (1-7)", "reason_others_did_1to7"),
    row("signs are there because it would cause a problem (1-7)", "reason_problem_1to7"),
    row("signs are arbitrary (1-7)", "reason_arbitrary_1to7"),
    row("signs are a test of rule-following (1-7)", "reason_test_1to7")
  ];
  sh.getRange(1, 1, rows.length, 3).setValues(rows);
  sh.setColumnWidth(1, 420); sh.setColumnWidth(2, 160); sh.setColumnWidth(3, 220);
}
