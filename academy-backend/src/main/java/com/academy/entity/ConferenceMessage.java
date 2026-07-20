package com.academy.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * A chat message posted inside a conference room. The {@code sentAt} timestamp is
 * the inherited {@code createdAt}. Persisted so chat history survives a reload;
 * realtime delivery is handled separately (WebSocket / provider data channel).
 */
@Entity
@Table(name = "conference_messages", indexes = {
        @Index(name = "idx_conf_messages_conference_id", columnList = "conference_id"),
        @Index(name = "idx_conf_messages_user_id", columnList = "user_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConferenceMessage extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conference_id", nullable = false)
    private Conference conference;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;
}
