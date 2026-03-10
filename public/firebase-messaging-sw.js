importScripts('https://www.gstatic.com/firebasejs/9.2.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.2.0/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyCsDt77RVSVyS0kHIIARj-46bgENV87990",
    authDomain: "todolist-f653d.firebaseapp.com",
    databaseURL: "https://todolist-f653d-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "todolist-f653d",
    storageBucket: "todolist-f653d.firebasestorage.app",
    messagingSenderId: "1083358540523",
    appId: "1:1083358540523:web:cc07a40ffac7e4e47bc4ae",
    measurementId: "G-5D6E3QXEXQ"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);

    if (payload.notification) {
        const title = payload.notification.title || "Reminder";
        const options = {
            body: payload.notification.body,
            icon: '/next.svg',
            badge: '/next.svg',
            data: payload.data
        };
        self.registration.showNotification(title, options);
    }
});
