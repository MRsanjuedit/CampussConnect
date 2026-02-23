import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Request notification permissions
export const requestNotificationPermissions = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return { success: false, error: 'Permission not granted' };
    }

    // Get push notification token
    const token = await Notifications.getExpoPushTokenAsync();
    return { success: true, token: token.data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Schedule local notification
export const scheduleLocalNotification = async (title, body, data, triggerDate) => {
  try {
    const trigger = triggerDate
      ? { date: triggerDate }
      : null; // null means immediate

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
      },
      trigger,
    });

    return { success: true, notificationId: id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Cancel scheduled notification
export const cancelScheduledNotification = async (notificationId) => {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Send meeting reminder notification
export const scheduleMeetingReminder = async (meetingData) => {
  try {
    const meetingDate = new Date(meetingData.dateTime);
    
    // Schedule 24 hours before
    const reminderDate24h = new Date(meetingDate.getTime() - 24 * 60 * 60 * 1000);
    if (reminderDate24h > new Date()) {
      await scheduleLocalNotification(
        'Meeting Reminder',
        `Meeting "${meetingData.title}" is tomorrow at ${meetingDate.toLocaleTimeString()}`,
        { type: 'meeting', meetingId: meetingData.id },
        reminderDate24h
      );
    }

    // Schedule 1 hour before
    const reminderDate1h = new Date(meetingDate.getTime() - 60 * 60 * 1000);
    if (reminderDate1h > new Date()) {
      await scheduleLocalNotification(
        'Meeting Starting Soon',
        `Meeting "${meetingData.title}" starts in 1 hour`,
        { type: 'meeting', meetingId: meetingData.id },
        reminderDate1h
      );
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Send task deadline reminder
export const scheduleTaskDeadlineReminder = async (taskData) => {
  try {
    if (!taskData.deadline) return { success: true };

    const deadlineDate = new Date(taskData.deadline);
    
    // Schedule 24 hours before deadline
    const reminderDate = new Date(deadlineDate.getTime() - 24 * 60 * 60 * 1000);
    if (reminderDate > new Date()) {
      await scheduleLocalNotification(
        'Task Deadline Approaching',
        `Task "${taskData.title}" is due tomorrow`,
        { type: 'task', taskId: taskData.id },
        reminderDate
      );
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Send instant notification
export const sendInstantNotification = async (title, body, data = {}) => {
  return await scheduleLocalNotification(title, body, data, null);
};

// Get all scheduled notifications
export const getAllScheduledNotifications = async () => {
  try {
    const notifications = await Notifications.getAllScheduledNotificationsAsync();
    return { success: true, data: notifications };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Cancel all notifications
export const cancelAllNotifications = async () => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
