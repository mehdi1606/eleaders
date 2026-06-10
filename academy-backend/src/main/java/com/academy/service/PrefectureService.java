package com.academy.service;

import com.academy.dto.response.PrefectureResponse;

import java.util.List;
import java.util.UUID;

public interface PrefectureService {

    /** Active prefectures (summary) — for the public registration dropdown. */
    List<PrefectureResponse> listActive();

    /** A single prefecture with its required-document checklist. */
    PrefectureResponse getWithDocuments(UUID id);
}
