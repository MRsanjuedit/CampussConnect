import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { getTask, updateTaskStatus, addTaskComment } from '../../services/taskService';
import { uploadMultipleFiles } from '../../utils/fileUtils';
import { useAuth } from '../../contexts/AuthContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import { TASK_STATUS, TASK_STATUS_COLORS } from '../../constants/taskStatus';
import { formatDateTime } from '../../utils/dateUtils';

export default function TaskDetailsScreen({ route, navigation }) {
  const { taskId } = route.params;
  const { userProfile } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTask();
  }, []);

  const loadTask = async () => {
    setLoading(true);
    const result = await getTask(taskId);
    if (result.success) {
      setTask(result.data);
    } else {
      Alert.alert('Error', 'Failed to load task details');
      navigation.goBack();
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (newStatus) => {
    Alert.alert(
      'Confirm',
      `Change status to ${newStatus.replace('_', ' ')}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            const result = await updateTaskStatus(taskId, newStatus);
            if (result.success) {
              await loadTask();
              Alert.alert('Success', 'Status updated');
            } else {
              Alert.alert('Error', result.error);
            }
          }
        }
      ]
    );
  };

  const handleApprove = () => {
    navigation.navigate('ApproveTask', { taskId, action: 'approve' });
  };

  const handleReject = () => {
    navigation.navigate('ApproveTask', { taskId, action: 'reject' });
  };

  if (loading) {
    return <Loading message="Loading task..." />;
  }

  if (!task) return null;

  const isAssignee = task.assignedTo === userProfile?.uid;
  const isAssigner = task.assignedBy === userProfile?.uid;
  const canSubmit = isAssignee && task.status !== TASK_STATUS.APPROVED;
  const canApprove = isAssigner && task.status === TASK_STATUS.SUBMITTED;

  return (
    <ScrollView style={styles.container}>
      {/* Task Header */}
      <Card>
        <View style={styles.header}>
          <Text style={styles.title}>{task.title}</Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: TASK_STATUS_COLORS[task.status] }
          ]}>
            <Text style={styles.statusText}>
              {task.status.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.description}>{task.description}</Text>

        <View style={styles.infoGrid}>
          {task.deadline && (
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Deadline:</Text>
              <Text style={styles.infoValue}>{formatDateTime(task.deadline)}</Text>
            </View>
          )}

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Priority:</Text>
            <Text style={[styles.infoValue, styles.priority]}>
              {task.priority?.toUpperCase() || 'NORMAL'}
            </Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Assigned By:</Text>
            <Text style={styles.infoValue}>{task.assignedByName}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Assigned To:</Text>
            <Text style={styles.infoValue}>{task.assignedToName}</Text>
          </View>

          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Created:</Text>
            <Text style={styles.infoValue}>
              {formatDateTime(task.createdAt?.seconds * 1000)}
            </Text>
          </View>
        </View>
      </Card>

      {/* Evidence */}
      {task.evidenceUrls && task.evidenceUrls.length > 0 && (
        <Card>
          <Text style={styles.sectionTitle}>📎 Evidence Submitted</Text>
          {task.evidenceUrls.map((url, index) => (
            <TouchableOpacity key={index} style={styles.evidenceItem}>
              <Text style={styles.evidenceIcon}>📄</Text>
              <Text style={styles.evidenceText}>Attachment {index + 1}</Text>
              <Text style={styles.evidenceAction}>View →</Text>
            </TouchableOpacity>
          ))}
        </Card>
      )}

      {/* Approval/Rejection Comment */}
      {task.approvalComment && (
        <Card style={styles.approvalCard}>
          <Text style={styles.approvalTitle}>✅ Approval Comment</Text>
          <Text style={styles.approvalText}>{task.approvalComment}</Text>
        </Card>
      )}

      {task.rejectionComment && (
        <Card style={styles.rejectionCard}>
          <Text style={styles.rejectionTitle}>❌ Rejection Reason</Text>
          <Text style={styles.rejectionText}>{task.rejectionComment}</Text>
        </Card>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        {isAssignee && task.status === TASK_STATUS.PENDING && (
          <Button
            title="Start Working"
            onPress={() => handleStatusUpdate(TASK_STATUS.IN_PROGRESS)}
            variant="primary"
            icon="🚀"
          />
        )}

        {canSubmit && task.status !== TASK_STATUS.SUBMITTED && (
          <Button
            title="Submit Task"
            onPress={() => navigation.navigate('SubmitTask', { taskId })}
            variant="success"
            icon="✅"
          />
        )}

        {canApprove && (
          <>
            <Button
              title="Approve Task"
              onPress={handleApprove}
              variant="success"
              icon="✅"
            />
            <Button
              title="Reject Task"
              onPress={handleReject}
              variant="danger"
              icon="❌"
            />
          </>
        )}

        <Button
          title="Add Comment"
          onPress={() => navigation.navigate('AddComment', { taskId })}
          variant="secondary"
          icon="💬"
        />
      </View>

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
  header: {
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
    marginBottom: 15,
  },
  infoGrid: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  priority: {
    color: '#FF5722',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  evidenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    marginBottom: 8,
  },
  evidenceIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  evidenceText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  evidenceAction: {
    fontSize: 14,
    color: '#007AFF',
  },
  approvalCard: {
    backgroundColor: '#E8F5E9',
  },
  approvalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 8,
  },
  approvalText: {
    fontSize: 14,
    color: '#2E7D32',
  },
  rejectionCard: {
    backgroundColor: '#FFEBEE',
  },
  rejectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F44336',
    marginBottom: 8,
  },
  rejectionText: {
    fontSize: 14,
    color: '#C62828',
  },
  actions: {
    marginTop: 15,
    gap: 10,
  },
  bottomPadding: {
    height: 30,
  },
});
