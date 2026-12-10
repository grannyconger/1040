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
- `firestore.rules`: who can read and write what (deploy with `firebase deploy --only firestore:rules --project tax-1040-practice`)
- `index.html`: the page layout and the Form 1040
- `style.css`: colors and layout
- `clients.js`: the 10 practice clients (all made up)
- `app.js`: draws the W-2, checks answers, shows answers

All names, addresses, companies, and numbers are fictional. This is not an official IRS form.
