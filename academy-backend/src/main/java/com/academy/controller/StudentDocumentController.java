package com.academy.controller;

import com.academy.dto.response.ApiResponse;
import com.academy.dto.response.StudentDocumentResponse;
import com.academy.service.StudentDocumentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/documents")
@RequiredArgsConstructor
@Tag(name = "Student Documents", description = "Upload and access validation documents")
public class StudentDocumentController {

    private final StudentDocumentService documentService;

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "List my uploaded documents")
    public ResponseEntity<ApiResponse<List<StudentDocumentResponse>>> myDocuments() {
        return ResponseEntity.ok(ApiResponse.success(documentService.getMyDocuments()));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Upload (or replace) a document for a required item")
    public ResponseEntity<ApiResponse<StudentDocumentResponse>> upload(
            @RequestParam("requiredDocumentId") UUID requiredDocumentId,
            @RequestParam("file") MultipartFile file) {
        StudentDocumentResponse response = documentService.upload(requiredDocumentId, file);
        return ResponseEntity.ok(ApiResponse.success("Document uploaded", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Delete one of my documents")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        documentService.deleteMyDocument(id);
        return ResponseEntity.ok(ApiResponse.success("Document removed"));
    }

    /**
     * Access-controlled download. No @PreAuthorize role here on purpose — any
     * authenticated user may call it, but the service authorizes per-document
     * (owner / owning coordinator / staff only).
     */
    @GetMapping("/{id}/download")
    @Operation(summary = "Download a document (owner, owning coordinator, or staff)")
    public ResponseEntity<Resource> download(@PathVariable UUID id) {
        StudentDocumentService.DocumentResource d = documentService.download(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(d.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + d.filename() + "\"")
                .body(d.resource());
    }
}
