# CampussConnect - Architecture Overview

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Mobile App (React Native + Expo)        │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Auth       │  │  Dashboard   │  │  Meetings    │      │
│  │   Module     │  │   Module     │  │   Module     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Tasks      │  │ Notifications│  │    Admin     │      │
│  │   Module     │  │   Module     │  │   Module     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Firebase Backend                        │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Firebase    │  │  Firestore   │  │   Storage    │      │
│  │  Auth        │  │  Database    │  │   (Files)    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐                        │
│  │   Cloud      │  │  Cloud       │                        │
│  │  Functions   │  │  Messaging   │                        │
│  └──────────────┘  └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

## Module Architecture

### 1. Authentication Module

**Purpose**: Handle user login, signup, and session management

**Components**:
- Login Screen
- AuthContext (state management)
- authService (Firebase Auth integration)

**Flow**:
```
User Input → authService → Firebase Auth → AuthContext → App Navigation
```

### 2. Dashboard Module

**Purpose**: Main hub showing user-specific information

**Components**:
- DashboardScreen
- Quick Stats Cards
- Meeting List Preview
- Task List Preview
- Quick Actions

**Data Sources**:
- User profile (Firestore)
- Recent meetings (Firestore)
- Assigned tasks (Firestore)
- Pending approvals (Firestore)

### 3. Meeting Module

**Purpose**: Schedule, manage, and track meetings

**Features**:
- Create meeting
- View meeting calendar
- Meeting details
- Meeting notes (personal & official)
- Participant management
- Attachment handling

**Services**:
- meetingService.js (CRUD operations)
- notificationService.js (reminders)

**Flow**:
```
Create Meeting → Validate Permissions → Save to Firestore → 
Notify Participants → Schedule Reminders
```

### 4. Task Module

**Purpose**: Create, assign, track, and approve tasks

**Features**:
- Task creation
- Task assignment
- Evidence upload
- Status tracking
- Approval workflow
- Comments/discussion

**Services**:
- taskService.js (CRUD operations)
- fileUtils.js (evidence upload)
- notificationService.js (deadline alerts)

**Workflow**:
```
Assign Task → Assignee Works → Upload Evidence → 
Submit for Approval → Higher Authority Reviews → 
Approve/Reject → Notify Assignee
```

### 5. Notification Module

**Purpose**: Handle all app notifications and reminders

**Types**:
- Push Notifications (online)
- Local Notifications (offline)
- Scheduled Alarms

**Triggers**:
- Meeting created
- Meeting reminder (24h, 1h before)
- Task assigned
- Task deadline approaching
- Task approved/rejected
- Comment added

### 6. Admin Module

**Purpose**: System-wide management (Super Admin)

**Features**:
- User registration
- Role management
- College/Department management
- Analytics dashboard
- System settings

## Data Flow Architecture

### Meeting Creation Flow

```
1. HOD opens "Create Meeting" screen
   ↓
2. HOD selects faculty members (only allowed roles)
   ↓
3. HOD fills meeting details (title, agenda, date)
   ↓
4. App validates permissions using MEETING_PERMISSIONS
   ↓
5. meetingService.createMeeting() saves to Firestore
   ↓
6. Firebase Cloud Function triggers
   ↓
7. Push notifications sent to all participants
   ↓
8. Local reminders scheduled (24h, 1h before)
   ↓
9. Meeting appears in participants' calendars
```

### Task Approval Flow

```
1. Faculty assigned task by HOD
   ↓
2. Faculty works on task
   ↓
3. Faculty uploads evidence (photos/PDFs)
   ↓
4. fileUtils uploads files to Firebase Storage
   ↓
5. Faculty submits task
   ↓
6. taskService updates status to "submitted"
   ↓
7. Push notification sent to HOD
   ↓
8. HOD reviews evidence
   ↓
9. HOD approves or rejects with comment
   ↓
10. taskService updates status
   ↓
11. Notification sent to Faculty
   ↓
12. If approved: Task marked complete
    If rejected: Faculty can resubmit
```

## Security Architecture

### Role-Based Access Control (RBAC)

**Hierarchy Levels**:
```
Level 9: Super Admin (full system access)
Level 8: Chairman
Level 7: Vice Chairman
Level 6: Director
Level 5: Principal
Level 4: HOD
Level 3: Faculty
Level 2: Non-Teaching Staff
Level 1: Student
```

