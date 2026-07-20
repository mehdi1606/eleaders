import api from './axios.config';
import {
  Conference,
  ConferenceDetail,
  ConferenceStatus,
  CreateConferenceRequest,
  UpdateConferenceRequest,
  ConferenceQueryParams,
  PaginatedResponse,
} from './types';

// ============================================================================
//  ConferenceService — talks to the real backend at /api/v1/conferences.
//  (The axios instance's baseURL is /api/v1 and its response interceptor
//   unwraps the ApiResponse envelope, so `res.data` is the payload.)
// ============================================================================

class ConferenceService {
  // ── Read ────────────────────────────────────────────────────────────────

  /** List conferences (optionally filtered by status/course/instructor/search) */
  async getConferences(params: ConferenceQueryParams = {}): Promise<PaginatedResponse<Conference>> {
    const res = await api.get<PaginatedResponse<Conference>>('/conferences', { params });
    return res.data;
  }

  /** Conferences that are live right now */
  async getLiveConferences(): Promise<Conference[]> {
    const res = await api.get<Conference[]>('/conferences/live');
    return res.data;
  }

  /** Upcoming conferences, soonest first */
  async getUpcomingConferences(): Promise<Conference[]> {
    const res = await api.get<Conference[]>('/conferences/upcoming');
    return res.data;
  }

  /** Single conference with participants + chat history */
  async getConferenceById(id: string): Promise<ConferenceDetail> {
    const res = await api.get<ConferenceDetail>(`/conferences/${id}`);
    return res.data;
  }

  // ── Write (instructor / admin) ────────────────────────────────────────────

  /** Create a new conference */
  async createConference(payload: CreateConferenceRequest): Promise<Conference> {
    const res = await api.post<Conference>('/conferences', payload);
    return res.data;
  }

  /** Update an existing conference */
  async updateConference(id: string, payload: UpdateConferenceRequest): Promise<Conference> {
    const res = await api.put<Conference>(`/conferences/${id}`, payload);
    return res.data;
  }

  /** Delete a conference */
  async deleteConference(id: string): Promise<void> {
    await api.delete(`/conferences/${id}`);
  }

  // ── Participation & attendance ────────────────────────────────────────────

  /** Join a conference — records attendance and returns room connection info */
  async joinConference(id: string): Promise<{
    conferenceId: string; provider: string; roomId?: string; joinUrl?: string; token?: string; isHost?: boolean;
  }> {
    const res = await api.post(`/conferences/${id}/join`);
    return res.data;
  }

  /** Leave a conference — closes the attendance session */
  async leaveConference(id: string): Promise<void> {
    await api.post(`/conferences/${id}/leave`);
  }

  /** List a conference's participants */
  async getParticipants(id: string) {
    const res = await api.get(`/conferences/${id}/participants`);
    return res.data;
  }

  /** Attendance log (host + admin only) */
  async getAttendance(id: string) {
    const res = await api.get(`/conferences/${id}/attendance`);
    return res.data;
  }

  // ── Helper ────────────────────────────────────────────────────────────────

  /** Derive the live status from the schedule (used when polling client-side) */
  computeStatus(conf: Pick<Conference, 'startDateTime' | 'durationMinutes' | 'status'>): ConferenceStatus {
    if (conf.status === 'CANCELLED') return 'CANCELLED';
    const start = +new Date(conf.startDateTime);
    const end = start + conf.durationMinutes * 60_000;
    const t = Date.now();
    if (t < start) return 'UPCOMING';
    if (t >= start && t <= end) return 'LIVE';
    return 'FINISHED';
  }
}

export const conferenceService = new ConferenceService();
export default conferenceService;
