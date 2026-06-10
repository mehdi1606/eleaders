import api from './axios.config';
import { Prefecture } from './types';

class PrefectureService {
  // Public — list of active prefectures (registration dropdown)
  async getPrefectures(): Promise<Prefecture[]> {
    const response = await api.get<Prefecture[]>('/prefectures');
    return response.data;
  }

  // Public — a single prefecture with its required-document checklist
  async getPrefecture(id: string): Promise<Prefecture> {
    const response = await api.get<Prefecture>(`/prefectures/${id}`);
    return response.data;
  }
}

export const prefectureService = new PrefectureService();
export default prefectureService;
