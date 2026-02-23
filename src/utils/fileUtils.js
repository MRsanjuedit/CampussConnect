import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../config/firebase';

// Upload file to Firebase Storage
export const uploadFile = async (uri, path) => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob);
    
    const downloadURL = await getDownloadURL(storageRef);
    return { success: true, url: downloadURL };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Delete file from Firebase Storage
export const deleteFile = async (path) => {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Upload multiple files
export const uploadMultipleFiles = async (uris, basePath) => {
  try {
    const uploadPromises = uris.map((uri, index) => {
      const fileName = `file_${Date.now()}_${index}`;
      const path = `${basePath}/${fileName}`;
      return uploadFile(uri, path);
    });
    
    const results = await Promise.all(uploadPromises);
    const urls = results
      .filter((result) => result.success)
      .map((result) => result.url);
    
    return { success: true, urls };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Get file extension from URI
export const getFileExtension = (uri) => {
  return uri.split('.').pop().toLowerCase();
};

// Check if file is image
export const isImage = (uri) => {
  const extension = getFileExtension(uri);
  return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension);
};

// Check if file is document
export const isDocument = (uri) => {
  const extension = getFileExtension(uri);
  return ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(extension);
};
