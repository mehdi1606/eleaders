package com.academy.repository;

import com.academy.entity.Conference;
import com.academy.entity.ConferenceParticipant;
import com.academy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConferenceParticipantRepository extends JpaRepository<ConferenceParticipant, UUID> {

    List<ConferenceParticipant> findByConferenceOrderByIsHostDescCreatedAtAsc(Conference conference);

    Optional<ConferenceParticipant> findByConferenceAndUser(Conference conference, User user);

    long countByConference(Conference conference);

    long countByConferenceAndActiveTrue(Conference conference);
}
