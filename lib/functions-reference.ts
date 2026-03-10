/**
 * Firebase Cloud Function for Auto-Deleting Expired Tasks & Sending Push Notifications
 */

import { onSchedule } from "firebase-functions/v2/scheduler";
import * as admin from 'firebase-admin';

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * 1. Auto Delete Expired Tasks
 * Runs every 24 hours to cleanup tasks that have passed their autoDeleteAt date.
 */
export const scheduledTaskCleanup = onSchedule(
  { schedule: "every 24 hours" },
  async () => {
    const db = admin.database();
    const now = Date.now();

    const snapshot = await db.ref("tasks").once("value");
    const cleanupPromises: Promise<any>[] = [];

    snapshot.forEach((taskSnap: admin.database.DataSnapshot) => {
      const task = taskSnap.val();

      // Delete if autoDeleteAt timestamp is passed
      if (task.autoDeleteAt) {
        const deleteTime = new Date(task.autoDeleteAt).getTime();
        if (deleteTime <= now) {
          cleanupPromises.push(taskSnap.ref.remove());
          console.log("Deleted expired task:", taskSnap.key);
        }
      }

      return false; // Continue iteration
    });

    await Promise.all(cleanupPromises);
  }
);

/**
 * 2. Send Task Deadline Notifications
 * Runs every 10 minutes to notify users about tasks due soon.
 * Handles reminders at: 1 hour before, 10 minutes before.
 */
export const sendTaskReminders = onSchedule(
  { schedule: "every 5 minutes" }, // Increased frequency for more precision
  async () => {
    const db = admin.database();
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;
    const tenMinutes = 10 * 60 * 1000;

    const snapshot = await db.ref("tasks").once("value");
    const notificationPromises: Promise<any>[] = [];

    snapshot.forEach((taskSnap: admin.database.DataSnapshot) => {
      const task = taskSnap.val();

      // Skip completed tasks
      if (task.completed || task.status === 'done') return false;

      const deadline = new Date(task.deadline).getTime();
      const diff = deadline - now;
      const tokens = task.fcmTokens || [];
      
      if (tokens.length === 0) return false;

      let notificationType: 'ONE_HOUR' | 'TEN_MIN' | null = null;

      // Logic for 1 hour reminder
      if (diff <= oneHour && diff > tenMinutes && !task.notifiedOneHour) {
        notificationType = 'ONE_HOUR';
      } 
      // Logic for 10 minutes reminder
      else if (diff <= tenMinutes && diff > 0 && !task.notifiedTenMin) {
        notificationType = 'TEN_MIN';
      }

      if (notificationType) {
        const title = notificationType === 'ONE_HOUR' ? "⏰ Task Due in 1 Hour" : "⚠️ Task Due in 10 Minutes";
        const message = {
          notification: {
            title: title,
            body: `"${task.title}" deadline is approaching!`
          },
          tokens: tokens
        };

        notificationPromises.push(admin.messaging().sendEachForMulticast(message));
        
        // Update the specific flag
        const update = notificationType === 'ONE_HOUR' 
          ? { notifiedOneHour: true } 
          : { notifiedTenMin: true };
          
        notificationPromises.push(taskSnap.ref.update(update));
      }

      return false;
    });

    await Promise.all(notificationPromises);
    console.log(`Notification processed: ${notificationPromises.length / 2} tasks notified.`);
  }
);