import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyCWKiWqSzurQoHoSNkmXvVUabADCsMYacQ",
  authDomain: "app-password-772cf.firebaseapp.com",
  databaseURL: "https://app-password-772cf-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "app-password-772cf",
  storageBucket: "app-password-772cf.firebasestorage.app",
  messagingSenderId: "636679966449",
  appId: "1:636679966449:web:248967dc6796ef84fde350"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
