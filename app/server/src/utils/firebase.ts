// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// import "firebase/compat/auth";

import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";

import "firebase/storage";
require("dotenv").config();
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration

const firebaseConfigLocal = {
  apiKey: "AIzaSyC2-kN8WUFVr6OlG5hTovcYhQj_1iGWHus",
  authDomain: "polymeme-development.firebaseapp.com",
  projectId: "polymeme-development",
  storageBucket: "polymeme-development.appspot.com",
  messagingSenderId: "186281270199",
  appId: "1:186281270199:web:5b88acc35c0945ca2a2632",
  measurementId: "G-W0GWY6CKEG"
};

const firebaseConfigDevelopment = {
  apiKey: "AIzaSyC2-kN8WUFVr6OlG5hTovcYhQj_1iGWHus",
  authDomain: "polymeme-development.firebaseapp.com",
  projectId: "polymeme-development",
  storageBucket: "polymeme-development.appspot.com",
  messagingSenderId: "186281270199",
  appId: "1:186281270199:web:5b88acc35c0945ca2a2632",
  measurementId: "G-W0GWY6CKEG"
};

const firebaseConfigStaging = {
  apiKey: "AIzaSyDAyOnMVZBiKFVbUYsoAn2y8avDckcRfoI",
  authDomain: "mammoth-staging.firebaseapp.com",
  projectId: "mammoth-staging",
  storageBucket: "mammoth-staging.appspot.com",
  messagingSenderId: "328660969065",
  appId: "1:328660969065:web:5b3f35fabab2f1c420a4f8",
  measurementId: "G-PCTPGHVMG6"
};

const firebaseConfigProduction = {
  apiKey: "AIzaSyBA4vuChDzIZlJqT5y3k9cuNaRwquJD1GI",
  authDomain: "mammoth-production.firebaseapp.com",
  projectId: "mammoth-production",
  storageBucket: "mammoth-production.appspot.com",
  messagingSenderId: "992407060758",
  appId: "1:992407060758:web:6863599e05fa829126d037",
  measurementId: "G-ZZ2S7N9RS0"
};

const envs = [
  firebaseConfigDevelopment,
  firebaseConfigStaging,
  firebaseConfigProduction,
  firebaseConfigLocal
];

export const firebaseConfig = () =>
  envs.find((env) => env.projectId == process.env.FIREBASE_PROJECT);
console.log(firebaseConfig());
// Initialize Firebase
// @ts-ignore
const app = initializeApp(firebaseConfig());
export const auth = getAuth(app);

export const db = getFirestore(app);

export const storage = getStorage(app);

if (process.env.FIREBASE_EMULATOR === "true") {
  connectAuthEmulator(auth, "http://localhost:9099");

  connectFirestoreEmulator(db, "localhost", 8080);

  connectStorageEmulator(storage, "localhost", 9199);
}

const analytics = isSupported().then((yes: boolean) => (yes ? getAnalytics(app) : null));

export default app;
