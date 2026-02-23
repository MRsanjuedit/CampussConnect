# Installation Commands

Run these commands sequentially to install all dependencies:

```bash
# Firebase
npx expo install firebase

# Navigation
npx expo install @react-navigation/native @react-navigation/stack
npx expo install react-native-screens react-native-safe-area-context react-native-gesture-handler

# Expo Modules  
npx expo install expo-notifications
npx expo install expo-task-manager
npx expo install @react-native-async-storage/async-storage
npx expo install expo-image-picker
npx expo install expo-document-picker
npx expo install expo-file-system

# UI Components
npx expo install @react-native-community/datetimepicker
npx expo install @react-native-picker/picker
```

Or run all at once:

```bash
npx expo install firebase @react-navigation/native @react-navigation/stack react-native-screens react-native-safe-area-context react-native-gesture-handler expo-notifications expo-task-manager @react-native-async-storage/async-storage expo-image-picker expo-document-picker expo-file-system @react-native-community/datetimepicker @react-native-picker/picker
```

After installation, run:

```bash
npx expo start
```
