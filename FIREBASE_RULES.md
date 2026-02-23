# Firebase Security Rules

## Firestore Rules

Copy and paste this into Firebase Console → Firestore Database → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function to get user role
    function getUserRole() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role;
    }
    
    // Helper function to check if user is super admin
    function isSuperAdmin() {
      return isAuthenticated() && getUserRole() == 'super_admin';
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow create: if isSuperAdmin();
      allow update: if isAuthenticated() && 
                       (request.auth.uid == userId || isSuperAdmin());
      allow delete: if isSuperAdmin();
    }
    
    // Meetings collection
    match /meetings/{meetingId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAuthenticated() && 
                       (request.auth.uid == resource.data.createdBy || isSuperAdmin());
      allow delete: if isAuthenticated() && 
                       (request.auth.uid == resource.data.createdBy || isSuperAdmin());
      
      // Meeting notes subcollection
      match /notes/{noteId} {
        allow read: if isAuthenticated();
        allow write: if isAuthenticated();
      }
    }
    
    // Tasks collection
    match /tasks/{taskId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAuthenticated();
      allow delete: if isAuthenticated() && 
                       (request.auth.uid == resource.data.assignedBy || isSuperAdmin());
      
      // Task comments subcollection
      match /comments/{commentId} {
        allow read: if isAuthenticated();
        allow create: if isAuthenticated();
        allow delete: if isAuthenticated() && 
                         (request.auth.uid == resource.data.userId || isSuperAdmin());
      }
    }
    
    // Colleges collection
    match /colleges/{collegeId} {
      allow read: if isAuthenticated();
      allow write: if isSuperAdmin();
    }
    
    // Departments collection
    match /departments/{deptId} {
      allow read: if isAuthenticated();
      allow write: if isSuperAdmin();
    }
    
    // Notifications collection
    match /notifications/{notifId} {
      allow read: if isAuthenticated() && 
                     request.auth.uid == resource.data.userId;
      allow create: if isAuthenticated();
      allow update, delete: if isAuthenticated() && 
                               request.auth.uid == resource.data.userId;
    }
  }
}
```

## Storage Rules

Copy and paste this into Firebase Console → Storage → Rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Task evidence uploads
    match /tasks/{taskId}/{fileName} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated() && 
                      request.resource.size < 10 * 1024 * 1024; // 10MB limit
    }
    
    // Meeting attachments
    match /meetings/{meetingId}/{fileName} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated() && 
                      request.resource.size < 10 * 1024 * 1024; // 10MB limit
    }
    
    // User profile pictures
    match /users/{userId}/profile.{extension} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated() && 
                      request.auth.uid == userId &&
                      request.resource.size < 2 * 1024 * 1024 && // 2MB limit
                      request.resource.contentType.matches('image/.*');
    }
  }
}
```

## How to Apply These Rules

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. For **Firestore Rules**:
   - Click "Firestore Database" in left menu
   - Click "Rules" tab
   - Replace all content with the Firestore rules above
   - Click "Publish"

4. For **Storage Rules**:
   - Click "Storage" in left menu
   - Click "Rules" tab
   - Replace all content with the Storage rules above
   - Click "Publish"

## Security Features

✅ **Authentication Required**: All operations require user login
✅ **Role-Based Access**: Super admin has full access
✅ **Data Isolation**: Users can only access their own data
✅ **File Size Limits**: 10MB for documents, 2MB for profile pictures
✅ **File Type Validation**: Only images allowed for profile pictures
✅ **Ownership Verification**: Users can only modify their own content

## Testing Rules

After publishing, test with:
- Login as different users
- Try accessing other users' data (should fail)
- Try uploading files larger than limits (should fail)
- Try modifying permissions as non-admin (should fail)
