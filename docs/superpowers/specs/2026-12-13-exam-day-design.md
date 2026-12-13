# Exam day: design

Date: 2026-12-13. Site: coachw.club/1040 (GitHub Pages, repo grannyconger/1040), Firebase project `tax-1040-practice`.

## Why

The practice site (clients 1 to 10) teaches students to fill in a simplified 1040 from a W-2. On exam day the teacher needs the same site to give a graded test: each student gets their own two returns, so neighbors can't copy, and the grade is calculated and recorded automatically. Students who fall short get one structured retest with a capped grade.

## Goals

- The teacher switches the exam on **per class (period)** from the teacher view, so opening it for 2B never opens it for 4B. Students in an open class then see a high-contrast **BEGIN EXAM** button at the top right of the main page.
- Before starting, a rules pop-up explains the grading: each return is scored out of 100 and is worth 50% of the grade.
- Each student completes two 1040s, as unique profiles assigned by roster version. There is **one submit per return**, graded like exam clients 6 to 10: all-or-nothing rubric items and no hints.
- After each submit, the student sees that return view-only: green and orange outlines and its score out of 100.
- After the second submit, a nearly full-screen results screen shows both scores and the final grade. If the final grade is under 80, it also shows retest instructions.
- The teacher allows a retest **per student**. The retest is two new returns, and the **same 2 profiles are used for everyone**.
  Retest grade = 70% × retest score + 30% × original final grade, capped at 80. **The retest never lowers a grade**: the student keeps the higher of the original grade and the retest grade.
- During the exam (and the retest), students must stay in full screen. If they leave it, the screen is covered and stays covered until the teacher types **676767**. After that the student clicks "Go full screen".
- An exam dashboard for the teacher shows who has finished each of their two returns, with scores, grades and the retest switch.
- A projector page (open in a new tab) shows the sign-in screen's background design. Its only words: students must NOT leave full screen mode, and when they're done they close their device and read or draw.

## Non-goals

- Changes to practice: clients 1 to 10, their scoring, the tour and the existing "Go full screen" cover all stay as they are.
- Server-side grading. Answers and the roster stay in the page's code, the same as the practice clients. A student who knows developer tools could find them. The teacher accepted this.
- A second retest.

## Anti-goals (would make it a failure even if it "works")

- A student can submit a return twice: after a reload, in a second tab, or in any other way the normal page allows.
- One student's pair is harder than another student's.
- A student can get back to an editable exam after leaving full screen without the teacher's password. That includes reloading the page.
- Exam work overwrites or mixes with practice progress.

## Approaches considered

- **A. Exam mode inside the current main page (chosen).** BEGIN EXAM switches the page into exam mode and reuses the W-2, the 1040, the calculator and the grading code. Exam data lives in its own Firestore record, where security rules enforce one write per submission. Picked because it reuses the form with no copying and still makes one submit enforceable.
- B. A separate exam page. This is cleaner to keep apart, but the form drawing is tied to the practice page, so it would duplicate a lot of code.
- C. Store exam results in the practice record. Fewest new pieces, but the rules couldn't enforce one submit, because the student can update that record freely.

## Decided by the teacher

- Profiles: 24 versions, shared across periods. Version N in 2B and version N in 4B get the same pair, which makes 48 exam W-2s. Each student's version comes from the roster CSV (period, email, version).
  **pitcrew@greermiddlecollege.org** gets version 1 and is the teacher's test account.
- Unique, made-up names for every profile.
- Return 1 in each pair has **no apartment number**. Return 2 **has one**.
- In each pair, one return is a dependent and one isn't, and which one comes first is randomized. **Nobody has digital assets.** Everyone files Single (as in practice).
- Difficulty: similar to the hardest practice clients, but with no 401(k) on any exam return. Each pair is balanced against every other pair.
- One submit per return. Score out of 100. Final grade = average of the two.
- Retest: switched on per student by the teacher. Two shared profiles. Grade = max(original, min(80, 0.7 × retest final + 0.3 × original final)). It never lowers a grade.
- The exam switch is per class: 2B, 4B and Test each have their own switch.
- After each submit, the student sees their marks view-only, with the score out of 100.
- The full-screen password lock applies only to the exam and the retest. Practice keeps its free "Go full screen" cover.
- Approach A.

