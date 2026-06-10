package com.academy.service;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

/**
 * Stores student validation documents (CIN, contracts, etc.) in a NON-public
 * directory, separate from the public {@code /files/**} store. Files here are
 * sensitive PII and must only ever be streamed through an authenticated,
 * access-controlled endpoint — never by static URL.
 */
public interface SecureDocumentStorageService {

    /**
     * Validate and store an uploaded document.
     * @return relative path inside the secure store (persist this; it is not a URL).
     */
    String store(MultipartFile file, String subDirectory);

    /** Load a stored document as a streamable resource (path-traversal safe). */
    Resource loadAsResource(String relativePath);

    /** Best-effort delete; never throws. */
    void delete(String relativePath);
}
