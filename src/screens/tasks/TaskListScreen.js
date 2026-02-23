import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { getAssignedTasks, getCreatedTasks } from '../../services/taskService';
import Card from '../../components/common/Card';
import Loading from '../../components/common/Loading';
import { TASK_STATUS, TASK_STATUS_COLORS } from '../../constants/taskStatus';
import { formatDate } from '../../utils/dateUtils';

export default function TaskListScreen({ navigation }) {
  const { userProfile } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('assigned'); // assigned, created

  useEffect(() => {
    loadTasks();
  }, [filter]);

  const loadTasks = async () => {
    if (!userProfile) return;

    setLoading(true);
    const result = filter === 'assigned'
      ? await getAssignedTasks(userProfile.uid)
      : await getCreatedTasks(userProfile.uid);
    
    if (result.success) {
      setTasks(result.data);
    }
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  };

  const renderTask = ({ item }) => (
    <Card onPress={() => navigation.navigate('TaskDetails', { taskId: item.id })}>
      <View style={styles.taskHeader}>
        <Text style={styles.taskTitle} numberOfLines={2}>{item.title}</Text>
        <View style={[
          styles.statusBadge,
          { backgroundColor: TASK_STATUS_COLORS[item.status] }
        ]}>
          <Text style={styles.statusText}>
            {item.status.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
      </View>

      <Text style={styles.taskDescription} numberOfLines={2}>
        {item.description}
      </Text>

      <View style={styles.taskInfo}>
        {item.deadline && (
          <View style={styles.infoItem}>
            <Text style={styles.icon}>⏰</Text>
            <Text style={styles.infoText}>Due: {formatDate(item.deadline)}</Text>
          </View>
        )}
        
        <View style={styles.infoItem}>
          <Text style={styles.icon}>
            {item.priority === 'urgent' ? '🔴' : 
             item.priority === 'high' ? '🟠' : 
             item.priority === 'medium' ? '🟡' : '🟢'}
          </Text>
          <Text style={styles.infoText}>
            {item.priority?.toUpperCase() || 'NORMAL'}
          </Text>
        </View>
      </View>

      {filter === 'assigned' && (
        <Text style={styles.assignedBy}>
          Assigned by: {item.assignedByName || 'Unknown'}
        </Text>
      )}

      {filter === 'created' && (
        <Text style={styles.assignedTo}>
          Assigned to: {item.assignedToName || 'Unknown'}
        </Text>
      )}
    </Card>
  );

  if (loading) {
    return <Loading message="Loading tasks..." />;
  }

  return (
    <View style={styles.container}>
      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'assigned' && styles.activeTab]}
          onPress={() => setFilter('assigned')}
        >
          <Text style={[styles.filterText, filter === 'assigned' && styles.activeText]}>
            Assigned to Me
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'created' && styles.activeTab]}
          onPress={() => setFilter('created')}
        >
          <Text style={[styles.filterText, filter === 'created' && styles.activeText]}>
            Created by Me
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        renderItem={renderTask}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>✅</Text>
            <Text style={styles.emptyText}>No tasks found</Text>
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
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 10,
    gap: 10,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  activeTab: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeText: {
    color: '#fff',
  },
  listContent: {
    padding: 15,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  taskDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  taskInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
    marginTop: 5,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 14,
    marginRight: 5,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
  },
  assignedBy: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 8,
  },
  assignedTo: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 8,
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
