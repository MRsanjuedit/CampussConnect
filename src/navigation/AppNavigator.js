import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { TouchableOpacity, Text } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { signOut } from '../services/authService';
import { ROLES } from '../constants/roles';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';

// Dashboard
import DashboardScreen from '../screens/dashboard/DashboardScreen';

// Meeting Screens
import MeetingListScreen from '../screens/meetings/MeetingListScreen';
import MeetingDetailsScreen from '../screens/meetings/MeetingDetailsScreen';
import CreateMeetingScreen from '../screens/meetings/CreateMeetingScreen';

// Task Screens
import TaskListScreen from '../screens/tasks/TaskListScreen';
import TaskDetailsScreen from '../screens/tasks/TaskDetailsScreen';
import SubmitTaskScreen from '../screens/tasks/SubmitTaskScreen';

// Notifications
import NotificationsScreen from '../screens/notifications/NotificationsScreen';

// Admin Screens
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import CreateUserScreen from '../screens/admin/CreateUserScreen';
import AnalyticsScreen from '../screens/admin/AnalyticsScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const { isAuthenticated, loading, userProfile } = useAuth();

  const handleLogout = async () => {
    await signOut();
  };

  const headerOptions = {
    headerStyle: { backgroundColor: '#007AFF' },
    headerTintColor: '#fff',
    headerTitleStyle: { fontWeight: 'bold' },
  };

  if (loading) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {!isAuthenticated ? (
          // Auth Stack
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
        ) : (
          // Main App Stack
          <>
            <Stack.Screen
              name="Dashboard"
              component={DashboardScreen}
              options={{
                ...headerOptions,
                title: 'CampussConnect',
                headerRight: () => (
                  <TouchableOpacity
                    onPress={handleLogout}
                    style={{ marginRight: 15 }}
                  >
                    <Text style={{ color: '#fff', fontSize: 14 }}>Logout</Text>
                  </TouchableOpacity>
                ),
              }}
            />

            {/* Meeting Screens */}
            <Stack.Screen
              name="Meetings"
              component={MeetingListScreen}
              options={{ ...headerOptions, title: 'Meetings' }}
            />
            <Stack.Screen
              name="MeetingDetails"
              component={MeetingDetailsScreen}
              options={{ ...headerOptions, title: 'Meeting Details' }}
            />
            <Stack.Screen
              name="CreateMeeting"
              component={CreateMeetingScreen}
              options={{ ...headerOptions, title: 'Schedule Meeting' }}
            />

            {/* Task Screens */}
            <Stack.Screen
              name="Tasks"
              component={TaskListScreen}
              options={{ ...headerOptions, title: 'Tasks' }}
            />
            <Stack.Screen
              name="TaskDetails"
              component={TaskDetailsScreen}
              options={{ ...headerOptions, title: 'Task Details' }}
            />
            <Stack.Screen
              name="SubmitTask"
              component={SubmitTaskScreen}
              options={{ ...headerOptions, title: 'Submit Task' }}
            />

            {/* Notifications */}
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{ ...headerOptions, title: 'Notifications' }}
            />

            {/* Admin Screens (Super Admin only) */}
            {userProfile?.role === ROLES.SUPER_ADMIN && (
              <>
                <Stack.Screen
                  name="AdminDashboard"
                  component={AdminDashboardScreen}
                  options={{ ...headerOptions, title: 'Admin Dashboard' }}
                />
                <Stack.Screen
                  name="CreateUser"
                  component={CreateUserScreen}
                  options={{ ...headerOptions, title: 'Create User' }}
                />
                <Stack.Screen
                  name="Analytics"
                  component={AnalyticsScreen}
                  options={{ ...headerOptions, title: 'Analytics' }}
                />
              </>
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
