import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCLF3qvnSRgT2BAX5Tq9_pxCC1GF1xy5sw",
  authDomain: "sally-malalang.firebaseapp.com",
  projectId: "sally-malalang",
  storageBucket: "sally-malalang.firebasestorage.app",
  messagingSenderId: "987305301924",
  appId: "1:987305301924:web:4d17dc2040e28cd3c19331",
  measurementId: "G-TX288WY0Q2"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
