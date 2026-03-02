import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDIBB_s-Gn5ai7JZSk3m3F8KIORv-upOmk",
  authDomain: "expense-manager-38b54.firebaseapp.com",
  projectId: "expense-manager-38b54",
  storageBucket: "expense-manager-38b54.appspot.com",
  messagingSenderId: "815911762180",
  appId: "1:815911762180:web:a2e8085072b420b48cb851"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);