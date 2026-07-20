package com.academy.dto.response;

import com.academy.entity.ConferenceMessage;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Chat message payload — matches the frontend {@code ConferenceMessage} type
 * ({ id, userId, fullName, avatarUrl, message, sentAt }).
 */
@Data
@NoArgsConstructor
public class ConferenceMessageResponse {

    private UUID id;
    private UUID userId;
    private String fullName;
    private String avatarUrl;
    private String message;
    private LocalDateTime sentAt;

    public static ConferenceMessageResponse fromEntity(ConferenceMessage m) {
        ConferenceMessageResponse r = new ConferenceMessageResponse();
        r.setId(m.getId());
        r.setUserId(m.getUser().getId());
        r.setFullName(m.getUser().getFullName());
        r.setAvatarUrl(m.getUser().getAvatarUrl());
        r.setMessage(m.getContent());
        r.setSentAt(m.getCreatedAt());
        return r;
    }
}
