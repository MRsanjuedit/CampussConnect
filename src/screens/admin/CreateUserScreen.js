import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { signUp } from '../../services/authService';
import { ROLES } from '../../constants/roles';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

export default function CreateUserScreen({ navigation }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: ROLES.FACULTY,
    phone: '',
    collegeId: '',
    departmentId: '',
  });
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!formData.name || !formData.email || !formData.password) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    setLoading(true);

    const result = await signUp(formData.email, formData.password, {
      name: formData.name,
      role: formData.role,
      phone: formData.phone,
      collegeId: formData.collegeId,
      departmentId: formData.departmentId,
    });

    setLoading(false);

    if (result.success) {
      Alert.alert('Success', `User ${formData.name} created successfully`, [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } else {
      Alert.alert('Error', result.error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card>
        <Text style={styles.title}>Register New User</Text>

        <Text style={styles.label}>Full Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter full name"
          value={formData.name}
          onChangeText={(value) => setFormData({ ...formData, name: value })}
        />

        <Text style={styles.label}>Email *</Text>
        <TextInput
          style={styles.input}
          placeholder="user@college.edu"
          value={formData.email}
          onChangeText={(value) => setFormData({ ...formData, email: value })}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Password *</Text>
        <TextInput
          style={styles.input}
          placeholder="Min 6 characters"
          value={formData.password}
          onChangeText={(value) => setFormData({ ...formData, password: value })}
          secureTextEntry
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          placeholder="1234567890"
          value={formData.phone}
          onChangeText={(value) => setFormData({ ...formData, phone: value })}
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Role *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={formData.role}
            onValueChange={(value) => setFormData({ ...formData, role: value })}
            style={styles.picker}
          >
            <Picker.Item label="Chairman" value={ROLES.CHAIRMAN} />
            <Picker.Item label="Vice Chairman" value={ROLES.VICE_CHAIRMAN} />
            <Picker.Item label="Director" value={ROLES.DIRECTOR} />
            <Picker.Item label="Principal" value={ROLES.PRINCIPAL} />
            <Picker.Item label="HOD" value={ROLES.HOD} />
            <Picker.Item label="Faculty" value={ROLES.FACULTY} />
            <Picker.Item label="Non-Teaching Staff" value={ROLES.NON_TEACHING_STAFF} />
            <Picker.Item label="Student" value={ROLES.STUDENT} />
          </Picker>
        </View>

        <Text style={styles.label}>College ID</Text>
        <TextInput
          style={styles.input}
          placeholder="college_001"
          value={formData.collegeId}
          onChangeText={(value) => setFormData({ ...formData, collegeId: value })}
        />

        <Text style={styles.label}>Department ID</Text>
        <TextInput
          style={styles.input}
          placeholder="dept_001"
          value={formData.departmentId}
          onChangeText={(value) => setFormData({ ...formData, departmentId: value })}
        />
      </Card>

      <View style={styles.actions}>
        <Button
          title={loading ? 'Creating...' : 'Create User'}
          onPress={handleCreate}
          disabled={loading}
          variant="success"
          icon="✅"
        />
        <Button
          title="Cancel"
          onPress={() => navigation.goBack()}
          variant="secondary"
          disabled={loading}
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
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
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
  pickerContainer: {
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  actions: {
    marginTop: 20,
    gap: 10,
  },
  bottomPadding: {
    height: 30,
  },
});
