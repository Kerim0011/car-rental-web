
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyCdEvz3Vaqu7hrXdxOorMHsBoj8vl75P70",
  authDomain: "carrentalapp-2e833.firebaseapp.com",
  projectId: "carrentalapp-2e833",
  storageBucket: "carrentalapp-2e833.appspot.com",
  messagingSenderId: "571081271107",
  appId: "1:571081271107:web:f27f372553d0e57d6db1f6"
};


const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);
export const db = getFirestore(app);
