// Task status constants
export const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  SUBMITTED: 'submitted',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

// Task priority levels
export const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

// Task status colors
export const TASK_STATUS_COLORS = {
  [TASK_STATUS.PENDING]: '#FFA500',
  [TASK_STATUS.IN_PROGRESS]: '#007AFF',
  [TASK_STATUS.SUBMITTED]: '#9C27B0',
  [TASK_STATUS.APPROVED]: '#4CAF50',
  [TASK_STATUS.REJECTED]: '#F44336',
};

// Task priority colors
export const TASK_PRIORITY_COLORS = {
  [TASK_PRIORITY.LOW]: '#4CAF50',
  [TASK_PRIORITY.MEDIUM]: '#FFA500',
  [TASK_PRIORITY.HIGH]: '#FF5722',
  [TASK_PRIORITY.URGENT]: '#F44336',
};
