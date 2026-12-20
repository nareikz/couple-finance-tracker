// Connects the app to Firebase: Google sign-in + Firestore database.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut }
  from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, getDoc, setDoc, deleteDoc, onSnapshot }
  from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { firebaseConfig } from "./config.js";

const $ = id => document.getElementById(id);
const gate = $("gate"), msg = $("gateMsg"), btnIn = $("gateIn"), btnOut = $("gateOut");
const show = (text, signIn, signOutToo) => { gate.hidden = false; msg.textContent = text; btnIn.hidden = !signIn; btnOut.hidden = !signOutToo; };

if (String(firebaseConfig.apiKey).startsWith("PASTE")) {
  show("Almost there: paste your Firebase settings into config.js (see the README).", false, false);
  throw new Error("Firebase config missing");
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
let fs;
try { fs = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
catch (e) { fs = initializeFirestore(app, {}); }

const code = e => ({ "permission-denied": "denied", "unauthenticated": "denied", "resource-exhausted": "quota_exceeded",
  "invalid-argument": "invalid_argument", "unavailable": "unavailable" }[e?.code] || "unavailable");
const fail = e => { throw { code: code(e), message: e?.message }; };
const wrapDoc = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: { fromCache: s.metadata.fromCache } });

function docRef(path) {
  const r = doc(fs, path);
  return {
    set: d => setDoc(r, d).catch(fail),
    delete: () => deleteDoc(r).catch(fail),
    onSnapshot: (next, err) => onSnapshot(r, { includeMetadataChanges: true }, s => next(wrapDoc(s)), e => err && err({ code: code(e) })),
  };
}
const db = {
  doc: docRef,
  collection: path => ({
    doc: id => docRef(path + "/" + id),
    onSnapshot: (next, err) => onSnapshot(collection(fs, path), { includeMetadataChanges: true },
      s => next({ docs: s.docs.map(wrapDoc), metadata: { fromCache: s.metadata.fromCache } }),
      e => err && err({ code: code(e) })),
  }),
};
const downloads = {
  async save({ filename, data }) {
    const url = URL.createObjectURL(new Blob(["\uFEFF" + data], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: filename });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  },
};

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });
btnIn.onclick = async () => {
  try { await signInWithPopup(auth, provider); }
  catch (e) {
    if (/popup-blocked|operation-not-supported/.test(e.code)) await signInWithRedirect(auth, provider);
    else if (!/popup-closed|cancelled-popup/.test(e.code)) show("Sign-in failed: " + (e.code || e.message), true, false);
  }
};
btnOut.onclick = () => signOut(auth).then(() => location.reload());
getRedirectResult(auth).catch(() => {});

let started = false;
onAuthStateChanged(auth, async user => {
  if (!user) { if (started) location.reload(); show("Sign in to see and add your shared expenses.", true, false); return; }
  show("Checking access…", false, false);
  try { await getDoc(doc(fs, "settings/couple")); }
  catch (e) {
    if (e?.code === "permission-denied") { show(user.email + " is not on the allowed list for this app.", false, true); return; }
  }
  gate.hidden = true;
  const who = $("who");
  if (who) { who.textContent = "Signed in as " + user.email + " · "; const b = Object.assign(document.createElement("button"), { className: "lnk", textContent: "Sign out", type: "button" }); b.onclick = btnOut.onclick; who.append(b); }
  if (!started) { started = true; window.__setBackend(n => n === "db" ? db : n === "downloads" ? downloads : null); }
});
