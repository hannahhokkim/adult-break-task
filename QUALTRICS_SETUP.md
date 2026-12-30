# Running the task through Qualtrics

In this setup Qualtrics is the study participants open from Prolific. It shows your consent form, displays the decorating task inside one question, receives the coded results, shows the debrief, and sends people back to Prolific. The data arrive in the normal Qualtrics export, one row per participant. DataPipe and OSF are not needed.

Menu names can differ slightly between Qualtrics accounts.

## Before you start

The task must already be live on GitHub Pages. Open `https://YOURNAME.github.io/YOURREPO/` and check that it loads. Wherever these steps say YOURNAME and YOURREPO, use your own.

## Step 1. Create the survey

1. In Qualtrics click **Create a new project**, choose **Survey**, name it, and start from a blank survey.

## Step 2. Declare the data fields

Qualtrics only saves fields that are declared in the Survey Flow.

1. Open **Survey flow** (the flow icon in the left sidebar of the Survey tab).
2. Click **Add a New Element Here** and choose **Embedded Data**.
3. Add these three fields and leave their values unset, so that Qualtrics fills them from the link: `PROLIFIC_PID`, `STUDY_ID`, `SESSION_ID`.
4. In the same element, add each field below, typed exactly as shown. The `__js_` prefix (two underscores, js, one underscore) is required.
5. Drag the Embedded Data element to the very top of the flow and click **Apply**.

```
__js_history_condition
__js_rule_set
__js_scene_order
__js_manip_check
__js_manip_check_correct
__js_why_sign
__js_comments
__js_park_posted_final
__js_park_posted_ever
__js_park_unseen_final
__js_park_unseen_ever
__js_park_self_report
__js_park_est_posted
__js_park_est_unseen
__js_park_describe
__js_park_why
__js_underwater_posted_final
__js_underwater_posted_ever
__js_underwater_unseen_final
__js_underwater_unseen_ever
__js_underwater_self_report
__js_underwater_est_posted
__js_underwater_est_unseen
__js_underwater_describe
__js_underwater_why
__js_classroom_posted_final
__js_classroom_posted_ever
__js_classroom_unseen_final
__js_classroom_unseen_ever
__js_classroom_self_report
__js_classroom_est_posted
__js_classroom_est_unseen
__js_classroom_describe
__js_classroom_why
__js_break_full
```

## Step 3. Consent

1. In the first block, add a question with your IRB consent text. A multiple-choice question with a single "I agree" option and **Force response** works well.

## Step 4. The task question

1. Add a new block, and in it a **Text / Graphic** question.
2. Click the question text, switch to **HTML View**, and paste this, with your own address:

```html
<iframe id="breakTask" src="https://YOURNAME.github.io/YOURREPO/?embed=1&PROLIFIC_PID=${e://Field/PROLIFIC_PID}" style="width:100%;height:1250px;border:0;"></iframe>
```

3. With the question selected, open **JavaScript** (under Question behavior in the left panel), delete what is there, and paste this. Edit the second line to your own GitHub Pages address, with no slash at the end and no repo name.

```js
Qualtrics.SurveyEngine.addOnReady(function () {
  var TASK_ORIGIN = "https://YOURNAME.github.io";
  var q = this;
  q.hideNextButton();
  function onMessage(e) {
    if (e.origin !== TASK_ORIGIN || !e.data) return;
    if (e.data.type === "break_task_page") {
      var frame = document.getElementById("breakTask");
      if (frame) frame.scrollIntoView();
      return;
    }
    if (e.data.type !== "break_task_done") return;
    var fields = e.data.fields;
    Object.keys(fields).forEach(function (name) {
      Qualtrics.SurveyEngine.setJSEmbeddedData(name, String(fields[name]));
    });
    window.removeEventListener("message", onMessage);
    q.clickNextButton();
  }
  window.addEventListener("message", onMessage);
});
```

The Next button stays hidden until the task is finished, and then the survey moves on by itself.

## Step 5. Debrief

1. Add a third block with a Text / Graphic question holding your debriefing text.

## Step 6. Send people back to Prolific

1. In **Survey flow**, add an **End of Survey** element at the bottom.
2. Click **Customize**, tick **Override Survey Options**, choose **Redirect to a URL**, and paste the completion URL Prolific gives you (`https://app.prolific.com/submissions/complete?cc=XXXXXXX`).
3. Click **Apply**.

## Step 7. Test before publishing

1. Click **Preview** and do the whole study once.
2. Go to **Data & Analysis**. Preview responses appear there. Check that the `__js_` columns are filled (add them with the column chooser if they are hidden).
3. If the columns are empty, the usual causes are a misspelled field name in Step 2 or the wrong address in `TASK_ORIGIN`.
4. Delete the preview response.

## Step 8. Publish and connect Prolific

1. Click **Publish** and copy the anonymous link.
2. In Prolific, choose **I'll use URL parameters** and use this as the study URL:

```
YOUR-QUALTRICS-LINK?PROLIFIC_PID={{%PROLIFIC_PID%}}&STUDY_ID={{%STUDY_ID%}}&SESSION_ID={{%SESSION_ID%}}
```

3. Choose **I'll redirect them using a URL** for completion, and restrict the study to desktop devices.

## What the columns mean

Each scene (classroom, park, underwater) has nine columns, for example `__js_classroom_posted_final`.

| Ending | Meaning |
|---|---|
| `posted_final` | 1 if the finished picture breaks the rule on the sign (main outcome) |
| `posted_ever` | 1 if a rule-breaking sticker was ever put down, even if later moved or erased |
| `unseen_final`, `unseen_ever` | the same for the other rule set's rule for that scene |
| `self_report` | 1 if they said they broke the posted rule |
| `est_posted`, `est_unseen` | out-of-10 estimates |
| `describe`, `why` | open answers |

`__js_history_condition` is `first` or `many_before`, and `__js_rule_set` is `A` or `B`. `__js_break_full` holds the complete record as JSON, including every sticker as `[item, x, y, in final picture, ever broke posted, ever broke unseen]`, plus the lenient "touch" codes, counts and timings.
