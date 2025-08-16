// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCPE0zM1q3LHKMYoG0GffpXaMOmM43D0lw",
  authDomain: "smartsleep-insights.firebaseapp.com",
  projectId: "smartsleep-insights",
  storageBucket: "smartsleep-insights.appspot.com",
  messagingSenderId: "427471111939",
  appId: "1:427471111939:web:7fc53c93f330703ee98b36"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
