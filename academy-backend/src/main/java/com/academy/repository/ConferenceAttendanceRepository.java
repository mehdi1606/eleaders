package com.academy.repository;

import com.academy.entity.Conference;
import com.academy.entity.ConferenceAttendance;
import com.academy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConferenceAttendanceRepository extends JpaRepository<ConferenceAttendance, UUID> {

    List<ConferenceAttendance> findByConferenceOrderByJoinTimeAsc(Conference conference);

    /** The still-open attendance session for a user (leaveTime not yet set), if any. */
    Optional<ConferenceAttendance> findFirstByConferenceAndUserAndLeaveTimeIsNullOrderByJoinTimeDesc(
            Conference conference, User user);
}
