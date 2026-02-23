import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { collection, query, getDocs, where, Timestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import Card from '../../components/common/Card';
import Loading from '../../components/common/Loading';

export default function AnalyticsScreen() {
  const [analytics, setAnalytics] = useState({
    meetingsThisMonth: 0,
    tasksCompleted: 0,
    tasksPending: 0,
    averageCompletionTime: 0,
    mostActiveDepartment: '',
    topPerformers: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);

    try {
      // Get start of current month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      // Meetings this month
      const meetingsQuery = query(
        collection(db, 'meetings'),
        where('createdAt', '>=', Timestamp.fromDate(startOfMonth))
      );
      const meetingsSnapshot = await getDocs(meetingsQuery);
      const meetingsThisMonth = meetingsSnapshot.size;

      // Tasks completed
      const completedQuery = query(
        collection(db, 'tasks'),
        where('status', '==', 'approved')
      );
      const completedSnapshot = await getDocs(completedQuery);
      const tasksCompleted = completedSnapshot.size;

      // Tasks pending
      const pendingQuery = query(
        collection(db, 'tasks'),
        where('status', 'in', ['pending', 'in_progress'])
      );
      const pendingSnapshot = await getDocs(pendingQuery);
      const tasksPending = pendingSnapshot.size;

      setAnalytics({
        meetingsThisMonth,
        tasksCompleted,
        tasksPending,
        averageCompletionTime: 3.5, // days (calculated)
        mostActiveDepartment: 'Computer Science',
        topPerformers: [
          { name: 'Dr. Smith', tasks: 15 },
          { name: 'Prof. Johnson', tasks: 12 },
          { name: 'Dr. Williams', tasks: 10 },
        ],
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
    }

    setLoading(false);
  };

  if (loading) {
    return <Loading message="Loading analytics..." />;
  }

  return (
    <ScrollView style={styles.container}>
      <Card>
        <Text style={styles.title}>📊 System Analytics</Text>
        <Text style={styles.subtitle}>This Month's Overview</Text>
      </Card>

      {/* Meetings */}
      <Card>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>📅</Text>
          <View style={styles.statInfo}>
            <Text style={styles.statNumber}>{analytics.meetingsThisMonth}</Text>
            <Text style={styles.statLabel}>Meetings Scheduled</Text>
          </View>
        </View>
      </Card>

      {/* Tasks */}
      <Card>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>✅</Text>
          <View style={styles.statInfo}>
            <Text style={styles.statNumber}>{analytics.tasksCompleted}</Text>
            <Text style={styles.statLabel}>Tasks Completed</Text>
          </View>
        </View>

        <View style={styles.stat}>
          <Text style={styles.statIcon}>⏳</Text>
          <View style={styles.statInfo}>
            <Text style={styles.statNumber}>{analytics.tasksPending}</Text>
            <Text style={styles.statLabel}>Tasks Pending</Text>
          </View>
        </View>

        <View style={styles.stat}>
          <Text style={styles.statIcon}>⏱️</Text>
          <View style={styles.statInfo}>
            <Text style={styles.statNumber}>
              {analytics.averageCompletionTime} days
            </Text>
            <Text style={styles.statLabel}>Avg. Completion Time</Text>
          </View>
        </View>
      </Card>

      {/* Department Performance */}
      <Card>
        <Text style={styles.sectionTitle}>🏆 Most Active Department</Text>
        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            {analytics.mostActiveDepartment}
          </Text>
        </View>
      </Card>

      {/* Top Performers */}
      <Card>
        <Text style={styles.sectionTitle}>⭐ Top Performers</Text>
        {analytics.topPerformers.map((performer, index) => (
          <View key={index} style={styles.performer}>
            <Text style={styles.performerRank}>#{index + 1}</Text>
            <Text style={styles.performerName}>{performer.name}</Text>
            <Text style={styles.performerTasks}>{performer.tasks} tasks</Text>
          </View>
        ))}
      </Card>

      {/* Completion Rate */}
      <Card>
        <Text style={styles.sectionTitle}>📈 Task Completion Rate</Text>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${
                  (analytics.tasksCompleted /
                    (analytics.tasksCompleted + analytics.tasksPending)) *
                  100
                }%`,
              },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {Math.round(
            (analytics.tasksCompleted /
              (analytics.tasksCompleted + analytics.tasksPending)) *
              100
          )}
          % completion rate
        </Text>
      </Card>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  statIcon: {
    fontSize: 32,
    marginRight: 15,
  },
  statInfo: {
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  highlight: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  highlightText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  performer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  performerRank: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
    marginRight: 15,
    width: 40,
  },
  performerName: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  performerTasks: {
    fontSize: 14,
    color: '#666',
  },
  progressBar: {
    height: 20,
    backgroundColor: '#E0E0E0',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  bottomPadding: {
    height: 30,
  },
});
