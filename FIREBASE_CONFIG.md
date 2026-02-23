# Firebase Configuration Template

This file shows the structure of `src/config/firebase.js`.

## Setup Instructions

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Go to Project Settings → General → Your apps
4. Click "Add app" → Select Web (</>) icon
5. Register your app
6. Copy the configuration object

## Configuration

Replace the placeholders in `src/config/firebase.js`:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxX",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdefghijk123456"
};
```

## Required Firebase Services

Enable these in Firebase Console:

### 1. Authentication
- Go to Authentication → Sign-in method
- Enable "Email/Password"

### 2. Firestore Database
- Go to Firestore Database
- Create database in production mode
- Apply security rules from FIREBASE_RULES.md

### 3. Storage
- Go to Storage
- Get started
- Apply security rules from FIREBASE_RULES.md

### 4. Cloud Messaging
- Go to Cloud Messaging
- Enable the service
- (Optional) Configure for iOS with APNs key

## Environment Variables (Optional)

For better security, you can use environment variables:

1. Create `.env` file in project root:
```
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

2. Update `src/config/firebase.js`:
```javascript
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID
};
```

**Note:** Add `.env` to `.gitignore` to keep credentials secure!
