// // Import the functions you need from the SDKs you need
// import { initializeApp } from "firebase/app";
// import { getAnalytics } from "firebase/analytics";
// // TODO: Add SDKs for Firebase products that you want to use
// // https://firebase.google.com/docs/web/setup#available-libraries

// // Your web app's Firebase configuration
// // For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyA4BeqviWFxaBDLY-YjKiFCsKCdTTHL0qw",
  authDomain: "roomigoglobal.firebaseapp.com",
  databaseURL: "https://roomigoglobal-default-rtdb.firebaseio.com",
  projectId: "roomigoglobal",
  storageBucket: "roomigoglobal.firebasestorage.app",
  messagingSenderId: "605179157641",
  appId: "1:605179157641:web:43c8c7666f6b8fc2aeba58",
  measurementId: "G-9GJJTDMJ5N"
};

firebase.initializeApp(firebaseConfig);

window.auth = firebase.auth();
window.db = firebase.firestore();