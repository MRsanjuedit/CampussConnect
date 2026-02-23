import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../../contexts/AuthContext';
import { createMeeting } from '../../services/meetingService';
import { scheduleMeetingReminder } from '../../services/notificationService';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

export default function CreateMeetingScreen({ navigation }) {
  const { userProfile } = useAuth();
  const [title, setTitle] = useState('');
  const [purpose, setPurpose] = useState('');
  const [location, setLocation] = useState('');
  const [dateTime, setDateTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [agenda, setAgenda] = useState('');
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleCreateMeeting = async () => {
    if (!title || !purpose || !dateTime) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    if (participants.length === 0) {
      Alert.alert('Error', 'Please add at least one participant');
      return;
    }

    setLoading(true);

    const meetingData = {
      title,
      purpose,
      location,
      dateTime: dateTime.toISOString(),
      agenda: agenda.split('\n').filter(item => item.trim()),
      participants,
      createdBy: userProfile.uid,
      createdByName: userProfile.name,
    };

    const result = await createMeeting(meetingData, userProfile);

    if (result.success) {
      // Schedule notifications
      await scheduleMeetingReminder(result.data);
      
      Alert.alert('Success', 'Meeting created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } else {
      Alert.alert('Error', result.error);
    }

    setLoading(false);
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDateTime(selectedDate);
    }
  };

  const onTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const newDateTime = new Date(dateTime);
      newDateTime.setHours(selectedTime.getHours());
      newDateTime.setMinutes(selectedTime.getMinutes());
      setDateTime(newDateTime);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card>
        <Text style={styles.label}>Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="Meeting title"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Purpose *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Meeting purpose"
          value={purpose}
          onChangeText={setPurpose}
          multiline
          numberOfLines={3}
        />

        <Text style={styles.label}>Location</Text>
        <TextInput
          style={styles.input}
          placeholder="Meeting location"
          value={location}
          onChangeText={setLocation}
        />

        <Text style={styles.label}>Date & Time *</Text>
        <View style={styles.dateTimeRow}>
          <Button
            title={dateTime.toLocaleDateString()}
            onPress={() => setShowDatePicker(true)}
            variant="secondary"
            fullWidth={false}
          />
          <Button
            title={dateTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            onPress={() => setShowTimePicker(true)}
            variant="secondary"
            fullWidth={false}
          />
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={dateTime}
            mode="date"
            display="default"
            onChange={onDateChange}
            minimumDate={new Date()}
          />
        )}

        {showTimePicker && (
          <DateTimePicker
            value={dateTime}
            mode="time"
            display="default"
            onChange={onTimeChange}
          />
        )}

        <Text style={styles.label}>Agenda (one per line)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="1. Opening remarks&#10;2. Discussion points&#10;3. Action items"
          value={agenda}
          onChangeText={setAgenda}
          multiline
          numberOfLines={5}
        />

        <Text style={styles.label}>Participants *</Text>
        <Button
          title="Add Participants"
          onPress={() => navigation.navigate('SelectParticipants', {
            onSelect: setParticipants
          })}
          variant="secondary"
          icon="➕"
        />
        
        {participants.length > 0 && (
          <View style={styles.participantsList}>
            <Text style={styles.participantsCount}>
              {participants.length} participant(s) selected
            </Text>
          </View>
        )}
      </Card>

      <View style={styles.actions}>
        <Button
          title="Create Meeting"
          onPress={handleCreateMeeting}
          disabled={loading}
          variant="primary"
        />
        <Button
          title="Cancel"
          onPress={() => navigation.goBack()}
          variant="secondary"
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  participantsList: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
  },
  participantsCount: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  actions: {
    marginTop: 20,
    gap: 10,
  },
  bottomPadding: {
    height: 30,
  },
});
