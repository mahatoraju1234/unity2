import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCerCdacTmSa0svoFgN4-VnmVS-V0AVaAY",
  authDomain: "himalayanschool-38b7f.firebaseapp.com",
  projectId: "himalayanschool-38b7f",
  storageBucket: "himalayanschool-38b7f.firebasestorage.app",
  messagingSenderId: "593525519909",
  appId: "1:593525519909:web:c614081ba2dde36ff4b1cc"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const IMGBB_API_KEY = "4df887cf64ad0cd66d2f283367eb05c3";