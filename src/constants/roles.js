// User roles hierarchy
export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  CHAIRMAN: 'chairman',
  VICE_CHAIRMAN: 'vice_chairman',
  DIRECTOR: 'director',
  PRINCIPAL: 'principal',
  HOD: 'hod',
  FACULTY: 'faculty',
  NON_TEACHING_STAFF: 'non_teaching_staff',
  STUDENT: 'student',
};

// Role hierarchy (higher number = higher authority)
export const ROLE_HIERARCHY = {
  [ROLES.SUPER_ADMIN]: 9,
  [ROLES.CHAIRMAN]: 8,
  [ROLES.VICE_CHAIRMAN]: 7,
  [ROLES.DIRECTOR]: 6,
  [ROLES.PRINCIPAL]: 5,
  [ROLES.HOD]: 4,
  [ROLES.FACULTY]: 3,
  [ROLES.NON_TEACHING_STAFF]: 2,
  [ROLES.STUDENT]: 1,
};

// Meeting scheduling permissions
export const MEETING_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: [
    ROLES.CHAIRMAN, ROLES.VICE_CHAIRMAN, ROLES.DIRECTOR, 
    ROLES.PRINCIPAL, ROLES.HOD, ROLES.FACULTY, ROLES.NON_TEACHING_STAFF, ROLES.STUDENT
  ],
  [ROLES.CHAIRMAN]: [
    ROLES.VICE_CHAIRMAN, ROLES.DIRECTOR, ROLES.PRINCIPAL, 
    ROLES.HOD, ROLES.FACULTY, ROLES.NON_TEACHING_STAFF, ROLES.STUDENT
  ],
  [ROLES.VICE_CHAIRMAN]: [
    ROLES.DIRECTOR, ROLES.PRINCIPAL, ROLES.HOD, 
    ROLES.FACULTY, ROLES.NON_TEACHING_STAFF, ROLES.STUDENT
  ],
  [ROLES.DIRECTOR]: [
    ROLES.PRINCIPAL, ROLES.HOD, ROLES.FACULTY, 
    ROLES.NON_TEACHING_STAFF, ROLES.STUDENT
  ],
  [ROLES.PRINCIPAL]: [
    ROLES.HOD, ROLES.FACULTY, ROLES.NON_TEACHING_STAFF, ROLES.STUDENT
  ],
  [ROLES.HOD]: [ROLES.FACULTY, ROLES.NON_TEACHING_STAFF, ROLES.STUDENT],
  [ROLES.FACULTY]: [ROLES.STUDENT],
  [ROLES.NON_TEACHING_STAFF]: [],
  [ROLES.STUDENT]: [],
};

// Task assignment permissions (can assign tasks to)
export const TASK_PERMISSIONS = MEETING_PERMISSIONS;

// Check if user can schedule meeting for target role
export const canScheduleMeetingFor = (userRole, targetRole) => {
  const permissions = MEETING_PERMISSIONS[userRole] || [];
  return permissions.includes(targetRole);
};

// Check if user has higher authority
export const hasHigherAuthority = (userRole, targetRole) => {
  return ROLE_HIERARCHY[userRole] > ROLE_HIERARCHY[targetRole];
};
