package com.academy.repository;

import com.academy.entity.Conference;
import com.academy.entity.ConferenceMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ConferenceMessageRepository extends JpaRepository<ConferenceMessage, UUID> {

    List<ConferenceMessage> findByConferenceOrderByCreatedAtAsc(Conference conference);
}
