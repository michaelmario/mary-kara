import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration
const firebaseConfig = {
 apiKey: "AIzaSyA57BoO72FMi5ERaM2RhZ3p7YD_MtStoFU",
  authDomain: "karaoke-c18ef.firebaseapp.com",
  databaseURL: "https://karaoke-c18ef.firebaseio.com",
  projectId: "karaoke-c18ef",
  storageBucket: "karaoke-c18ef.appspot.com",
  messagingSenderId: "189972143905",
  appId: "1:189972143905:web:531a5a092fcb9f1b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };