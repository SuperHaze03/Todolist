# Premium Task Manager

A mobile-first, Apple Reminders-style task management web app built with Next.js, Tailwind CSS, Framer Motion, and Firebase.

## Features

- **Mobile-First Design**: Optimized for one-handed use with large tap targets and a clean minimal UI.
- **Premium Animations**: Smooth transitions and micro-interactions powered by Framer Motion.
- **Swipe Gestures**:
  - Swipe Right → Mark task as completed.
  - Swipe Left → Delete task.
- **Urgency Highlights**: 
  - **Red**: Due within 24 hours.
  - **Yellow**: Due within 3 days.
- **Realtime Sync**: Tasks stay in sync across devices via Firebase Firestore.
- **Daily Progress**: Visual tracker for today's completed tasks.
- **Auto-Cleanup**: Logic prepared for automatic deletion of completed tasks after 3 days.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Backend/Database**: Firebase Firestore
- **State/Logic**: Custom React Hooks

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```

3. **Firebase Configuration**:
   Update `lib/firebase.ts` with your own Firebase project credentials.
