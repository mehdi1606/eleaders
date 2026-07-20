import api from './axios.config';
import { Page, StudentSummary, StudentDetail, StudentDocument, StudentQuizAttemptSummary } from './types';

class CoordinatorService {
  async getStudents(params: { status?: string; search?: string; page?: number; size?: number }): Promise<Page<StudentSummary>> {
    const response = await api.get<Page<StudentSummary>>('/coordinator/students', { params });
    return response.data;
  }

  async getPending(page = 0, size = 50): Promise<Page<StudentSummary>> {
    const response = await api.get<Page<StudentSummary>>('/coordinator/students/pending', { params: { page, size } });
    return response.data;
  }

  async getStudent(id: string): Promise<StudentDetail> {
    const response = await api.get<StudentDetail>(`/coordinator/students/${id}`);
    return response.data;
  }

  async reviewDocument(documentId: string, approved: boolean, note?: string): Promise<StudentDocument> {
    const response = await api.post<StudentDocument>(`/coordinator/documents/${documentId}/review`, { approved, note });
    return response.data;
  }

  async activate(studentId: string): Promise<StudentSummary> {
    const response = await api.post<StudentSummary>(`/coordinator/students/${studentId}/activate`);
    return response.data;
  }

  async reject(studentId: string, reason?: string): Promise<StudentSummary> {
    const response = await api.post<StudentSummary>(`/coordinator/students/${studentId}/reject`, null, { params: { reason } });
    return response.data;
  }

  async getStudentAttempts(studentId: string): Promise<StudentQuizAttemptSummary[]> {
    const response = await api.get<StudentQuizAttemptSummary[]>(`/coordinator/students/${studentId}/quiz-attempts`);
    return response.data;
  }

  async grantAttempt(studentId: string, quizId: string): Promise<void> {
    await api.post(`/coordinator/students/${studentId}/quizzes/${quizId}/grant-attempt`);
  }
}

export const coordinatorService = new CoordinatorService();
export default coordinatorService;
