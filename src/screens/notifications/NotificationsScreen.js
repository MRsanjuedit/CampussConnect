import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import { useAuth } from '../../contexts/AuthContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { requestNotificationPermissions } from '../../services/notificationService';

export default function NotificationsScreen() {
  const { userProfile } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [permissionGranted, setPermissionGranted] = useState(false);

  useEffect(() => {
    checkPermissions();
    loadNotifications();

    // Listen for notifications
    const subscription = Notifications.addNotificationReceivedListener(notification => {
      loadNotifications();
    });

    return () => subscription.remove();
  }, []);

  const checkPermissions = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setPermissionGranted(status === 'granted');
  };

  const requestPermissions = async () => {
    const result = await requestNotificationPermissions();
    if (result.success) {
      setPermissionGranted(true);
      Alert.alert('Success', 'Notification permissions granted');
    } else {
      Alert.alert('Permission Denied', 'Please enable notifications in settings');
    }
  };

  const loadNotifications = async () => {
    // In a real app, load from Firestore notifications collection
    // For now, showing dummy data
    const dummyNotifications = [
      {
        id: '1',
        title: 'New Meeting Scheduled',
        body: 'Faculty meeting tomorrow at 10 AM',
        time: new Date(),
        read: false,
      },
      {
        id: '2',
        title: 'Task Assigned',
        body: 'Complete project documentation',
        time: new Date(Date.now() - 86400000),
        read: true,
      },
    ];
    setNotifications(dummyNotifications);
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const clearAll = () => {
    Alert.alert(
      'Clear All',
      'Are you sure you want to clear all notifications?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', onPress: () => setNotifications([]) }
      ]
    );
  };

  const renderNotification = ({ item }) => (
    <Card onPress={() => markAsRead(item.id)}>
      <View style={styles.notificationHeader}>
        <Text style={[styles.title, !item.read && styles.unreadTitle]}>
          {item.title}
        </Text>
        {!item.read && <View style={styles.unreadDot} />}
      </View>
      <Text style={styles.body}>{item.body}</Text>
      <Text style={styles.time}>
        {item.time.toLocaleDateString()} at {item.time.toLocaleTimeString()}
      </Text>
    </Card>
  );

  if (!permissionGranted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionIcon}>🔔</Text>
        <Text style={styles.permissionTitle}>Enable Notifications</Text>
        <Text style={styles.permissionText}>
          Get notified about meetings, tasks, and important updates
        </Text>
        <Button
          title="Enable Notifications"
          onPress={requestPermissions}
          variant="primary"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {notifications.length > 0 && (
        <View style={styles.header}>
          <Text style={styles.headerText}>
            {notifications.filter(n => !n.read).length} unread
          </Text>
          <TouchableOpacity onPress={clearAll}>
            <Text style={styles.clearButton}>Clear All</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={notifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={styles.emptyText}>No notifications</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#F5F5F5',
  },
  permissionIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  permissionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerText: {
    fontSize: 14,
    color: '#666',
  },
  clearButton: {
    fontSize: 14,
    color: '#F44336',
    fontWeight: '500',
  },
  listContent: {
    padding: 15,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  unreadTitle: {
    fontWeight: 'bold',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007AFF',
  },
  body: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  time: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});
