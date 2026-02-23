# CampussConnect - College Meeting & Task Management System

A comprehensive institutional workflow system for managing meetings, tasks, and hierarchical approvals in educational institutions.

## 🎯 Features

### Core Functionality
- **Meeting Management**: Schedule, organize, and manage institutional meetings
- **Task Workflow**: Create, assign, track, and approve tasks with evidence submission
- **Hierarchy-Based Permissions**: Role-based access control from Chairman to Students
- **Push Notifications**: Real-time alerts for meetings, tasks, and deadlines
- **Local Alarms**: Offline reminders for upcoming deadlines
- **Evidence Upload**: Photo, PDF, and document attachments for task submissions
- **Approval System**: Multi-level task approval workflow
- **Meeting Notes**: Personal and official meeting notes
- **Super Admin Panel**: Centralized management and analytics

### User Roles & Hierarchy

```
Super Admin
    ↓
Chairman
    ↓
Vice Chairman
    ↓
Director
    ↓
Principal
    ↓
HOD (Head of Department)
    ↓
Faculty
    ↓
Non-Teaching Staff
    ↓
Student
```

### Permission Matrix

| Role | Can Schedule Meeting For | Can Assign Tasks To |
|------|-------------------------|---------------------|
| Super Admin | Everyone | Everyone |
| Chairman | Vice Chairman to Students | Vice Chairman to Students |
| Director | Principal to Students | Principal to Students |
| Principal | HOD to Students | HOD to Students |
| HOD | Faculty to Students | Faculty to Students |
| Faculty | Students only | Students only |
| Student | None | None |

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for Mac) or Android Studio (for Android)
- Firebase account

### Installation

1. **Clone or navigate to the project directory**
```bash
cd CampussConnect
```

2. **Install dependencies**
```bash
npm install
```

Required packages will be installed:
- `firebase` - Firebase SDK
- `@react-navigation/native` - Navigation
- `@react-navigation/stack` - Stack navigation
- `expo-notifications` - Push notifications
- `expo-task-manager` - Background tasks
- `@react-native-async-storage/async-storage` - Local storage
- `expo-image-picker` - Image selection
- `expo-document-picker` - Document selection
- `expo-file-system` - File operations

3. **Install these dependencies manually if not already installed:**
```bash
npx expo install firebase
npx expo install @react-navigation/native @react-navigation/stack
npx expo install expo-notifications expo-task-manager
npx expo install @react-native-async-storage/async-storage
npx expo install expo-image-picker expo-document-picker expo-file-system
```

### Firebase Setup

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add Project"
   - Follow the setup wizard

2. **Enable Firebase Services**
   - **Authentication**: Enable Email/Password authentication
   - **Firestore Database**: Create database in production mode
   - **Storage**: Enable Firebase Storage
   - **Cloud Messaging**: Enable for push notifications

3. **Get Firebase Configuration**
   - Go to Project Settings → General
   - Scroll to "Your apps" → Add web app
   - Copy the configuration object

4. **Update Firebase Config**
   - Open `src/config/firebase.js`
   - Replace the placeholder values with your Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

