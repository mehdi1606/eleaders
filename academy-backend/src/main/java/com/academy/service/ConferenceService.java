package com.academy.service;

import com.academy.dto.request.CreateConferenceRequest;
import com.academy.dto.request.UpdateConferenceRequest;
import com.academy.dto.response.*;
import com.academy.entity.enums.ConferenceStatus;

import java.util.List;
import java.util.UUID;

public interface ConferenceService {

    // ── Read ──────────────────────────────────────────────────────────────────
    PageResponse<ConferenceResponse> getConferences(ConferenceStatus status, UUID courseId, String search, int page, int size);

    List<ConferenceResponse> getLiveConferences();

    List<ConferenceResponse> getUpcomingConferences();

    ConferenceDetailResponse getConferenceById(UUID id);

    // ── Write (instructor owns their own / admin any) ───────────────────────────
    ConferenceResponse createConference(CreateConferenceRequest request);

    ConferenceResponse updateConference(UUID id, UpdateConferenceRequest request);

    void deleteConference(UUID id);

    // ── Lifecycle (admin + owning instructor) ───────────────────────────────────
    ConferenceResponse startConference(UUID id);

    ConferenceResponse endConference(UUID id);

    // ── Participation (any user with view access) ───────────────────────────────
    ConferenceJoinResponse joinConference(UUID id);

    void leaveConference(UUID id);

    List<ConferenceParticipantResponse> getParticipants(UUID id);

    // ── Attendance (admin + owning instructor) ──────────────────────────────────
    List<ConferenceAttendanceResponse> getAttendance(UUID id);
}
