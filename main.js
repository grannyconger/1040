// main.js
// The practice page's sign-in:
//   1. Shows the sign-in screen until a school Google account signs in
//   2. Loads that student's saved answers and scores from Firestore
//   3. Starts the practice (startPractice in app.js) with a "store" that saves back
//
// Each student has one document: users/{their uid}
//   { name, email, lastActive, lastClient,
//     progress: { "0": { entries, done, attempts, best, last, total, history: [{right, total, at}] }, ... } }

import {
  auth, db, isSchoolUser, isTeacher, signInWithGoogle, signInErrorMessage,
  signOut, onAuthStateChanged, SCHOOL_DOMAIN
} from "./fb.js";
import { startExam } from "./exam.js";
import {
  doc, getDoc, setDoc, updateDoc, increment, arrayUnion, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const signinEl = document.getElementById("signin");
const appEl = document.getElementById("app");
const googleBtn = document.getElementById("btn-google");
const msgEl = document.getElementById("signin-msg");
const statusEl = document.getElementById("save-status");

let started = false;        // startPractice only runs once per page load
let clickedSignIn = false;  // true right after the student clicks "Sign in with Google"

function showMessage(text) {
  msgEl.textContent = text;
  msgEl.hidden = !text;
}

function showSignIn() {
  appEl.hidden = true;
  signinEl.hidden = false;
  document.body.classList.remove("app-on");
  googleBtn.disabled = false;
  googleBtn.querySelector(".google-label").textContent = "Sign in with Google";
}

function setBusy(text) {
  googleBtn.disabled = true;
  googleBtn.querySelector(".google-label").textContent = text;
}

googleBtn.addEventListener("click", async function () {
  showMessage("");
  clickedSignIn = true;
  setBusy("Opening Google…");
  try {
    await signInWithGoogle();
  } catch (err) {
    clickedSignIn = false;
    showSignIn();
    showMessage(signInErrorMessage(err));
  }
});

document.getElementById("btn-signout").addEventListener("click", async function () {
  await signOut(auth);
  location.reload();   // start clean, so the next student never sees this one's work
});

// Shows "Saved", or "Saving…" only if a save takes longer than 300ms (so it never flickers),
// or "Not saved" if it fails. The status has a fixed width, so nothing beside it moves.
function track(promise) {
  const slow = setTimeout(function () {
    statusEl.classList.remove("bad");
    statusEl.textContent = "Saving…";
  }, 300);
  return promise.then(function () {
    clearTimeout(slow);
    statusEl.classList.remove("bad");
    statusEl.textContent = "Saved";
    statusEl.title = "";
  }).catch(function (err) {
    clearTimeout(slow);
    console.error(err);
    statusEl.classList.add("bad");
    statusEl.textContent = "Not saved";
    statusEl.title = "Your last change didn't save. Check your internet connection.";
  });
}

async function startFor(user) {
  setBusy("Loading your work…");
  const ref = doc(db, "users", user.uid);

  // Make sure the student's document exists and is up to date
  await setDoc(ref, {
    name: user.displayName || user.email.split("@")[0],
    email: user.email.toLowerCase(),
    lastActive: serverTimestamp()
  }, { merge: true });
  const data = (await getDoc(ref)).data() || {};

  const store = {
    progress: data.progress || {},
    lastClient: data.lastClient,
    tourSeen: !!data.tourSeen,
    isTeacher: isTeacher(user),

    markTourSeen: function () {
      return track(updateDoc(ref, { tourSeen: true }));
    },

    saveEntries: function (i, entries) {
      return track(updateDoc(ref, {
        ["progress." + i + ".entries"]: entries,
        lastClient: i,
        lastActive: serverTimestamp()
      }));
    },

    clearEntries: function (i) {
      return track(updateDoc(ref, {
        ["progress." + i + ".entries"]: {},
        lastClient: i,
        lastActive: serverTimestamp()
      }));
    },

    recordCheck: function (i, p, attempt) {
      return track(updateDoc(ref, {
        ["progress." + i + ".entries"]: p.entries,
        ["progress." + i + ".attempts"]: increment(1),
        ["progress." + i + ".history"]: arrayUnion(attempt),
        ["progress." + i + ".last"]: p.last,
        ["progress." + i + ".best"]: p.best,
        ["progress." + i + ".total"]: p.total,
        ["progress." + i + ".done"]: !!p.done,
        lastClient: i,
        lastActive: serverTimestamp()
      }));
    }
  };

  // Top bar: who's signed in, plus the teacher's link
  document.getElementById("who-name").textContent = user.displayName || user.email;
  document.getElementById("teacher-link").hidden = !isTeacher(user);
  statusEl.textContent = "Saved";

  signinEl.hidden = true;
  appEl.hidden = false;
  document.body.classList.add("app-on");
  window.startPractice(store);
  startExam(user, track);
}

onAuthStateChanged(auth, async function (user) {
  if (!user) { showSignIn(); return; }

  if (!isSchoolUser(user)) {
    await signOut(auth);
    showSignIn();
    showMessage("That's not a school account. Sign in with your @" + SCHOOL_DOMAIN + " Google account.");
    return;
  }

  // The teacher goes straight to the teacher view after signing in
  if (clickedSignIn && isTeacher(user)) {
    location.href = "teacher.html";
    return;
  }

  if (started) return;
  started = true;
  try {
    await startFor(user);
  } catch (err) {
    console.error(err);
    started = false;
    await signOut(auth);
    showSignIn();
    showMessage("Couldn't load your saved work. Check your internet connection and sign in again.");
  }
});
