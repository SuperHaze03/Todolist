import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getMessaging, isSupported, Messaging } from "firebase/messaging";

const firebaseConfig = {
    apiKey: "AIzaSyCsDt77RVSVyS0kHIIARj-46bgENV87990",
    authDomain: "todolist-f653d.firebaseapp.com",
    databaseURL: "https://todolist-f653d-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "todolist-f653d",
    storageBucket: "todolist-f653d.firebasestorage.app",
    messagingSenderId: "1083358540523",
    appId: "1:1083358540523:web:cc07a40ffac7e4e47bc4ae",
    measurementId: "G-5D6E3QXEXQ"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const rtdb = getDatabase(app);

let messaging: Messaging | null = null;

if (typeof window !== "undefined") {
    isSupported().then((supported) => {
        if (supported) {
            messaging = getMessaging(app);
        } else {
            console.warn("Push messaging not supported in this browser");
        }
    });
}

export { messaging };