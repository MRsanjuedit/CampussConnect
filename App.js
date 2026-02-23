import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/contexts/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import * as Notifications from 'expo-notifications';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize notifications
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    // Simulate initialization time for preloader
    setTimeout(() => {
      setIsLoading(false);
    }, 3000); // 3 seconds loading time
  }, []);

  // Preloader Screen
  if (isLoading) {
    return (
      <View style={styles.preloaderContainer}>
        <Text style={styles.appTitle}>CampussConnect</Text>
        <Text style={styles.appSubtitle}>College Meeting & Task Management</Text>
        <ActivityIndicator size="large" color="#fff" style={styles.loader} />
        <Text style={styles.loadingText}>Initializing system...</Text>
        <StatusBar style="light" />
      </View>
    );
  }

  // Main App
  return (
    <AuthProvider>
      <AppNavigator />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  preloaderContainer: {
    flex: 1,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  appTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'center',
  },
  appSubtitle: {
    fontSize: 14,
    color: '#E0E0E0',
    marginBottom: 50,
    textAlign: 'center',
  },
  loader: {
    marginVertical: 30,
  },
  loadingText: {
    fontSize: 16,
    color: '#fff',
    marginTop: 10,
  },
});
