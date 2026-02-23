import React, { useState } from 'react';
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
import { submitTask } from '../../services/taskService';
import { uploadMultipleFiles } from '../../utils/fileUtils';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';

export default function SubmitTaskScreen({ route, navigation }) {
  const { taskId } = route.params;
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedFiles([...selectedFiles, ...result.assets.map(asset => ({
        uri: asset.uri,
        type: 'image',
        name: asset.fileName || `image_${Date.now()}.jpg`
      }))]);
    }
  };

  const pickDocuments = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      multiple: true,
    });

    if (!result.canceled) {
      setSelectedFiles([...selectedFiles, ...result.assets.map(asset => ({
        uri: asset.uri,
        type: 'document',
        name: asset.name
      }))]);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (selectedFiles.length === 0) {
      Alert.alert('No Evidence', 'Please upload at least one evidence file');
      return;
    }

    Alert.alert(
      'Confirm Submission',
      'Are you sure you want to submit this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          onPress: async () => {
            setUploading(true);

            // Upload files to Firebase Storage
            const uploadResult = await uploadMultipleFiles(
              selectedFiles.map(f => f.uri),
              `tasks/${taskId}`
            );

            if (uploadResult.success) {
              // Submit task with evidence URLs
              const submitResult = await submitTask(taskId, uploadResult.urls);
              
              if (submitResult.success) {
                Alert.alert('Success', 'Task submitted successfully', [
                  { text: 'OK', onPress: () => navigation.goBack() }
                ]);
              } else {
                Alert.alert('Error', submitResult.error);
              }
            } else {
              Alert.alert('Upload Failed', uploadResult.error);
            }

            setUploading(false);
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Card>
        <Text style={styles.title}>Upload Evidence</Text>
        <Text style={styles.subtitle}>
          Add photos, documents, or files to support your task completion
        </Text>

        <View style={styles.uploadButtons}>
          <Button
            title="Add Photos"
            onPress={pickImages}
            variant="secondary"
            icon="📷"
            fullWidth={false}
          />
          <Button
            title="Add Documents"
            onPress={pickDocuments}
            variant="secondary"
            icon="📄"
            fullWidth={false}
          />
        </View>
      </Card>

      {selectedFiles.length > 0 && (
        <Card>
          <Text style={styles.sectionTitle}>
            Selected Files ({selectedFiles.length})
          </Text>
          {selectedFiles.map((file, index) => (
            <View key={index} style={styles.fileItem}>
              <Text style={styles.fileIcon}>
                {file.type === 'image' ? '🖼️' : '📄'}
              </Text>
              <Text style={styles.fileName} numberOfLines={1}>
                {file.name}
              </Text>
              <TouchableOpacity onPress={() => removeFile(index)}>
                <Text style={styles.removeButton}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </Card>
      )}

      <View style={styles.actions}>
        <Button
          title={uploading ? 'Submitting...' : 'Submit Task'}
          onPress={handleSubmit}
          disabled={uploading || selectedFiles.length === 0}
          variant="success"
          icon="✅"
        />
        <Button
          title="Cancel"
          onPress={() => navigation.goBack()}
          variant="secondary"
          disabled={uploading}
        />
      </View>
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  uploadButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    marginBottom: 8,
  },
  fileIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  fileName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  removeButton: {
    fontSize: 20,
    color: '#F44336',
    padding: 5,
  },
  actions: {
    marginTop: 20,
    gap: 10,
  },
});
