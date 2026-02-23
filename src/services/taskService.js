import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  updateDoc,
  deleteDoc,
  addDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { TASK_STATUS } from '../constants/taskStatus';
import { hasHigherAuthority } from '../constants/roles';

// Create a new task
export const createTask = async (taskData) => {
  try {
    const taskRef = doc(collection(db, 'tasks'));
    const task = {
      id: taskRef.id,
      ...taskData,
      status: TASK_STATUS.PENDING,
      evidenceUrls: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    await setDoc(taskRef, task);
    return { success: true, data: task };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get task by ID
export const getTask = async (taskId) => {
  try {
    const taskDoc = await getDoc(doc(db, 'tasks', taskId));
    if (taskDoc.exists()) {
      return { success: true, data: taskDoc.data() };
    }
    return { success: false, error: 'Task not found' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get tasks assigned to user
export const getAssignedTasks = async (userId) => {
  try {
    const q = query(
      collection(db, 'tasks'),
      where('assignedTo', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const tasks = querySnapshot.docs.map((doc) => doc.data());

    return { success: true, data: tasks };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get tasks created by user
export const getCreatedTasks = async (userId) => {
  try {
    const q = query(
      collection(db, 'tasks'),
      where('assignedBy', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const tasks = querySnapshot.docs.map((doc) => doc.data());

    return { success: true, data: tasks };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get tasks pending approval
export const getPendingApprovalTasks = async (userId) => {
  try {
    const q = query(
      collection(db, 'tasks'),
      where('assignedBy', '==', userId),
      where('status', '==', TASK_STATUS.SUBMITTED),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const tasks = querySnapshot.docs.map((doc) => doc.data());

    return { success: true, data: tasks };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Update task status
export const updateTaskStatus = async (taskId, status, comment = '') => {
  try {
    const updates = {
      status,
      updatedAt: Timestamp.now(),
    };

    if (comment) {
      updates.statusComment = comment;
    }

    await updateDoc(doc(db, 'tasks', taskId), updates);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Submit task with evidence
export const submitTask = async (taskId, evidenceUrls) => {
  try {
    await updateDoc(doc(db, 'tasks', taskId), {
      status: TASK_STATUS.SUBMITTED,
      evidenceUrls,
      submittedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Approve task
export const approveTask = async (taskId, comment = '') => {
  try {
    await updateDoc(doc(db, 'tasks', taskId), {
      status: TASK_STATUS.APPROVED,
      approvalComment: comment,
      approvedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Reject task
export const rejectTask = async (taskId, comment) => {
  try {
    await updateDoc(doc(db, 'tasks', taskId), {
      status: TASK_STATUS.REJECTED,
      rejectionComment: comment,
      rejectedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Add comment to task
export const addTaskComment = async (taskId, userId, userName, comment) => {
  try {
    const commentRef = doc(collection(db, 'tasks', taskId, 'comments'));
    await setDoc(commentRef, {
      userId,
      userName,
      comment,
      createdAt: Timestamp.now(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get task comments
export const getTaskComments = async (taskId) => {
  try {
    const q = query(
      collection(db, 'tasks', taskId, 'comments'),
      orderBy('createdAt', 'asc')
    );
    
    const querySnapshot = await getDocs(q);
    const comments = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    
    return { success: true, data: comments };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
