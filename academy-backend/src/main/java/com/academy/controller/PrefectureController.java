package com.academy.controller;

import com.academy.dto.request.CreatePrefectureRequest;
import com.academy.dto.request.RequiredDocumentRequest;
import com.academy.dto.response.ApiResponse;
import com.academy.dto.response.PrefectureResponse;
import com.academy.service.PrefectureService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import jakarta.validation.constraints.NotNull;

@RestController
@RequestMapping("/api/v1/prefectures")
@RequiredArgsConstructor
@Tag(name = "Prefectures", description = "Public prefecture list and admin management")
public class PrefectureController {

    private final PrefectureService prefectureService;

    @GetMapping
    @Operation(summary = "List active prefectures (for the registration dropdown)")
    public ResponseEntity<ApiResponse<List<PrefectureResponse>>> list() {
        return ResponseEntity.ok(ApiResponse.success(prefectureService.listActive()));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all prefectures including inactive (admin)")
    public ResponseEntity<ApiResponse<List<PrefectureResponse>>> listAll() {
        return ResponseEntity.ok(ApiResponse.success(prefectureService.listAll()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a prefecture with its required-document checklist")
    public ResponseEntity<ApiResponse<PrefectureResponse>> get(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(prefectureService.getWithDocuments(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new prefecture (admin only)")
    public ResponseEntity<ApiResponse<PrefectureResponse>> create(@Valid @RequestBody CreatePrefectureRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(prefectureService.create(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update a prefecture (admin only)")
    public ResponseEntity<ApiResponse<PrefectureResponse>> update(
            @PathVariable UUID id,
            @Valid @RequestBody CreatePrefectureRequest request) {
        return ResponseEntity.ok(ApiResponse.success(prefectureService.update(id, request)));
    }

    @PutMapping("/{id}/documents")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Replace the required-document checklist for a prefecture (admin only)")
    public ResponseEntity<ApiResponse<PrefectureResponse>> setDocuments(
            @PathVariable UUID id,
            @RequestBody @Valid List<RequiredDocumentRequest> docs) {
        return ResponseEntity.ok(ApiResponse.success(prefectureService.setDocuments(id, docs)));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Toggle active/inactive status (admin only)")
    public ResponseEntity<ApiResponse<PrefectureResponse>> toggle(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(prefectureService.toggleActive(id)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a prefecture (admin only)")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        prefectureService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
