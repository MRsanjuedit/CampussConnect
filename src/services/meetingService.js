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
import { canScheduleMeetingFor } from '../constants/roles';

// Create a new meeting
export const createMeeting = async (meetingData, creatorProfile) => {
  try {
    // Validate permissions
    const canSchedule = meetingData.participants.every((participant) =>
      canScheduleMeetingFor(creatorProfile.role, participant.role)
    );

    if (!canSchedule) {
      return { success: false, error: 'Insufficient permissions to schedule meeting' };
    }

    const meetingRef = doc(collection(db, 'meetings'));
    const meeting = {
      id: meetingRef.id,
      ...meetingData,
      status: 'scheduled',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    await setDoc(meetingRef, meeting);
    return { success: true, data: meeting };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get meeting by ID
export const getMeeting = async (meetingId) => {
  try {
    const meetingDoc = await getDoc(doc(db, 'meetings', meetingId));
    if (meetingDoc.exists()) {
      return { success: true, data: meetingDoc.data() };
    }
    return { success: false, error: 'Meeting not found' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get user's meetings
export const getUserMeetings = async (userId) => {
  try {
    const q = query(
      collection(db, 'meetings'),
      where('participants', 'array-contains', { uid: userId }),
      orderBy('dateTime', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const meetings = querySnapshot.docs.map((doc) => doc.data());
    
    return { success: true, data: meetings };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Update meeting
export const updateMeeting = async (meetingId, updates) => {
  try {
    await updateDoc(doc(db, 'meetings', meetingId), {
      ...updates,
      updatedAt: Timestamp.now(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Delete meeting
export const deleteMeeting = async (meetingId) => {
  try {
    await deleteDoc(doc(db, 'meetings', meetingId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Add meeting notes
export const addMeetingNotes = async (meetingId, userId, notes, isOfficial = false) => {
  try {
    const notesRef = doc(collection(db, 'meetings', meetingId, 'notes'));
    await setDoc(notesRef, {
      userId,
      notes,
      isOfficial,
      createdAt: Timestamp.now(),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get meeting notes
export const getMeetingNotes = async (meetingId) => {
  try {
    const notesSnapshot = await getDocs(collection(db, 'meetings', meetingId, 'notes'));
    const notes = notesSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return { success: true, data: notes };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
