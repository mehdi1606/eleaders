import api from './axios.config';
import { StudentDocument } from './types';

class DocumentService {
  // Current student's uploaded documents
  async getMyDocuments(): Promise<StudentDocument[]> {
    const response = await api.get<StudentDocument[]>('/documents/me');
    return response.data;
  }

  // Upload (or replace) the file for a required document of the student's prefecture
  async upload(requiredDocumentId: string, file: File): Promise<StudentDocument> {
    const formData = new FormData();
    formData.append('requiredDocumentId', requiredDocumentId);
    formData.append('file', file);
    const response = await api.post<StudentDocument>('/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  async remove(id: string): Promise<void> {
    await api.delete(`/documents/${id}`);
  }
}

export const documentService = new DocumentService();
export default documentService;
