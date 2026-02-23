import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { getUserMeetings } from '../../services/meetingService';
import { getAssignedTasks, getPendingApprovalTasks } from '../../services/taskService';
import { ROLES } from '../../constants/roles';

export default function DashboardScreen({ navigation }) {
  const { userProfile } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    if (!userProfile) return;

    setLoading(true);

    // Load meetings
    const meetingsResult = await getUserMeetings(userProfile.uid);
    if (meetingsResult.success) {
      setMeetings(meetingsResult.data.slice(0, 5)); // Show recent 5
    }

    // Load assigned tasks
    const tasksResult = await getAssignedTasks(userProfile.uid);
    if (tasksResult.success) {
      setTasks(tasksResult.data.slice(0, 5));
    }

    // Load pending approvals (for higher roles)
    const approvalsResult = await getPendingApprovalTasks(userProfile.uid);
    if (approvalsResult.success) {
      setPendingApprovals(approvalsResult.data);
    }

    setLoading(false);
  };

  const getRoleDisplayName = (role) => {
    return role.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadDashboardData} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back,</Text>
        <Text style={styles.userName}>{userProfile?.name}</Text>
        <Text style={styles.userRole}>{getRoleDisplayName(userProfile?.role)}</Text>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{meetings.length}</Text>
          <Text style={styles.statLabel}>Upcoming Meetings</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{tasks.length}</Text>
          <Text style={styles.statLabel}>Active Tasks</Text>
        </View>
        {pendingApprovals.length > 0 && (
          <View style={[styles.statCard, styles.approvalCard]}>
            <Text style={[styles.statNumber, styles.approvalNumber]}>
              {pendingApprovals.length}
            </Text>
            <Text style={[styles.statLabel, styles.approvalLabel]}>
              Pending Approvals
            </Text>
          </View>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Meetings')}
          >
            <Text style={styles.actionIcon}>📅</Text>
            <Text style={styles.actionText}>Meetings</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Tasks')}
          >
            <Text style={styles.actionIcon}>✅</Text>
            <Text style={styles.actionText}>Tasks</Text>
          </TouchableOpacity>

          {userProfile?.role !== ROLES.STUDENT && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('CreateMeeting')}
            >
              <Text style={styles.actionIcon}>➕</Text>
              <Text style={styles.actionText}>New Meeting</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Text style={styles.actionIcon}>🔔</Text>
            <Text style={styles.actionText}>Notifications</Text>
          </TouchableOpacity>

          {userProfile?.role === ROLES.SUPER_ADMIN && (
            <TouchableOpacity
              style={[styles.actionButton, styles.adminButton]}
              onPress={() => navigation.navigate('AdminDashboard')}
            >
              <Text style={styles.actionIcon}>⚙️</Text>
              <Text style={styles.actionText}>Admin Panel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Recent Meetings */}
      {meetings.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Meetings</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Meetings')}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>
          {meetings.map((meeting, index) => (
            <TouchableOpacity
              key={index}
              style={styles.meetingCard}
              onPress={() => navigation.navigate('MeetingDetails', { meetingId: meeting.id })}
            >
              <Text style={styles.meetingTitle}>{meeting.title}</Text>
              <Text style={styles.meetingTime}>
                {new Date(meeting.dateTime).toLocaleString()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Recent Tasks */}
      {tasks.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Tasks</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Tasks')}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>
          {tasks.map((task, index) => (
            <TouchableOpacity
              key={index}
              style={styles.taskCard}
              onPress={() => navigation.navigate('TaskDetails', { taskId: task.id })}
            >
              <Text style={styles.taskTitle}>{task.title}</Text>
              <Text style={styles.taskStatus}>{task.status}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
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
    paddingBottom: 30,
  },
  greeting: {
    fontSize: 16,
    color: '#E0E0E0',
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 5,
  },
  userRole: {
    fontSize: 14,
    color: '#E0E0E0',
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 15,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  approvalCard: {
    backgroundColor: '#FFF3E0',
  },
  approvalNumber: {
    color: '#FF9800',
  },
  approvalLabel: {
    color: '#E65100',
  },
  section: {
    padding: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  viewAll: {
    color: '#007AFF',
    fontSize: 14,
  },
  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionButton: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 5,
  },
  actionText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  adminButton: {
    backgroundColor: '#FF9800',
  },
  meetingCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  meetingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  meetingTime: {
    fontSize: 14,
    color: '#666',
  },
  taskCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  taskStatus: {
    fontSize: 12,
    color: '#007AFF',
    textTransform: 'capitalize',
  },
});
