import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { getMeeting, getMeetingNotes } from '../../services/meetingService';
import { useAuth } from '../../contexts/AuthContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import { formatDateTime } from '../../utils/dateUtils';

export default function MeetingDetailsScreen({ route, navigation }) {
  const { meetingId } = route.params;
  const { userProfile } = useAuth();
  const [meeting, setMeeting] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMeetingData();
  }, []);

  const loadMeetingData = async () => {
    setLoading(true);
    
    // Load meeting
    const meetingResult = await getMeeting(meetingId);
    if (meetingResult.success) {
      setMeeting(meetingResult.data);
    } else {
      Alert.alert('Error', 'Failed to load meeting details');
      navigation.goBack();
    }

    // Load notes
    const notesResult = await getMeetingNotes(meetingId);
    if (notesResult.success) {
      setNotes(notesResult.data);
    }

    setLoading(false);
  };

  if (loading) {
    return <Loading message="Loading meeting details..." />;
  }

  if (!meeting) {
    return null;
  }

  const isOrganizer = meeting.createdBy === userProfile?.uid;

  return (
    <ScrollView style={styles.container}>
      {/* Meeting Header */}
      <Card>
        <Text style={styles.title}>{meeting.title}</Text>
        <Text style={styles.purpose}>{meeting.purpose}</Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.icon}>📅</Text>
          <Text style={styles.infoText}>{formatDateTime(meeting.dateTime)}</Text>
        </View>
        
        {meeting.location && (
          <View style={styles.infoRow}>
            <Text style={styles.icon}>📍</Text>
            <Text style={styles.infoText}>{meeting.location}</Text>
          </View>
        )}
        
        <View style={styles.infoRow}>
          <Text style={styles.icon}>👤</Text>
          <Text style={styles.infoText}>
            Organized by {meeting.createdByName || 'Unknown'}
          </Text>
        </View>
      </Card>

      {/* Agenda */}
      {meeting.agenda && meeting.agenda.length > 0 && (
        <Card>
          <Text style={styles.sectionTitle}>📋 Agenda</Text>
          {meeting.agenda.map((item, index) => (
            <View key={index} style={styles.agendaItem}>
              <Text style={styles.agendaBullet}>{index + 1}.</Text>
              <Text style={styles.agendaText}>{item}</Text>
            </View>
          ))}
        </Card>
      )}

      {/* Participants */}
      <Card>
        <Text style={styles.sectionTitle}>
          👥 Participants ({meeting.participants?.length || 0})
        </Text>
        {meeting.participants?.map((participant, index) => (
          <View key={index} style={styles.participant}>
            <Text style={styles.participantName}>{participant.name}</Text>
            <Text style={styles.participantRole}>
              {participant.role?.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
        ))}
      </Card>

      {/* Notes */}
      {notes.length > 0 && (
        <Card>
          <Text style={styles.sectionTitle}>📝 Notes</Text>
          {notes.map((note, index) => (
            <View key={index} style={styles.noteItem}>
              <View style={styles.noteHeader}>
                <Text style={styles.noteAuthor}>
                  {note.isOfficial ? '⭐ Official' : note.userName}
                </Text>
                <Text style={styles.noteDate}>
                  {new Date(note.createdAt?.seconds * 1000).toLocaleDateString()}
                </Text>
              </View>
              <Text style={styles.noteContent}>{note.notes}</Text>
            </View>
          ))}
        </Card>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          title="Add Personal Notes"
          onPress={() => navigation.navigate('MeetingNotes', { 
            meetingId, 
            isOfficial: false 
          })}
          variant="secondary"
        />
        
        {isOrganizer && (
          <Button
            title="Add Official Notes"
            onPress={() => navigation.navigate('MeetingNotes', { 
              meetingId, 
              isOfficial: true 
            })}
            variant="primary"
            icon="⭐"
          />
        )}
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  purpose: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  icon: {
    fontSize: 16,
    marginRight: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  agendaItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  agendaBullet: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginRight: 8,
  },
  agendaText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  participant: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  participantName: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  participantRole: {
    fontSize: 12,
    color: '#007AFF',
  },
  noteItem: {
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  noteAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  noteDate: {
    fontSize: 12,
    color: '#999',
  },
  noteContent: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  actions: {
    marginTop: 10,
    gap: 10,
  },
  bottomPadding: {
    height: 30,
  },
});
