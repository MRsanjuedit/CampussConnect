# CampussConnect - Quick Installation Guide

## Step 1: Install Dependencies

Run these commands one by one:

```bash
# Install Firebase
npx expo install firebase

# Install Navigation
npx expo install @react-navigation/native @react-navigation/stack
npx expo install react-native-screens react-native-safe-area-context

# Install Expo Modules
npx expo install expo-notifications
npx expo install expo-task-manager
npx expo install @react-native-async-storage/async-storage
npx expo install expo-image-picker
npx expo install expo-document-picker
npx expo install expo-file-system
```

## Step 2: Firebase Setup

1. Go to https://console.firebase.google.com/
2. Create a new project called "CampussConnect"
3. Enable these services:
   - **Authentication** → Email/Password
   - **Firestore Database** → Start in production mode
   - **Storage** → Default rules
   - **Cloud Messaging** → Enable

4. Get your config:
   - Project Settings → General → Your apps → Add web app
   - Copy the firebaseConfig object

5. Update `src/config/firebase.js`:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY_HERE",
     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT_ID.appspot.com",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

## Step 3: Create Super Admin

1. Firebase Console → Authentication → Add user
   - Email: admin@college.edu
   - Password: your_password
   - Copy the UID

2. Firestore → Create collection "users" → Add document with copied UID as document ID:
   ```json
   {
     "uid": "PASTE_UID_HERE",
     "email": "admin@college.edu",
     "name": "Super Admin",
     "role": "super_admin",
     "createdAt": "2026-02-23T00:00:00.000Z",
     "updatedAt": "2026-02-23T00:00:00.000Z"
   }
   ```

## Step 4: Run the App

```bash
npx expo start
```

Then:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on your phone

## Step 5: Login

Use the super admin credentials:
- Email: admin@college.edu
- Password: (the password you set)

---

## Troubleshooting

**"Cannot connect to Firebase"**
→ Check your firebase.js configuration

**"Module not found"**
→ Run `npm install` again

**"Expo Go not loading"**
→ Make sure phone and computer are on same WiFi

---

You're all set! The app should now be running with the preloader, authentication, and dashboard ready.
