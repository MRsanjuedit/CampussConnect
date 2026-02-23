import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { collection, query, getDocs, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';

export default function AdminDashboardScreen({ navigation }) {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMeetings: 0,
    totalTasks: 0,
    pendingApprovals: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);

    try {
      // Count users
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const totalUsers = usersSnapshot.size;

      // Count meetings
      const meetingsSnapshot = await getDocs(collection(db, 'meetings'));
      const totalMeetings = meetingsSnapshot.size;

      // Count tasks
      const tasksSnapshot = await getDocs(collection(db, 'tasks'));
      const totalTasks = tasksSnapshot.size;

      // Count pending approvals
      const pendingQuery = query(
        collection(db, 'tasks'),
        where('status', '==', 'submitted')
      );
      const pendingSnapshot = await getDocs(pendingQuery);
      const pendingApprovals = pendingSnapshot.size;

      setStats({
        totalUsers,
        totalMeetings,
        totalTasks,
        pendingApprovals,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }

    setLoading(false);
  };

  if (loading) {
    return <Loading message="Loading dashboard..." />;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
        <Text style={styles.headerSubtitle}>System Overview & Management</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Text style={styles.statIcon}>👥</Text>
          <Text style={styles.statNumber}>{stats.totalUsers}</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </Card>

        <Card style={styles.statCard}>
          <Text style={styles.statIcon}>📅</Text>
          <Text style={styles.statNumber}>{stats.totalMeetings}</Text>
          <Text style={styles.statLabel}>Meetings</Text>
        </Card>

        <Card style={styles.statCard}>
          <Text style={styles.statIcon}>✅</Text>
          <Text style={styles.statNumber}>{stats.totalTasks}</Text>
          <Text style={styles.statLabel}>Tasks</Text>
        </Card>

        <Card style={[styles.statCard, styles.pendingCard]}>
          <Text style={styles.statIcon}>⏳</Text>
          <Text style={[styles.statNumber, styles.pendingNumber]}>
            {stats.pendingApprovals}
          </Text>
          <Text style={styles.statLabel}>Pending Approvals</Text>
        </Card>
      </View>

      {/* Management Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>User Management</Text>
        <Card>
          <Button
            title="Register New User"
            onPress={() => navigation.navigate('CreateUser')}
            variant="primary"
            icon="➕"
          />
          <View style={styles.buttonGap} />
          <Button
            title="Manage Users"
            onPress={() => navigation.navigate('UserManagement')}
            variant="secondary"
            icon="👥"
          />
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>System Management</Text>
        <Card>
          <Button
            title="Colleges & Departments"
            onPress={() => navigation.navigate('ManageColleges')}
            variant="secondary"
            icon="🏛️"
          />
          <View style={styles.buttonGap} />
          <Button
            title="Analytics & Reports"
            onPress={() => navigation.navigate('Analytics')}
            variant="secondary"
            icon="📊"
          />
          <View style={styles.buttonGap} />
          <Button
            title="System Settings"
            onPress={() => navigation.navigate('Settings')}
            variant="secondary"
            icon="⚙️"
          />
        </Card>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickAction}>
            <Text style={styles.quickActionIcon}>📢</Text>
            <Text style={styles.quickActionText}>Broadcast</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickAction}>
            <Text style={styles.quickActionIcon}>📊</Text>
            <Text style={styles.quickActionText}>Reports</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickAction}>
            <Text style={styles.quickActionIcon}>🔍</Text>
            <Text style={styles.quickActionText}>Audit Log</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickAction}>
            <Text style={styles.quickActionIcon}>🔐</Text>
            <Text style={styles.quickActionText}>Security</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#E0E0E0',
    marginTop: 5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 15,
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: 20,
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  pendingCard: {
    backgroundColor: '#FFF3E0',
  },
  pendingNumber: {
    color: '#FF9800',
  },
  section: {
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  buttonGap: {
    height: 10,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickAction: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickActionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  bottomPadding: {
    height: 30,
  },
});