## Design

### Profiles (`exam-clients.js`)

- `EXAM_CLIENTS`: 24 versions, each a pair `[return1, return2]`, in the same shape as `CLIENTS` in `clients.js`.
- `RETEST_CLIENTS`: one pair.
- **No 401(k) on any exam or retest return** (teacher's decision): Box 1 = Box 3 and there is no Box 12.
- Difficulty matches the hardest non-401(k) practice clients (6 to 8), and every return has a Box 4 (Social Security tax) larger than Box 2 (federal income tax withheld), the distractor from client 8.
- Every pair has one refund and one amount owed.
- Wages for each return fall in a fixed band ($26,000 to $42,000), so all pairs have comparable numbers.
- Dependents must be believable: under 19, or a full-time student under 24, and the story says so. Non-dependents support themselves.
- Line 24 comes from the same formula as `clients.js`: 10% to $12,400, 12% to $50,400, midpoint of the $50 table row, rounded. Box 4 = Box 3 × 6.2%, Box 6 = Box 5 × 1.45%.
- Generate the profiles with a script and check them with a test: math, apartment rules, one dependent per pair, one refund and one owe per pair, unique names and SSNs across all 50 returns.
- The dependent-first coin flip is made once in the script and saved in the data, so a version always gets the same order.

### Roster (`roster.js`)

- Maps email to `{ period, version }`, generated from the CSV, plus pitcrew → `{ period: "Test", version: 1 }`.
- A signed-in student who isn't on the roster and clicks BEGIN EXAM sees: "You're not on the exam roster. Tell your teacher."

### Data (Firestore)

- `settings/exam`: `{ open: { "2B": bool, "4B": bool, "Test": bool } }`. Any school account can read it; only the teacher can write it. A student's class comes from the roster. The student page listens to it live.
- `retests/{email}`: `{ allowed: bool }`. Only the teacher writes it; the student can read their own.
- `exams/{uid}`: the student's own record:
  `{ email, period, version, started, locked, exam: { r1, r2 }, retest: { r1, r2 } }`.
  Each return is `{ entries, submitted, score, at }`.
  - Rules: the student creates and updates only their own record.
  - Once a return has `submitted: true`, its `submitted`, `score` and `entries` can never change.
  - `locked` is the full-screen lock flag (below).
  - The teacher can read everything.
- `users/{uid}` (practice) is not touched.

### Student flow

1. With their class open in `settings/exam`, the student sees **BEGIN EXAM** at the top right: high contrast and clearly the most prominent thing in the bar. If the exam has started but isn't finished, it reads **CONTINUE EXAM**. If it's finished, it reads **SEE EXAM RESULTS**. With the switch off, the button is hidden. A student already in the middle of the exam can still finish, but nobody new can start.
2. **Rules pop-up**: two returns, one submit each, each scored out of 100 and worth 50% of the grade, full screen required, and leaving full screen locks the screen until the teacher unlocks it. One "Start the exam" button. Clicking it goes full screen and enters exam mode.
3. **Exam mode**:
   - The client buttons are replaced by "Return 1" and "Return 2", and Return 2 opens only after Return 1 is submitted.
   - The story card, W-2 and 1040 work as in practice, with autosave into `exams/{uid}`. There's no Start over and no Show answers.
   - The calculator stays.
4. **Submit** takes two clicks: "Submit Return 1" turns into "Submit? You can't change it after. Click again."
   - After each submit, that return locks view-only. It shows green and orange outlines like exam clients 6 to 10 and a score bar reading "Return 1: X of 100", and a button opens Return 2.
   - The student can click back to a submitted return at any time to look at it.
   - Correct answers are **not** shown, only which boxes are wrong. Version N is shared by 2B and 4B, so showing answers to the first period would leak them to the second.
5. **Results screen** (after Return 2, nearly full screen):
   - Return 1: X/100, Return 2: Y/100, and the final grade (X+Y)/2, with the 50/50 split spelled out.
   - Under 80: retest instructions. "Your teacher will turn on a retest for you. It's two new returns, the same format. Your retest grade will be 70% of your retest score plus 30% of this grade, and can't go above 80."
   - The screen can be closed, which goes back to practice.
6. **Retest**: when `retests/{email}.allowed` is true and the exam is finished, the button reads **BEGIN RETEST**. The flow is the same, with the shared retest pair. The results screen shows both retest scores, the retest average, the original grade, and the new grade with the formula and the 80 cap. If the formula comes out below the original grade, the screen says the original grade stands.

### Full-screen lock (exam and retest only)

- Leaving full screen while in exam mode sets `locked: true` in the record and shows a cover. The cover hides the form and has a password box, "Ask your teacher to unlock your screen."
- 676767 sets `locked: false` and swaps the box for a "Go full screen" button.
- A wrong code says "That's not it."
- Reloading or returning mid-exam with `locked: true` shows the lock cover first.
- The teacher account is exempt.

### Teacher exam dashboard (`exam.html`, linked from the teacher view)

- At the top, one switch per class (2B, 4B, Test) turns that class's exam on or off and says clearly which state it's in.
- Groups: 2B, 4B, Test. Every rostered student is listed, including those who haven't signed in.
- Columns: name/email, version, Return 1 (not started / in progress / submitted with score), Return 2 (same), final grade, a "locked out of full screen" flag, a retest switch (enabled only once the exam is finished), retest Return 1 and 2, and the retest grade.
- Updates live.

### Projector page (`projector.html`)

- The sign-in screen's background design: the ruled 1040 sheet and the stub.
- The stub's only text: "Do NOT leave full screen mode." and "When you're done, close your device and read or draw."
- Nothing else: no title, no button, no fine print, no sign-in code.

### Grading math

- Return score = rubric points × 5. The 20-point rubric is unchanged.
- Final = (r1 + r2) / 2.
- Retest grade = max(original, min(80, 0.7 × retest final + 0.3 × original final)).
- Shown to one decimal place, with .5 rounded up.

## Left to the builder

- Exact styling of the BEGIN EXAM button, the pop-ups and the dashboard, staying within the site's existing look.
- The wording of messages, within the content above.
- Profile names, employers, stories and addresses: made up, local Upstate SC towns as in practice.
- Deploying `firestore.rules` with the Firebase CLI. Pushing to GitHub publishes the site, so confirm with the teacher first.

## Changes after the first test (2026-12-13)

- After each submit, a big pop-up shows the score out of 100 and lists the rubric items that were wrong, with the points each cost.
- Grades (exam and retest) are rounded **up** to a whole number.
- After both returns, every student (under 80 or not) can review their returns with the correct answer beside each wrong box. This replaces "correct answers are not shown"; the teacher accepted that 2B students who finish can see the answers for the version their 4B counterpart gets later.
- "Before you begin" pop-up: 150% size; the first line doesn't wrap; the rubric line and the lock warning are removed; the last item reads "If you don't reach mastery, you'll have an option to retest later."
- The exam note on the return pages is removed. The digital-assets Yes and No stay on one line. The calculator button is yellow like BEGIN EXAM.
- Review with correct answers is open only during each class's own exam period: 2B Tue 12/15 8:00–10:00 AM, 4B Thu 12/17 10:30 AM–12:30 PM (Eastern); Test any time. Outside it, the results screen says when review is open; a student reviewing when it closes goes back to practice.
