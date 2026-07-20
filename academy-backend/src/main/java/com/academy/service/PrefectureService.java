package com.academy.service;

import com.academy.dto.request.CreatePrefectureRequest;
import com.academy.dto.request.RequiredDocumentRequest;
import com.academy.dto.response.PrefectureResponse;

import java.util.List;
import java.util.UUID;

public interface PrefectureService {

    /** Active prefectures (summary) — for the public registration dropdown. */
    List<PrefectureResponse> listActive();

    /** All prefectures (active + inactive) — for admin management. */
    List<PrefectureResponse> listAll();

    /** A single prefecture with its required-document checklist. */
    PrefectureResponse getWithDocuments(UUID id);

    /** Create a new prefecture. */
    PrefectureResponse create(CreatePrefectureRequest request);

    /** Update an existing prefecture. */
    PrefectureResponse update(UUID id, CreatePrefectureRequest request);

    /** Replace the full required-document list for a prefecture. */
    PrefectureResponse setDocuments(UUID id, List<RequiredDocumentRequest> docs);

    /** Toggle active/inactive status. */
    PrefectureResponse toggleActive(UUID id);

    /** Permanently delete a prefecture (only if no students are attached). */
    void delete(UUID id);
}