**Permission Rules**:
1. Users can only schedule meetings for lower hierarchy roles
2. Users can only assign tasks to lower hierarchy roles
3. Users can only approve tasks assigned by themselves
4. Super Admin can override all permissions
5. Users can only view meetings they're invited to
6. Users can only view tasks assigned to/by them

### Firestore Security Rules

```javascript
// Example: Meeting read access
allow read: if request.auth != null && 
              request.auth.uid in resource.data.participants;

// Example: Task update (only assignee or creator)
allow update: if request.auth != null && 
                 (request.auth.uid == resource.data.assignedTo || 
                  request.auth.uid == resource.data.assignedBy);
```

## File Storage Architecture

### Structure

```
Firebase Storage
├── tasks/
│   ├── {taskId}/
│   │   ├── evidence_1.jpg
│   │   ├── evidence_2.pdf
│   │   └── document.docx
├── meetings/
│   ├── {meetingId}/
│   │   ├── agenda.pdf
│   │   └── presentation.pptx
└── users/
    ├── {userId}/
        └── profile.jpg
```

### Upload Process

```
1. User selects file
   ↓
2. expo-image-picker or expo-document-picker
   ↓
3. fileUtils.uploadFile(uri, path)
   ↓
4. Firebase Storage Upload
   ↓
5. Get download URL
   ↓
6. Save URL to Firestore document
```

## Notification Architecture

### Push Notifications (Online)

```
Event Triggered → Firebase Cloud Function → 
FCM (Firebase Cloud Messaging) → User Device → 
expo-notifications displays
```

### Local Notifications (Offline)

```
Event Scheduled → expo-notifications.scheduleNotificationAsync() → 
Device Alarm Set → Trigger at scheduled time → 
Display notification (even if offline)
```

### Background Tasks

```
expo-task-manager registers background task → 
Runs periodically → Checks deadlines → 
Schedules notifications if needed
```

## State Management Architecture

### Context-Based State

**AuthContext**:
- Current user
- User profile
- Authentication status
- Loading state

**Benefits**:
- Simple to implement
- Good for small-medium apps
- No additional dependencies
- Easy to understand

**Alternative** (for larger scale):
- Redux
- MobX
- Zustand

## Navigation Architecture

### Stack Navigation

```
App
├── Auth Stack (if not logged in)
│   ├── Login
│   ├── ForgotPassword
│   └── ResetPassword
│
└── Main Stack (if logged in)
    ├── Dashboard
    ├── Meetings Stack
    │   ├── MeetingList
    │   ├── MeetingDetails
    │   ├── CreateMeeting
    │   └── MeetingNotes
    ├── Tasks Stack
    │   ├── TaskList
    │   ├── TaskDetails
    │   ├── CreateTask
    │   └── SubmitTask
    ├── Profile
    └── Admin Stack (for Super Admin)
        ├── UserManagement
        ├── Analytics
        └── Settings
```

## Offline Support Architecture

### Data Caching

```
Firestore enableOfflineSupport → 
Automatic local cache → 
App works offline → 
Syncs when online
```

### Local Storage

```
AsyncStorage stores:
- User preferences
- Draft content
- Temporary data
- Cache keys
```

## Performance Optimization

### Best Practices Implemented

1. **Lazy Loading**: Load screens only when needed
2. **Pagination**: Limit Firestore queries
3. **Image Optimization**: Compress before upload
4. **Memoization**: React.memo for components
5. **Debouncing**: Search and form inputs
6. **Virtualized Lists**: FlatList for long lists

## Scalability Considerations

### Current Architecture Scales To:
- 1,000+ users
- 10,000+ meetings/year
- 50,000+ tasks/year

### For Larger Scale:
- Implement microservices
- Use Firebase Functions for complex logic
- Add caching layer (Redis)
- Implement CDN for files
- Use Firestore composite indexes
- Consider database sharding

## Deployment Architecture

### Development
```
Local → Expo Go → Live Reload
```

### Staging
```
Code → EAS Build → TestFlight/Internal Testing
```

### Production
```
Code → EAS Build → 
App Store (iOS) + Play Store (Android)
```

---

**Version**: 1.0.0
**Last Updated**: February 23, 2026
