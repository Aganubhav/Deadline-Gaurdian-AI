import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Config loaded directly from our provisioned environment keys
const firebaseConfig = {
  apiKey: "AIzaSyAFJZA1hxjzEER2e7kSsm9yxLgT6gITxSs",
  authDomain: "gen-lang-client-0741579376.firebaseapp.com",
  projectId: "gen-lang-client-0741579376",
  storageBucket: "gen-lang-client-0741579376.firebasestorage.app",
  messagingSenderId: "266547033797",
  appId: "1:266547033797:web:12a187f752ce5ccb53e2ac"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-13979b1b-b3db-4ca7-a06d-7d110f5fcfe4");
