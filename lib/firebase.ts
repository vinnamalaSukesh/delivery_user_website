import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCuWzerwMm7q4Qz-1uzXPufNlKLvyHfGvc",
  authDomain: "delivery-220d5.firebaseapp.com",
  databaseURL: "https://delivery-220d5-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "delivery-220d5",
  storageBucket: "delivery-220d5.firebasestorage.app",
  messagingSenderId: "100004264585",
  appId: "1:100004264585:web:4a89ea7d499ed4fa362458",
  measurementId: "G-3D5PM9MQ79"
};

const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);