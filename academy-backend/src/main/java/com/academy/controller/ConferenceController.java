package com.academy.controller;

import com.academy.dto.request.CreateConferenceRequest;
import com.academy.dto.request.UpdateConferenceRequest;
import com.academy.dto.response.*;
import com.academy.entity.enums.ConferenceStatus;
import com.academy.service.ConferenceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Live Conferences API.
 *
 * Base path {@code /api/v1/conferences} (the frontend calls it via API_URL =
 * {@code /api/v1}). All endpoints require authentication (enforced globally by
 * SecurityConfig's {@code anyRequest().authenticated()}); role restrictions on
 * write/lifecycle/attendance are applied per-method via {@link PreAuthorize},
 * and ownership ("instructor manages only their own") is enforced in the service.
 */
@RestController
@RequestMapping("/api/v1/conferences")
@RequiredArgsConstructor
@Tag(name = "Conferences", description = "Live conferences — scheduling, rooms, participation & attendance")
public class ConferenceController {

    private final ConferenceService conferenceService;

    // ── Read ────────────────────────────────────────────────────────────────

    @GetMapping
    @Operation(summary = "List conferences (role-scoped, paginated, filterable)")
    public ResponseEntity<ApiResponse<PageResponse<ConferenceResponse>>> getConferences(
            @RequestParam(required = false) ConferenceStatus status,
            @RequestParam(required = false) UUID courseId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageResponse<ConferenceResponse> response = conferenceService.getConferences(status, courseId, search, page, size);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/live")
    @Operation(summary = "List conferences that are live now")
    public ResponseEntity<ApiResponse<List<ConferenceResponse>>> getLive() {
        return ResponseEntity.ok(ApiResponse.success(conferenceService.getLiveConferences()));
    }

    @GetMapping("/upcoming")
    @Operation(summary = "List upcoming conferences (soonest first)")
    public ResponseEntity<ApiResponse<List<ConferenceResponse>>> getUpcoming() {
        return ResponseEntity.ok(ApiResponse.success(conferenceService.getUpcomingConferences()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a conference with participants and chat history")
    public ResponseEntity<ApiResponse<ConferenceDetailResponse>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(conferenceService.getConferenceById(id)));
    }

    // ── Write (instructor: own only — admin: any) ─────────────────────────────

    @PostMapping
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN', 'CHEF_DE_MATIERE')")
    @Operation(summary = "Create a conference")
    public ResponseEntity<ApiResponse<ConferenceResponse>> create(@Valid @RequestBody CreateConferenceRequest request) {
        ConferenceResponse response = conferenceService.createConference(request);
        return ResponseEntity.ok(ApiResponse.success("Conference created", response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN', 'CHEF_DE_MATIERE')")
    @Operation(summary = "Update a conference")
    public ResponseEntity<ApiResponse<ConferenceResponse>> update(
            @PathVariable UUID id, @Valid @RequestBody UpdateConferenceRequest request) {
        ConferenceResponse response = conferenceService.updateConference(id, request);
        return ResponseEntity.ok(ApiResponse.success("Conference updated", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN', 'CHEF_DE_MATIERE')")
    @Operation(summary = "Delete a conference")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        conferenceService.deleteConference(id);
        return ResponseEntity.ok(ApiResponse.success("Conference deleted"));
    }

    // ── Lifecycle (admin + owning instructor) ─────────────────────────────────

    @PostMapping("/{id}/start")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN', 'CHEF_DE_MATIERE')")
    @Operation(summary = "Start a conference (mark it live)")
    public ResponseEntity<ApiResponse<ConferenceResponse>> start(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success("Conference started", conferenceService.startConference(id)));
    }

    @PostMapping("/{id}/end")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN', 'CHEF_DE_MATIERE')")
    @Operation(summary = "End a conference")
    public ResponseEntity<ApiResponse<ConferenceResponse>> end(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success("Conference ended", conferenceService.endConference(id)));
    }

    // ── Participation & attendance ────────────────────────────────────────────

    @PostMapping("/{id}/join")
    @Operation(summary = "Join a conference (records attendance, returns room connection)")
    public ResponseEntity<ApiResponse<ConferenceJoinResponse>> join(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success("Joined conference", conferenceService.joinConference(id)));
    }

    @PostMapping("/{id}/leave")
    @Operation(summary = "Leave a conference (closes the attendance session)")
    public ResponseEntity<ApiResponse<Void>> leave(@PathVariable UUID id) {
        conferenceService.leaveConference(id);
        return ResponseEntity.ok(ApiResponse.success("Left conference"));
    }

    @GetMapping("/{id}/participants")
    @Operation(summary = "List a conference's participants")
    public ResponseEntity<ApiResponse<List<ConferenceParticipantResponse>>> participants(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(conferenceService.getParticipants(id)));
    }

    @GetMapping("/{id}/attendance")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN', 'CHEF_DE_MATIERE')")
    @Operation(summary = "Attendance log (join/leave/duration) — host + admin only")
    public ResponseEntity<ApiResponse<List<ConferenceAttendanceResponse>>> attendance(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(conferenceService.getAttendance(id)));
    }
}
