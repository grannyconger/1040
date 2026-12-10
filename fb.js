// fb.js
// Connects the site to Firebase (Google sign-in + the Firestore database).
// Used by main.js (student practice page) and teacher.js (teacher view).
// These keys are meant to be public: what each person can read or write
// is decided by the security rules in firestore.rules, not by hiding this.

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCplzH_30ndAtzLUGqj4we3eoI-9NtaVro",
  authDomain: "tax-1040-practice.firebaseapp.com",
  projectId: "tax-1040-practice",
  storageBucket: "tax-1040-practice.firebasestorage.app",
  messagingSenderId: "412099525051",
  appId: "1:412099525051:web:bd205a47b6bacead3cec9e"
};

export const SCHOOL_DOMAIN = "greermiddlecollege.org";
export const TEACHER_EMAIL = "bweaver@greermiddlecollege.org";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Is this a school Google account?
export function isSchoolUser(user) {
  return !!user && user.emailVerified &&
    user.email.toLowerCase().endsWith("@" + SCHOOL_DOMAIN);
}

export function isTeacher(user) {
  return isSchoolUser(user) && user.email.toLowerCase() === TEACHER_EMAIL;
}

// Open Google's sign-in window, showing only school accounts when it can
export function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ hd: SCHOOL_DOMAIN, prompt: "select_account" });
  return signInWithPopup(auth, provider);
}

// Plain-language messages for the sign-in errors students are likely to hit
export function signInErrorMessage(err) {
  const code = (err && err.code) || "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return "";
  if (code === "auth/popup-blocked") return "Your browser blocked the sign-in window. Allow pop-ups for this site, then try again.";
  if (code === "auth/network-request-failed") return "Couldn't reach Google. Check your internet connection and try again.";
  if (code === "auth/unauthorized-domain") return "Sign-in isn't set up for this web address yet. Tell your teacher.";
  return "Sign-in didn't work. Try again, and tell your teacher if it keeps happening.";
}

export { signOut, onAuthStateChanged };
