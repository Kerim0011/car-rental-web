
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "./firebase"; 
import { doc, setDoc } from "firebase/firestore";

export const registerUser = async (email, password, name, role) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;


    await setDoc(doc(db, "Users", user.uid), {
      name,
      email,
      role,
      createdAt: new Date()
    });

    console.log("User registered and saved in Firestore!");
    return user; 
  } catch (error) {
    console.error(error.message);
    throw error; 
  }
};
