# Tax Return Practice 2026

A classroom practice site for filling out a simplified Form 1040 from a W-2.
Built for desktop and laptop screens.

## How students use it

1. Pick a client at the top (1 to 10, easiest first).
2. Read the story card and the W-2.
3. Fill in the name, address, checkboxes, and the white lines on the 1040.
4. Click **Check my work**. Green means right. Orange means try again, with a hint.
5. **Show answers** shows every answer in red.

Students sign in with their @greermiddlecollege.org Google account. Work saves to their account as they type, so they can switch clients, reload, or move to another computer and keep it. Every **Check my work** is saved with its score. A green check marks each finished client. **Start over** erases only the current client's answers (not its scores) and asks for a second click first.

## Teacher view

Sign in as bweaver@greermiddlecollege.org to open `teacher.html`: one matrix per student, with clients 1 to 10 across and their checks, every score in order, best score and status. It updates live. Yellow cells mean 3 or more checks without finishing.

## 2026 numbers used

- Standard deduction, Single: $16,100
- Line 24 (total tax) is always given

## Files

- `fb.js`: connects to Firebase (Google sign-in and the Firestore database)
- `main.js`: the sign-in screen, and loading/saving each student's work
- `teacher.html`, `teacher.js`, `teacher.css`: the teacher view
- `firestore.rules`: who can read and write what (deploy with `firebase deploy --only firestore:rules --project tax-1040-practice`)
- `index.html`: the page layout and the Form 1040
- `style.css`: colors and layout
- `clients.js`: the 10 practice clients (all made up)
- `app.js`: draws the W-2, checks answers, shows answers

All names, addresses, companies, and numbers are fictional. This is not an official IRS form.
