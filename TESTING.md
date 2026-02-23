# Testing Checklist

## Phase 1: Setup Testing

### Firebase Configuration
- [ ] Firebase project created
- [ ] Authentication enabled (Email/Password)
- [ ] Firestore database created
- [ ] Storage enabled
- [ ] Cloud Messaging enabled
- [ ] firebase.js configured with correct credentials
- [ ] Security rules applied (Firestore + Storage)

### Super Admin Setup
- [ ] Super admin user created in Firebase Auth
- [ ] User document created in Firestore users collection
- [ ] Role set to 'super_admin'

### Dependencies
- [ ] All npm packages installed
- [ ] No installation errors
- [ ] App starts with `npx expo start`

## Phase 2: Authentication Testing

### Login Flow
- [ ] Open app and see preloader (3 seconds)
- [ ] Preloader shows "CampussConnect" title
- [ ] Login screen appears after preloader
- [ ] Enter super admin email and password
- [ ] Click Login button
- [ ] Loading indicator shows
- [ ] Dashboard appears after successful login

### Error Handling
- [ ] Wrong password shows error
- [ ] Invalid email shows error
- [ ] Empty fields show validation error

## Phase 3: Dashboard Testing

### Dashboard Display
- [ ] User name displays correctly
- [ ] User role displays as "Super Admin"
- [ ] Stats cards show (Meetings, Tasks, Approvals)
- [ ] Quick action buttons visible
- [ ] All buttons are tappable

### Navigation
- [ ] Tapping "Meetings" button navigates (when implemented)
- [ ] Tapping "Tasks" button navigates (when implemented)
- [ ] Pull to refresh works

## Phase 4: Permissions Testing

### Role Hierarchy
- [ ] Create users with different roles
- [ ] Login as HOD
- [ ] Verify can only schedule for Faculty/Students
- [ ] Login as Faculty
- [ ] Verify can only schedule for Students
- [ ] Login as Student
- [ ] Verify cannot schedule meetings

### Meeting Permissions
```javascript
// Test with roles.js
import { canScheduleMeetingFor } from './src/constants/roles';

canScheduleMeetingFor('hod', 'faculty') // should be true
canScheduleMeetingFor('hod', 'principal') // should be false
canScheduleMeetingFor('faculty', 'student') // should be true
```

## Phase 5: Notification Testing (When Implemented)

### Permission Request
- [ ] App requests notification permissions on first launch
- [ ] iOS: Shows permission dialog
- [ ] Android: Shows permission dialog
- [ ] Permission granted successfully

### Local Notifications
- [ ] Schedule test notification
- [ ] Notification appears on time
- [ ] Notification sound plays
- [ ] Tapping notification opens app

## Phase 6: Meeting Module Testing (When Implemented)

### Create Meeting
- [ ] Open "Create Meeting" screen
- [ ] Fill all required fields
- [ ] Select participants
- [ ] Attach files
- [ ] Submit meeting
- [ ] Meeting appears in calendar
- [ ] Participants receive notifications

### Meeting Details
- [ ] Open meeting details
- [ ] All information displays correctly
- [ ] Can add personal notes
- [ ] Can add official notes (if organizer)
- [ ] Can download attachments

## Phase 7: Task Module Testing (When Implemented)

### Create Task
- [ ] Assign task to lower hierarchy role
- [ ] Cannot assign to higher hierarchy role
- [ ] Set deadline
- [ ] Set priority
- [ ] Task created successfully

### Task Workflow
- [ ] Assignee receives notification
- [ ] Assignee can update status to "In Progress"
- [ ] Assignee can upload evidence
- [ ] Assignee can submit task
- [ ] Assigner receives submission notification
- [ ] Assigner can approve/reject
- [ ] Assignee receives approval notification

## Phase 8: File Upload Testing (When Implemented)

### Image Upload
- [ ] Open image picker
- [ ] Select image
- [ ] Image uploads to Firebase Storage
- [ ] Download URL saved to Firestore
- [ ] Image viewable in app

### Document Upload
- [ ] Open document picker
- [ ] Select PDF/DOC file
- [ ] File uploads successfully
- [ ] File size limit enforced (10MB)
- [ ] File downloadable

## Phase 9: Performance Testing

### App Performance
- [ ] App starts in < 5 seconds
- [ ] Preloader smooth animation
- [ ] Navigation transitions smooth
- [ ] No lag when scrolling lists
- [ ] Images load quickly

### Firebase Performance
- [ ] Firestore queries return < 2 seconds
- [ ] File uploads complete successfully
- [ ] Large files (5MB+) upload successfully
- [ ] Offline mode works (Firestore cache)

## Phase 10: Security Testing

### Authentication
- [ ] Cannot access app without login
- [ ] Session persists after app close
- [ ] Logout clears session
- [ ] Cannot bypass auth with direct navigation

### Data Access
- [ ] User can only see their meetings
- [ ] User can only see assigned/created tasks
- [ ] Cannot access other users' data
- [ ] Firebase rules enforce permissions

### File Security
- [ ] Uploaded files accessible only to authenticated users
- [ ] File type validation works
- [ ] File size limits enforced
- [ ] Malicious file upload blocked

## Phase 11: Cross-Platform Testing

### iOS Testing
- [ ] App runs on iOS simulator
- [ ] Notifications work
- [ ] Camera/Photo picker works
- [ ] File picker works
- [ ] All UI elements render correctly

### Android Testing
- [ ] App runs on Android emulator
- [ ] Notifications work
- [ ] Camera/Photo picker works
- [ ] File picker works
- [ ] All UI elements render correctly

### Both Platforms
- [ ] Consistent UI across platforms
- [ ] Same functionality on both
- [ ] No platform-specific crashes

## Phase 12: User Acceptance Testing

### HOD Workflow
- [ ] Login as HOD
- [ ] Create meeting with faculty
- [ ] Assign task to faculty
- [ ] Review submitted task
- [ ] Approve/reject task

### Faculty Workflow
- [ ] Login as Faculty
- [ ] View assigned meetings
- [ ] View assigned tasks
- [ ] Complete task
- [ ] Upload evidence
- [ ] Submit for approval

### Student Workflow
- [ ] Login as Student
- [ ] View meetings
- [ ] View assigned tasks
- [ ] Cannot create meetings
- [ ] Cannot assign tasks

## Bug Tracking

| Bug # | Description | Severity | Status | Fixed In |
|-------|-------------|----------|--------|----------|
| 1 | | | | |
| 2 | | | | |

## Test Results Summary

- **Total Tests**: ___
- **Passed**: ___
- **Failed**: ___
- **Skipped**: ___
- **Pass Rate**: ___%

## Notes

Add any additional observations, issues, or recommendations here.

---

**Tested By**: _________________
**Date**: _________________
**Version**: 1.0.0
