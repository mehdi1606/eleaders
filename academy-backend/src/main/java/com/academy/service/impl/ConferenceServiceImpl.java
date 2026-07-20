package com.academy.service.impl;

import com.academy.dto.request.CreateConferenceRequest;
import com.academy.dto.request.UpdateConferenceRequest;
import com.academy.dto.response.*;
import com.academy.entity.*;
import com.academy.entity.enums.ConferenceStatus;
import com.academy.entity.enums.ConferenceVisibility;
import com.academy.entity.enums.MeetingProviderType;
import com.academy.entity.enums.NotificationType;
import com.academy.entity.enums.UserRole;
import com.academy.exception.BadRequestException;
import com.academy.exception.ForbiddenException;
import com.academy.exception.ResourceNotFoundException;
import com.academy.integration.meeting.MeetingConnection;
import com.academy.integration.meeting.MeetingProviderResolver;
import com.academy.repository.*;
import com.academy.security.UserPrincipal;
import com.academy.service.ConferenceService;
import com.academy.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ConferenceServiceImpl implements ConferenceService {

    private final ConferenceRepository conferenceRepository;
    private final ConferenceParticipantRepository participantRepository;
    private final ConferenceMessageRepository messageRepository;
    private final ConferenceAttendanceRepository attendanceRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final MeetingProviderResolver meetingProviderResolver;

    // ══════════════════════════════════════════════════════════════════════════
    //  READ
    // ══════════════════════════════════════════════════════════════════════════

    @Override
    public PageResponse<ConferenceResponse> getConferences(ConferenceStatus status, UUID courseId, String search, int page, int size) {
        User me = getCurrentUserOrNull();                // reads are public — viewer may be anonymous
        Pageable pageable = PageRequest.of(page, size);
        String q = (search != null && !search.isBlank()) ? search.trim() : ""; // "" matches all (never null)

        UUID instructorScope = null;
        boolean includePrivate;
        if (me != null && isAdmin(me)) {
            includePrivate = true;                       // admin sees everything
        } else if (me != null && isInstructorRole(me)) {
            instructorScope = me.getId();                // instructors manage only their own
            includePrivate = true;
        } else {
            includePrivate = false;                      // students / anonymous: no PRIVATE conferences
        }

        Page<Conference> result = conferenceRepository.search(
                instructorScope, courseId, status, includePrivate, ConferenceVisibility.PRIVATE, q, pageable);
        return PageResponse.from(result, this::toResponse);
    }

    @Override
    public List<ConferenceResponse> getLiveConferences() {
        return viewableByStatus(ConferenceStatus.LIVE);
    }

    @Override
    public List<ConferenceResponse> getUpcomingConferences() {
        return viewableByStatus(ConferenceStatus.UPCOMING);
    }

    @Override
    public ConferenceDetailResponse getConferenceById(UUID id) {
        User me = getCurrentUserOrNull();                // public read
        Conference conference = findById(id);
        if (!canView(conference, me)) {
            throw new ForbiddenException("You don't have access to this conference");
        }
        List<ConferenceParticipant> participants =
                participantRepository.findByConferenceOrderByIsHostDescCreatedAtAsc(conference);
        List<ConferenceMessage> messages =
                messageRepository.findByConferenceOrderByCreatedAtAsc(conference);

        ConferenceDetailResponse response = ConferenceDetailResponse.fromEntity(conference, participants, messages);
        response.setMeetingUrl(meetingProviderResolver.roomUrl(conference));
        return response;
    }

    // ══════════════════════════════════════════════════════════════════════════
    //  WRITE
    // ══════════════════════════════════════════════════════════════════════════

    @Override
    @Transactional
    public ConferenceResponse createConference(CreateConferenceRequest req) {
        User me = getCurrentUser();

        // ── Resolve & validate the host instructor ──────────────────────────────
        User instructor;
        if (isInstructorRole(me)) {
            // Instructors can only create conferences for themselves.
            instructor = me;
        } else {
            // Admin may assign any valid instructor.
            instructor = userRepository.findById(req.getInstructorId())
                    .orElseThrow(() -> new BadRequestException("Invalid instructor"));
            if (!isInstructorRole(instructor) && instructor.getRole() != UserRole.ADMIN) {
                throw new BadRequestException("Invalid instructor — the selected user cannot host conferences");
            }
        }

        // ── Resolve & validate the (optional) course ────────────────────────────
        Course course = resolveCourse(req.getCourseId());

        // ── Validate schedule ───────────────────────────────────────────────────
        LocalDateTime scheduledStart = LocalDateTime.of(req.getStartDate(), req.getStartTime());
        ConferenceStatus status = req.getStatus() != null ? req.getStatus() : ConferenceStatus.UPCOMING;
        if (status == ConferenceStatus.UPCOMING && scheduledStart.isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Start date and time must be in the future");
        }
        assertNoScheduleConflict(instructor.getId(), scheduledStart, req.getDurationMinutes(), null);

        // ── Persist ─────────────────────────────────────────────────────────────
        MeetingProviderType provider = meetingProviderResolver.defaultType();
        Conference conference = Conference.builder()
                .course(course)
                .instructor(instructor)
                .title(req.getTitle())
                .description(req.getDescription())
                .thumbnail(req.getThumbnailUrl())
                .scheduledStart(scheduledStart)
                .durationMinutes(req.getDurationMinutes())
                .status(status)
                .visibility(req.getVisibility())
                .meetingProvider(provider)
                .participantsCount(0)
                .build();
        Conference persisted = conferenceRepository.save(conference);

        // Provision the meeting room now that we have an id.
        String roomId = meetingProviderResolver.forConference(persisted)
                .map(p -> p.createRoom(persisted)).orElse(null);
        persisted.setMeetingRoomId(roomId);
        conference = conferenceRepository.save(persisted);

        // ── Notify ──────────────────────────────────────────────────────────────
        notifyInstructor(instructor, "Conférence créée",
                "Votre conférence « " + conference.getTitle() + " » a été planifiée.", conference);
        if (course != null && status == ConferenceStatus.UPCOMING) {
            broadcastToCourse(course.getId(), "Nouvelle conférence",
                    "Une conférence « " + conference.getTitle() + " » a été programmée.");
        }

        log.info("Conference {} created by user {}", conference.getId(), me.getId());
        return toResponse(conference);
    }

    @Override
    @Transactional
    public ConferenceResponse updateConference(UUID id, UpdateConferenceRequest req) {
        User me = getCurrentUser();
        Conference conference = findById(id);
        assertOwnerOrAdmin(conference, me);

        ConferenceStatus previousStatus = conference.getStatus();

        if (req.getTitle() != null)        conference.setTitle(req.getTitle());
        if (req.getDescription() != null)  conference.setDescription(req.getDescription());
        if (req.getThumbnailUrl() != null) conference.setThumbnail(req.getThumbnailUrl());
        if (req.getVisibility() != null)   conference.setVisibility(req.getVisibility());
        if (req.getDurationMinutes() != null) conference.setDurationMinutes(req.getDurationMinutes());
        if (req.getCourseId() != null)     conference.setCourse(resolveCourse(req.getCourseId()));

        // Reschedule if a new date and/or time is supplied.
        if (req.getStartDate() != null || req.getStartTime() != null) {
            LocalDateTime current = conference.getScheduledStart();
            LocalDateTime newStart = LocalDateTime.of(
                    req.getStartDate() != null ? req.getStartDate() : current.toLocalDate(),
                    req.getStartTime() != null ? req.getStartTime() : current.toLocalTime());
            assertNoScheduleConflict(conference.getInstructor().getId(), newStart, conference.getDurationMinutes(), conference.getId());
            conference.setScheduledStart(newStart);
        }

        // Status transitions (start / end / cancel) with their side-effects.
        if (req.getStatus() != null && req.getStatus() != previousStatus) {
            applyStatusTransition(conference, req.getStatus());
        }

        conference = conferenceRepository.save(conference);

        // Generic "updated" notice only when the status didn't change (transitions notify on their own).
        if (req.getStatus() == null || req.getStatus() == previousStatus) {
            notifyInstructor(conference.getInstructor(), "Conférence mise à jour",
                    "Votre conférence « " + conference.getTitle() + " » a été modifiée.", conference);
        }

        log.info("Conference {} updated by user {}", id, me.getId());
        return toResponse(conference);
    }

    @Override
    @Transactional
    public void deleteConference(UUID id) {
        User me = getCurrentUser();
        Conference conference = findById(id);
        assertOwnerOrAdmin(conference, me);

        // Tear down the remote room (no-op for ephemeral providers).
        meetingProviderResolver.endRoom(conference);

        // Remove children first (no DB cascade defined).
        attendanceRepository.deleteAll(attendanceRepository.findByConferenceOrderByJoinTimeAsc(conference));
        messageRepository.deleteAll(messageRepository.findByConferenceOrderByCreatedAtAsc(conference));
        participantRepository.deleteAll(participantRepository.findByConferenceOrderByIsHostDescCreatedAtAsc(conference));

        UUID courseId = conference.getCourse() != null ? conference.getCourse().getId() : null;
        String title = conference.getTitle();

        conferenceRepository.delete(conference);

        if (courseId != null) {
            broadcastToCourse(courseId, "Conférence annulée",
                    "La conférence « " + title + " » a été annulée.");
        }
        log.info("Conference {} deleted by user {}", id, me.getId());
    }

    // ══════════════════════════════════════════════════════════════════════════
    //  LIFECYCLE
    // ══════════════════════════════════════════════════════════════════════════

    @Override
    @Transactional
    public ConferenceResponse startConference(UUID id) {
        User me = getCurrentUser();
        Conference conference = findById(id);
        assertOwnerOrAdmin(conference, me);
        applyStatusTransition(conference, ConferenceStatus.LIVE);
        conference = conferenceRepository.save(conference);
        return toResponse(conference);
    }

    @Override
    @Transactional
    public ConferenceResponse endConference(UUID id) {
        User me = getCurrentUser();
        Conference conference = findById(id);
        assertOwnerOrAdmin(conference, me);
        applyStatusTransition(conference, ConferenceStatus.FINISHED);
        conference = conferenceRepository.save(conference);
        return toResponse(conference);
    }

    // ══════════════════════════════════════════════════════════════════════════
    //  PARTICIPATION & ATTENDANCE
    // ══════════════════════════════════════════════════════════════════════════

    @Override
    @Transactional
    public ConferenceJoinResponse joinConference(UUID id) {
        User me = getCurrentUser();
        Conference conference = findById(id);
        if (!canView(conference, me)) {
            throw new ForbiddenException("You don't have access to this conference");
        }
        if (conference.getStatus() == ConferenceStatus.FINISHED || conference.getStatus() == ConferenceStatus.CANCELLED) {
            throw new BadRequestException("This conference is no longer joinable");
        }

        boolean isHost = isOwner(conference, me);
        LocalDateTime now = LocalDateTime.now();

        // Participant membership (one per user) — created on first join.
        ConferenceParticipant participant = participantRepository.findByConferenceAndUser(conference, me)
                .orElse(null);
        if (participant == null) {
            participant = ConferenceParticipant.builder()
                    .conference(conference).user(me)
                    .isHost(isHost).active(true).firstJoinedAt(now)
                    .totalDurationSeconds(0L)
                    .build();
            conference.setParticipantsCount(conference.getParticipantsCount() + 1);
            conferenceRepository.save(conference);
        } else {
            participant.setActive(true);
            if (participant.getFirstJoinedAt() == null) participant.setFirstJoinedAt(now);
        }
        participantRepository.save(participant);

        // Attendance: open a new session.
        attendanceRepository.save(ConferenceAttendance.builder()
                .conference(conference).user(me).joinTime(now).build());

        MeetingConnection conn = meetingProviderResolver.joinInfo(conference, me, isHost);
        return ConferenceJoinResponse.builder()
                .conferenceId(conference.getId())
                .provider(conn.getProvider())
                .roomId(conn.getRoomId())
                .joinUrl(conn.getJoinUrl())
                .token(conn.getToken())
                .isHost(isHost)
                .build();
    }

    @Override
    @Transactional
    public void leaveConference(UUID id) {
        User me = getCurrentUser();
        Conference conference = findById(id);
        LocalDateTime now = LocalDateTime.now();

        // Close the open attendance session, if any, and accumulate duration.
        Optional<ConferenceAttendance> open =
                attendanceRepository.findFirstByConferenceAndUserAndLeaveTimeIsNullOrderByJoinTimeDesc(conference, me);
        long sessionSeconds = 0;
        if (open.isPresent()) {
            ConferenceAttendance att = open.get();
            att.setLeaveTime(now);
            sessionSeconds = Math.max(0, Duration.between(att.getJoinTime(), now).getSeconds());
            att.setDurationSeconds(sessionSeconds);
            attendanceRepository.save(att);
        }

        participantRepository.findByConferenceAndUser(conference, me).ifPresent(p -> {
            p.setActive(false);
            p.setLastLeftAt(now);
            p.setTotalDurationSeconds((p.getTotalDurationSeconds() == null ? 0 : p.getTotalDurationSeconds()) + open.map(a -> a.getDurationSeconds() == null ? 0 : a.getDurationSeconds()).orElse(0L));
            participantRepository.save(p);
        });

        log.debug("User {} left conference {} (+{}s)", me.getId(), id, sessionSeconds);
    }

    @Override
    public List<ConferenceParticipantResponse> getParticipants(UUID id) {
        User me = getCurrentUser();
        Conference conference = findById(id);
        if (!canView(conference, me)) {
            throw new ForbiddenException("You don't have access to this conference");
        }
        return participantRepository.findByConferenceOrderByIsHostDescCreatedAtAsc(conference)
                .stream().map(ConferenceParticipantResponse::fromEntity).toList();
    }

    @Override
    public List<ConferenceAttendanceResponse> getAttendance(UUID id) {
        User me = getCurrentUser();
        Conference conference = findById(id);
        // Attendance records are management data — host instructor + admin only.
        assertOwnerOrAdmin(conference, me);
        return attendanceRepository.findByConferenceOrderByJoinTimeAsc(conference)
                .stream().map(ConferenceAttendanceResponse::fromEntity).toList();
    }

    // ══════════════════════════════════════════════════════════════════════════
    //  HELPERS
    // ══════════════════════════════════════════════════════════════════════════

    private List<ConferenceResponse> viewableByStatus(ConferenceStatus status) {
        User me = getCurrentUserOrNull();                // public read
        return conferenceRepository.findByStatusOrderByScheduledStartAsc(status).stream()
                .filter(c -> canView(c, me))
                .map(this::toResponse)
                .toList();
    }

    /** Applies a status change and its side-effects (started/ended timestamps, notifications). */
    private void applyStatusTransition(Conference conference, ConferenceStatus newStatus) {
        LocalDateTime now = LocalDateTime.now();
        conference.setStatus(newStatus);
        switch (newStatus) {
            case LIVE -> {
                if (conference.getStartedAt() == null) conference.setStartedAt(now);
                if (conference.getCourse() != null) {
                    broadcastToCourse(conference.getCourse().getId(), "Conférence en direct",
                            "La conférence « " + conference.getTitle() + " » est maintenant en direct.");
                }
            }
            case FINISHED -> {
                conference.setEndedAt(now);
                closeOpenAttendance(conference, now);
                meetingProviderResolver.endRoom(conference);
                notifyInstructor(conference.getInstructor(), "Conférence terminée",
                        "La conférence « " + conference.getTitle() + " » est terminée.", conference);
            }
            case CANCELLED -> {
                if (conference.getCourse() != null) {
                    broadcastToCourse(conference.getCourse().getId(), "Conférence annulée",
                            "La conférence « " + conference.getTitle() + " » a été annulée.");
                }
            }
            default -> { /* UPCOMING — no side-effect */ }
        }
    }

    /** Close every still-open attendance session for a conference (e.g. when it ends). */
    private void closeOpenAttendance(Conference conference, LocalDateTime now) {
        List<ConferenceAttendance> all = attendanceRepository.findByConferenceOrderByJoinTimeAsc(conference);
        for (ConferenceAttendance att : all) {
            if (att.getLeaveTime() == null) {
                att.setLeaveTime(now);
                att.setDurationSeconds(Math.max(0, Duration.between(att.getJoinTime(), now).getSeconds()));
                attendanceRepository.save(att);
            }
        }
        participantRepository.findByConferenceOrderByIsHostDescCreatedAtAsc(conference)
                .forEach(p -> { if (Boolean.TRUE.equals(p.getActive())) { p.setActive(false); p.setLastLeftAt(now); participantRepository.save(p); } });
    }

    private Course resolveCourse(UUID courseId) {
        if (courseId == null) return null;
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new BadRequestException("Invalid course"));
    }

    /** Reject overlapping schedules for the same instructor (excluding {@code excludeId}). */
    private void assertNoScheduleConflict(UUID instructorId, LocalDateTime start, int durationMinutes, UUID excludeId) {
        LocalDateTime end = start.plusMinutes(durationMinutes);
        List<Conference> active = conferenceRepository.findByInstructorIdAndStatusIn(
                instructorId, List.of(ConferenceStatus.UPCOMING, ConferenceStatus.LIVE));
        for (Conference c : active) {
            if (excludeId != null && c.getId().equals(excludeId)) continue;
            LocalDateTime cs = c.getScheduledStart();
            LocalDateTime ce = c.getScheduledEnd();
            if (cs != null && ce != null && start.isBefore(ce) && cs.isBefore(end)) {
                throw new BadRequestException("This instructor already has a conference scheduled in this time range");
            }
        }
    }

    private ConferenceResponse toResponse(Conference conference) {
        ConferenceResponse response = ConferenceResponse.fromEntity(conference);
        response.setMeetingUrl(meetingProviderResolver.roomUrl(conference));
        return response;
    }

    private Conference findById(UUID id) {
        return conferenceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Conference", "id", id));
    }

    private User getCurrentUser() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", principal.getId()));
    }

    /** Current user, or {@code null} on public (unauthenticated) reads. */
    private User getCurrentUserOrNull() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof UserPrincipal principal)) {
            return null;
        }
        return userRepository.findById(principal.getId()).orElse(null);
    }

    private boolean isAdmin(User u) { return u.getRole() == UserRole.ADMIN; }

    private boolean isInstructorRole(User u) {
        return u.getRole() == UserRole.INSTRUCTOR || u.getRole() == UserRole.CHEF_DE_MATIERE;
    }

    private boolean isOwner(Conference c, User u) {
        return c.getInstructor() != null && c.getInstructor().getId().equals(u.getId());
    }

    private void assertOwnerOrAdmin(Conference c, User u) {
        if (!isAdmin(u) && !isOwner(c, u)) {
            throw new ForbiddenException("You can only manage your own conferences");
        }
    }

    /** PUBLIC/ENROLLED are visible to everyone (incl. anonymous); PRIVATE to host + admin only. */
    private boolean canView(Conference c, User u) {
        if (u != null && (isAdmin(u) || isOwner(c, u))) return true;
        // TODO(access): for ENROLLED, additionally verify the user is enrolled in c.getCourse().
        return c.getVisibility() != ConferenceVisibility.PRIVATE;
    }

    // ── Notifications (never let a notification failure break the operation) ─────

    private void notifyInstructor(User instructor, String title, String message, Conference conference) {
        try {
            notificationService.createNotification(instructor, title, message,
                    NotificationType.COURSE, "/conference/" + conference.getId());
        } catch (Exception e) {
            log.warn("Conference notification (instructor) failed: {}", e.getMessage());
        }
    }

    private void broadcastToCourse(UUID courseId, String title, String message) {
        try {
            notificationService.sendCourseNotification(courseId, title, message);
        } catch (Exception e) {
            log.warn("Conference course-broadcast notification failed: {}", e.getMessage());
        }
    }
}
