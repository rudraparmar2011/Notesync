import { initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: "AIzaSyBXkd-FIQ4qcetSaCqjy5Vpj-Q9aCwPhdU",
  authDomain: "notesync-c1fd2.firebaseapp.com",
  projectId: "notesync-c1fd2",
  storageBucket: "notesync-c1fd2.firebasestorage.app",
  messagingSenderId: "518305606361",
  appId: "1:518305606361:android:19ad2d7ac4b589e634acc8",
};

const app= initializeApp(firebaseConfig);
export default app;