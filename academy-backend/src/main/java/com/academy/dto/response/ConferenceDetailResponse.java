package com.academy.dto.response;

import com.academy.entity.Conference;
import com.academy.entity.ConferenceMessage;
import com.academy.entity.ConferenceParticipant;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Full conference detail = all {@link ConferenceResponse} fields (flat) +
 * participants + chat messages. Matches the frontend {@code ConferenceDetail}
 * type (Conference &amp; { participants, messages }).
 */
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
public class ConferenceDetailResponse extends ConferenceResponse {

    private List<ConferenceParticipantResponse> participants;
    private List<ConferenceMessageResponse> messages;

    public static ConferenceDetailResponse fromEntity(Conference c,
                                                       List<ConferenceParticipant> participants,
                                                       List<ConferenceMessage> messages) {
        ConferenceDetailResponse r = new ConferenceDetailResponse();
        populate(r, c);   // inherited shared mapping
        r.setParticipants(participants.stream().map(ConferenceParticipantResponse::fromEntity).toList());
        r.setMessages(messages.stream().map(ConferenceMessageResponse::fromEntity).toList());
        return r;
    }
}
