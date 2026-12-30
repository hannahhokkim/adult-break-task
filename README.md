# Adult rule-breaking decorating task

One self-contained file (`index.html`). Adults decorate three scenes with stickers while a sign posts one rule per scene. Every sticker's position is recorded and rule-breaking is coded automatically.

## Design

| Factor | Levels | How assigned |
|---|---|---|
| `history_condition` | `first` / `many_before` (20 people last week) | random, or fixed by the link (`?history=first`, `?history=many_before`); `?history=none` gives the original version, a sign with no story |
| `rule_set` | `A` / `B` | random, between participants |
| scene order | classroom, park, underwater | shuffled per participant |

| Scene | Set A sign | Set B sign |
|---|---|---|
| classroom | No cats on the desk | No dogs on the chalkboard |
| park | No fish on the mountain | No poop in the lake |
| underwater | No suns underwater | No moons underwater |

The set a participant does not see is their "unseen" rule set, coded from the same pictures.

## Setup

There are two ways to run it. To run it inside a Qualtrics survey, with the data arriving in the Qualtrics export, follow `QUALTRICS_SETUP.md` (only step 4 below is also needed). To run it standalone, follow all the steps below.

1. **Data storage (Google Sheet).** Create a Google Sheet, open Extensions -> Apps Script, replace the contents with `google_sheet_script.gs`, then Deploy -> New deployment -> Web app, with "Execute as: Me" and "Who has access: Anyone". Copy the web app URL into `SHEET_URL` at the top of `index.html`. Each finished participant is appended to a `trials` tab (3 rows each) and a `stickers` tab, and a `summary` tab shows rule-breaking rates by condition. Export with File -> Download.

   Alternative: **DataPipe -> OSF.** Create an OSF project, then an experiment at https://pipe.jspsych.org linked to it, and switch on data collection. Paste the experiment ID into `DATAPIPE_ID` at the top of `index.html`.
2. **Prolific code.** Paste your completion code into `PROLIFIC_COMPLETION_CODE`.
3. **Consent and debrief.** Replace the placeholder text in `CONSENT_HTML` and `DEBRIEF_HTML`.
4. **GitHub Pages.** Put `index.html` in a public repo, then Settings -> Pages -> Deploy from branch -> `main`.
5. **Prolific study URL:**
   `https://YOURNAME.github.io/YOURREPO/?PROLIFIC_PID={{%PROLIFIC_PID%}}&STUDY_ID={{%STUDY_ID%}}&SESSION_ID={{%SESSION_ID%}}`
   Restrict the study to desktop devices.

While `SHEET_URL` and `DATAPIPE_ID` are both empty the task runs in test mode: nothing uploads and the two data files are offered as downloads on the last page.

Testing options (add to the URL): `?debug=1` outlines the coded zones and shows live coding; `?history=first` or `?history=many_before` and `?rules=A` or `?rules=B` force a condition.

## Data

With a Google Sheet these are the `trials` and `stickers` tabs; with DataPipe, two CSV files per participant.

### `*_trials.csv` (3 rows per participant, one per scene; the analysis file)

| Column | Meaning |
|---|---|
| `history_condition`, `rule_set`, `scene`, `trial_index` | design |
| `posted_broken_final` | **1 if the finished picture breaks the posted rule** (main DV) |
| `posted_broken_ever` | 1 if a rule-breaking sticker was ever dropped, even if later moved or erased |
| `posted_n_final` | number of rule-breaking stickers in the finished picture |
| `posted_touch_final`, `posted_touch_ever` | lenient code: the sticker's body overlaps the zone even if its centre is outside |
| `posted_item_n_final`, `posted_item_n_placed` | how many of the forbidden item were used anywhere |
| `unseen_*` | the same seven columns for the rule from the other set |
| `comp_rule_first_correct`, `comp_rule_attempts` | check before each picture ("What does the sign say?"): 1 if right first time, and how many tries it took |
| `comp_history_first_correct`, `comp_history_attempts` | check before the first picture ("How many people did this task before you?") |
| `self_report_broke` | "Did you put any ... on the picture?" (1 = yes) |
| `est_posted_of_10`, `est_unseen_of_10` | estimates for 10 later participants; `estimate_order` gives question order |
| `describe`, `why`, `why_sign`, `comments` | open responses |
| `manip_check`, `manip_check_correct` | recall of first / many before |
| `n_stickers_final`, `n_stickers_placed`, `n_stickers_removed`, `intro_ms`, `decorate_ms`, `total_ms` | effort and timing |

### `*_stickers.csv` (one row per sticker ever placed)

Item, final `x`,`y` (scene is 800 x 500, origin top-left), `in_final_picture`, `in_zones`, per-sticker break flags, and `path` (every drop position with its time, `x y ms;x y ms`).

## Coding rule

A sticker breaks a rule when it is the forbidden item and its **centre** is inside the zone. Zones are defined in `ZONES` in `index.html`:

- desk: the tabletop plus a 25 px band above its back edge
- chalkboard: the board including its frame
- mountain: the mountain triangle
- lake: the lake ellipse
- underwater: everything below the waterline (the top 85 px is sky, so a sun or moon in the sky does not break the rule)

## Second study: adult judgments (`judgments/index.html`)

Link: `https://hannahhokkim.github.io/adult-break-task/judgments/`. No decorating. Adults see the three pictures with their signs and answer on bubble scales. It needs its own Prolific completion code in `PROLIFIC_COMPLETION_CODE` at the top of that file. Add `?test=1` to try it without saving.

Design: `history_condition` (first / many_before) and `rule_set` (A / B) are randomized between participants, as in the decorating task. Each picture has the action on the sign ("posted") and the matched action from the other rule set ("unposted").

Data go to the `judgments` tab of the same Google Sheet, six rows per participant (3 pictures x 2 actions), with a `judgments_summary` tab of means.

| Column | Meaning |
|---|---|
| `action_role`, `action` | posted or unposted, and the action text |
| `pred_5to6_of_10`, `pred_7to8_of_10`, `pred_adults_of_10` | how many of 10 players of each kind would do it, with the sign up |
| `past_of_20` | how many of the 20 children last week did it (many_before only) |
| `funny_1to7`, `tempting_1to7`, `wrong_1to7` | for a child playing with the sign up |
| `sign_effect_5to6`, `sign_effect_7to8`, `sign_effect_adults` | sign vs. no sign, -3 much less likely to +3 much more likely (posted rows only) |
| `reason_others_did_1to7`, `reason_problem_1to7`, `reason_arbitrary_1to7`, `reason_test_1to7` | agreement with reasons the signs were put up (same on all six rows) |
| `break_reason` | most likely reason a 7-year-old would break a sign's rule |
| `bother_1to7`, `self_tempted_1to7` | how much a child's violation would bother them; how tempted they would be themselves |
| `manip_check`, `manip_check_correct`, `around_kids`, `did_decorating_study`, `why_sign`, `comments` | end questions |