5. **Configure Firestore Security Rules**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId || 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'super_admin';
    }
    
    // Meetings collection
    match /meetings/{meetingId} {
      allow read: if request.auth != null && 
                     request.auth.uid in resource.data.participants;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
                               request.auth.uid == resource.data.createdBy;
    }
    
    // Tasks collection
    match /tasks/{taskId} {
      allow read: if request.auth != null && 
                     (request.auth.uid == resource.data.assignedTo || 
                      request.auth.uid == resource.data.assignedBy);
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
                       (request.auth.uid == resource.data.assignedTo || 
                        request.auth.uid == resource.data.assignedBy);
    }
  }
}
```

6. **Configure Storage Rules**

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /tasks/{taskId}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    match /meetings/{meetingId}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

### Running the App

1. **Start the development server**
```bash
npx expo start
```

2. **Run on device**
   - **iOS**: Press `i` or scan QR code with Camera app
   - **Android**: Press `a` or scan QR code with Expo Go app
   - **Web**: Press `w`

3. **Install Expo Go on your mobile device**
   - [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)
   - [Android - Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

## 📁 Project Structure

```
CampussConnect/
├── App.js                          # Main application entry
├── app.json                        # Expo configuration
├── package.json                    # Dependencies
├── src/
│   ├── config/
│   │   └── firebase.js            # Firebase configuration
│   ├── constants/
│   │   ├── roles.js               # User roles & permissions
│   │   └── taskStatus.js          # Task status constants
│   ├── contexts/
│   │   └── AuthContext.js         # Authentication context
│   ├── navigation/
│   │   └── AppNavigator.js        # Navigation configuration
│   ├── screens/
│   │   ├── auth/
│   │   │   └── LoginScreen.js     # Login screen
│   │   ├── dashboard/
│   │   │   └── DashboardScreen.js # Main dashboard
│   │   ├── meetings/              # Meeting screens (to be added)
│   │   ├── tasks/                 # Task screens (to be added)
│   │   └── admin/                 # Admin screens (to be added)
│   ├── services/
│   │   ├── authService.js         # Authentication services
│   │   ├── meetingService.js      # Meeting CRUD operations
│   │   ├── taskService.js         # Task CRUD operations
│   │   └── notificationService.js # Notification handling
│   ├── utils/
│   │   ├── dateUtils.js           # Date formatting utilities
│   │   ├── validation.js          # Form validation
│   │   └── fileUtils.js           # File upload utilities
│   └── components/                # Reusable components
│       ├── common/                # Common UI components
│       ├── meetings/              # Meeting-specific components
│       └── tasks/                 # Task-specific components
```

## 🔐 Initial Setup

### Create Super Admin Account

Since this is the first installation, you'll need to create a super admin account manually:

1. **Go to Firebase Console → Authentication**
2. **Click "Add User"**
3. **Enter email and password**
4. **Copy the User UID**
5. **Go to Firestore Database → Create document in 'users' collection**

```json
{
  "uid": "PASTE_USER_UID_HERE",
  "email": "admin@college.edu",
  "name": "Super Admin",
  "role": "super_admin",
  "createdAt": "2026-02-23T00:00:00.000Z",
  "updatedAt": "2026-02-23T00:00:00.000Z"
}
```

6. **Login with the super admin credentials**

## 📱 Features Implementation Status

### ✅ Phase 1 - Foundation (COMPLETED)
- [x] Project setup with Expo
- [x] Firebase configuration
- [x] Role & hierarchy system
- [x] Authentication context
- [ ] Basic navigation structure
- [x] Preloader screen

### 🚧 Phase 2 - Core Services (IN PROGRESS)
- [x] Authentication service
- [x] Meeting service (CRUD)
- [x] Task service (CRUD)
- [x] Notification service
- [ ] User management service

### 📋 Phase 3 - UI Screens (NEXT)
- [x] Login screen
- [x] Dashboard screen
- [ ] Meeting list screen
- [ ] Meeting details screen
- [ ] Create meeting screen
- [ ] Task list screen
- [ ] Task details screen
- [ ] Task submission screen
- [ ] Profile screen

### 🔔 Phase 4 - Notifications & Alarms
- [ ] Push notification setup
- [ ] Local notification implementation
- [ ] Meeting reminders (24h, 1h before)
- [ ] Task deadline alarms
- [ ] Approval notifications

### 👨‍💼 Phase 5 - Admin Features
- [ ] User registration by role
- [ ] Role management
- [ ] Analytics dashboard
- [ ] Report generation
- [ ] Department management

### 🎨 Phase 6 - Polish
- [ ] UI/UX improvements
- [ ] Loading states
- [ ] Error handling
- [ ] Offline support
- [ ] Data caching

## 🔧 Configuration

### App Configuration

Edit `app.json` for app-specific settings:

```json
{
  "expo": {
    "name": "CampussConnect",
    "slug": "campussconnect",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#007AFF"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.yourorg.campussconnect"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#007AFF"
      },
      "package": "com.yourorg.campussconnect",
      "permissions": [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "NOTIFICATIONS"
      ]
    }
  }
}
```

## 📊 Database Structure

### Firestore Collections

#### users/
```javascript
{
  uid: string,
  email: string,
  name: string,
  role: string, // from ROLES constant
  collegeId: string,
  departmentId: string,
  phone: string,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### meetings/
```javascript
{
  id: string,
  title: string,
  purpose: string,
  agenda: array,
  participants: array, // [{uid, name, role}]
  dateTime: timestamp,
  location: string,
  createdBy: string,
  attachments: array,
  status: string, // scheduled, ongoing, completed, cancelled
  createdAt: timestamp,
  updatedAt: timestamp,
  notes: subcollection // personal and official notes
}
```

#### tasks/
```javascript
{
  id: string,
  title: string,
  description: string,
  assignedBy: string,
  assignedTo: string,
  meetingId: string, // optional
  deadline: timestamp,
  priority: string, // low, medium, high, urgent
  status: string, // pending, in_progress, submitted, approved, rejected
  evidenceUrls: array,
  submittedAt: timestamp,
  approvedAt: timestamp,
  approvalComment: string,
  rejectionComment: string,
  createdAt: timestamp,
  updatedAt: timestamp,
  comments: subcollection
}
```

## 🚀 Deployment

### Build for Production

**Android:**
```bash
expo build:android
```

**iOS:**
```bash
expo build:ios
```

### Alternative: EAS Build (Recommended)

1. Install EAS CLI
```bash
npm install -g eas-cli
```

2. Configure EAS
```bash
eas build:configure
```

3. Build
```bash
eas build --platform android
eas build --platform ios
```

## 🐛 Troubleshooting

### Common Issues

**Firebase not connecting:**
- Verify firebase.js configuration
- Check internet connection
- Ensure Firebase services are enabled

**Expo Go not loading:**
- Ensure phone and computer are on same WiFi
- Try restarting Metro bundler
- Clear Expo cache: `expo start -c`

**Notifications not working:**
- Request permissions on first launch
- Check device notification settings
- For iOS: Notifications don't work in Expo Go, need development build

## 📝 Next Steps

1. **Install all dependencies**: Run the installation commands above
2. **Configure Firebase**: Set up Firebase project and update config
3. **Create Super Admin**: Add initial admin user in Firebase
4. **Test Login**: Run app and login with admin credentials
5. **Start Development**: Begin building remaining screens and features

## 📞 Support

For issues or questions:
- Check Firebase Console for errors
- Review Expo documentation: https://docs.expo.dev
- Check React Navigation docs: https://reactnavigation.org

## 📄 License

© 2026 CampussConnect - Educational Institution Management System

---

**Built with:** React Native, Expo, Firebase
**Version:** 1.0.0
**Last Updated:** February 23, 2026
