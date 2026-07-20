import api from './axios.config';
import { Prefecture } from './types';

export interface CreatePrefecturePayload {
  name: string;
  nameAr?: string;
  code: string;
  region?: string;
  orderIndex?: number;
}

export interface RequiredDocumentPayload {
  label: string;
  labelAr?: string;
  copies: number;
  requiresLegalization: boolean;
}

class PrefectureService {
  async getPrefectures(): Promise<Prefecture[]> {
    const response = await api.get<Prefecture[]>('/prefectures');
    return response.data;
  }

  async getAllPrefectures(): Promise<Prefecture[]> {
    const response = await api.get<Prefecture[]>('/prefectures/all');
    return response.data;
  }

  async getPrefecture(id: string): Promise<Prefecture> {
    const response = await api.get<Prefecture>(`/prefectures/${id}`);
    return response.data;
  }

  async createPrefecture(payload: CreatePrefecturePayload): Promise<Prefecture> {
    const response = await api.post<Prefecture>('/prefectures', payload);
    return response.data;
  }

  async updatePrefecture(id: string, payload: CreatePrefecturePayload): Promise<Prefecture> {
    const response = await api.put<Prefecture>(`/prefectures/${id}`, payload);
    return response.data;
  }

  async togglePrefecture(id: string): Promise<Prefecture> {
    const response = await api.patch<Prefecture>(`/prefectures/${id}/toggle`);
    return response.data;
  }

  async setDocuments(id: string, docs: RequiredDocumentPayload[]): Promise<Prefecture> {
    const response = await api.put<Prefecture>(`/prefectures/${id}/documents`, docs);
    return response.data;
  }

  async deletePrefecture(id: string): Promise<void> {
    await api.delete(`/prefectures/${id}`);
  }
}

export const prefectureService = new PrefectureService();
export default prefectureService;
