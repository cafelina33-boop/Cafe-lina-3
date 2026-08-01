import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyC7giG8KernwVLfyAwUHo51PHJITB5iOck",
  authDomain: "praxis-energy-l5xj8.firebaseapp.com",
  projectId: "praxis-energy-l5xj8",
  storageBucket: "praxis-energy-l5xj8.firebasestorage.app",
  messagingSenderId: "163295383821",
  appId: "1:163295383821:web:4fcc57b5a66ad89117e044"
};

// Initialize App
const app = initializeApp(firebaseConfig);

// Initialize Firestore targeting the dedicated workspace database
export const db = getFirestore(app, "ai-studio-carelanddigitalr-fb56c914-b864-419a-9866-cfd78a8b69c1");

// Initialize Auth
export const auth = getAuth(app);
