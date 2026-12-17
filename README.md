# Tax Return Practice 2026

A classroom practice site for filling out a simplified Form 1040 from a W-2.
Built for desktop and laptop screens.

## How students use it

1. Sign in with a @greermiddlecollege.org Google account. The first time, a short tour walks through the page on client 1.
2. Pick a client at the top. Clients 1 to 5 are practice; clients 6 to 10 are exam format.
3. Read the story card and the W-2, then fill in the name, address, checkboxes, and the white lines on the 1040.
   Commas and cents are optional in the money lines, and the SSN can be typed without dashes.
4. Click **Check my work** (practice) or **Submit** (exam format). Green outlines are right, orange ones need fixing.
5. A finished client's button turns solid green. A perfect 20 of 20 gets confetti.

Students must be in full screen (a **Go full screen** button covers the page until they are; Esc brings it back). The teacher isn't required to. A **Calculator** button at the bottom right opens a calculator students can drag anywhere by its top bar.

Work saves to the student's account as they type. **Start over** erases only the current client's answers (never scores) and asks for a second click first. **Show answers** appears only for the teacher.

## Scoring (the same for every client, and for the exam)

Every return is scored out of **20 points**. Each item is all or nothing:

| Item | Points |
| --- | --- |
| Name (first with middle initial, and last) | 1 |
| Social security number | 1 |
| Street and apt. no. | 1 |
| City, state, ZIP | 1 |
| Filing status | 1 |
| Digital assets | 1 |
| Dependent box | 1 |
| Line 1a | 2 |
| Line 12 | 2 |
| Line 15 | 3 |
| Line 25a | 2 |
| Refund or amount owed (lines 34 and 37 both right) | 4 |

- **Practice (clients 1 to 5):** check as many times as you like, with hints. Done at 20 of 20.
- **Exam format (clients 6 to 10):** 2 submits, the best score counts, and wrong boxes get an outline but no hint. Done after a 20 or the second submit; then the client locks.

## Teacher view

Sign in as bweaver@greermiddlecollege.org to open `teacher.html`: one matrix per student, with clients 1 to 10 across and their checks, every score in order, best score and status. It updates live. Yellow cells mean 3 or more checks without finishing.

## Exam day

**Before class:** open `exam.html` (the yellow **Exam dashboard** link in the teacher view) and the **Projector page** for the board.

1. On the dashboard, switch on the class that's in the room (2B, 4B, or Test for pitcrew@). Only that class sees the yellow **BEGIN EXAM** button at the top right of the practice page. Switch it off at the end of class. Anyone mid-exam can still finish.
2. Students read how grading works, then do **two returns**, one submit each. Each is scored out of 100 (the 20-point rubric × 5) and is worth 50%. After each submit a big pop-up shows the score out of 100 and which items were wrong; the return stays view-only with outlines.
3. After Return 2, a full-screen results screen shows both scores and the grade (rounded **up** to a whole number). Under 80, it explains the retest. Students can **Review my exam** (each wrong box shows the correct answer in red beside theirs) only during their own class's exam period: 2B Tue Dec 15, 8–10 AM; 4B Thu Dec 17, 10:30 AM–12:30 PM (Eastern). Test (pitcrew@) can review any time. Change the times in `REVIEW_WINDOWS` at the top of `exam.js`.
4. **Full screen is required during the exam.** Leaving it (Esc, the green window button, Cmd+Tab or swiping to another app or desktop, switching tabs, reloading) locks the screen, and the dashboard shows **LOCKED**. Type **676767** on the student's screen to unlock it, then they click **Go full screen**.
5. **Retest:** for a student under 80, click **Turn on retest** in their row. They get **BEGIN RETEST**: two new returns, the same pair for everyone. The new grade is 70% retest + 30% original, never above 80 and never lower than the original.
6. **Reset retest:** once a student has started their retest, **Reset retest** appears under their retest switch. Click it twice (the second click within 5 seconds) to erase both retest returns and unlock their screen; their exam returns and grade stay. If they're on the retest at that moment, they're sent back to practice. They then get **BEGIN RETEST** and start over with blank returns. This needs the updated `firestore.rules` deployed.

Each student's version (1 to 24) comes from `roster.js`. Version N is the same pair in both classes.

**Changing the roster or profiles:** edit `tools/make-exam-data.mjs` if needed, then run
`node tools/make-exam-data.mjs "<roster CSV>"` and check with `node --test tests/*.test.mjs`.
The CSV columns are Period, User email, Version number. pitcrew@ is always added as Test, version 1.

**Known limit:** grading runs in the browser, and the profiles and answers are in the page's code. A student who knows the browser's developer tools could find them.

## 2026 numbers used

- Standard deduction, Single: $16,100
- Line 24 (total tax) is always given

## Files

- `fb.js`: connects to Firebase (Google sign-in and the Firestore database)
- `main.js`: the sign-in screen, and loading/saving each student's work
- `tour.js`: the first-visit tour
- `confetti.js`: the 20-of-20 celebration
- `calc.js`: the draggable calculator
- `teacher.html`, `teacher.js`, `teacher.css`: the teacher view
- `exam.js`, `exam-clients.js`, `roster.js`, `exam-grade.js`: exam day on the student page
- `exam.html`, `exam-dash.js`, `exam-dash.css`: the exam dashboard
- `projector.html`: the exam-day board
- `tools/make-exam-data.mjs`, `tests/`: makes and checks the exam profiles and roster
- `firestore.rules`: who can read and write what (deploy with `firebase deploy --only firestore:rules --project tax-1040-practice`)
- `index.html`: the page layout and the Form 1040
- `style.css`: colors and layout
- `clients.js`: the 10 practice clients (all made up)
- `app.js`: draws the W-2, checks answers, shows answers

All names, addresses, companies, and numbers are fictional. This is not an official IRS form.
