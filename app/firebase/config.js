// firebase/config.ts
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyC6ZC0qXqR2qm4uj5KhqeVHbFNr9LYtG0Y",
    authDomain: "getzy-client.firebaseapp.com",
    projectId: "getzy-client",
    storageBucket: "getzy-client.firebasestorage.app",
    messagingSenderId: "214116576536",
    appId: "1:214116576536:web:a0ca68e1c653e5826d426d",
    measurementId: "G-RDSKDEWRDY"
  };

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({
    prompt: 'select_account',
  });
  
  
  export {
    auth,
   provider,
    signInWithPopup,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPhoneNumber,
    RecaptchaVerifier,
    signOut,
  };


