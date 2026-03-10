'use client';

/**
 * PUSH NOTIFICATION SYSTEM GUIDE
 * 1. Get your VAPID Key from Firebase Console:
 *    Project Settings -> Cloud Messaging -> Web Push certificates
 * 2. Replace the VAPID_KEY below.
 * 3. Ensure public/firebase-messaging-sw.js exists.
 */

import { useEffect, useState } from 'react';
import { messaging, rtdb } from '../lib/firebase';
import { getToken, onMessage } from 'firebase/messaging';
import { ref, update, get, child } from 'firebase/database';

const USER_ID = 'test-user-id';
const VAPID_KEY = 'YOUR_VAPID_PUBLIC_KEY_HERE';

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = async () => {
    if (!messaging) return;

    try {
      // 1. Register Service Worker explicitly for maximum compatibility
      if ('serviceWorker' in navigator) {
        await navigator.serviceWorker.register('/firebase-messaging-sw.js');
      }

      // 2. Request permission
      const status = await Notification.requestPermission();
      setPermission(status);

      if (status === 'granted') {
        // 3. Get FCM Token
        const fcmToken = await getToken(messaging, {
          vapidKey: VAPID_KEY,
        });

        if (fcmToken) {
          setToken(fcmToken);

          // 4. Save token to Firestore
          const tokenRef = ref(rtdb, `users/${USER_ID}/tokens/${Date.now()}`);

          await update(tokenRef, {
            token: fcmToken
          }).catch((err) => {
            console.warn("Could not save token to Firestore (Doc might not exist yet):", err.message);
          });

          console.log('Mobile Push Token Registered:', fcmToken);
        }
      }
    } catch (error) {
      console.error('Push Notification Permission Denied/Failed:', error);
    }
  };

  useEffect(() => {
    if (messaging) {
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log('Foreground Push Received:', payload);
        if (payload.notification) {
          // Play a sound or show a subtle UI toast here if needed
          new Notification(payload.notification.title || 'Reminder', {
            body: payload.notification.body,
            icon: '/next.svg',
            badge: '/next.svg'
          });
        }
      });
      return () => unsubscribe();
    }
  }, []);

  return { permission, token, requestPermission };
}
