package com.academy.service;

import com.academy.dto.response.StudentDocumentResponse;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

public interface StudentDocumentService {

    /** The current student's uploaded documents. */
    List<StudentDocumentResponse> getMyDocuments();

    /** Upload (or replace) the file fulfilling a given required document of the student's prefecture. */
    StudentDocumentResponse upload(UUID requiredDocumentId, MultipartFile file);

    /** Remove one of the current student's own documents. */
    void deleteMyDocument(UUID documentId);

    /** Access-controlled download (owner, owning coordinator, or staff). */
    DocumentResource download(UUID documentId);

    /** Streamable resource + the headers needed to serve it. */
    record DocumentResource(Resource resource, String contentType, String filename) {}
}
