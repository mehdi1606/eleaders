package com.academy.controller;

import com.academy.dto.response.ApiResponse;
import com.academy.dto.response.PrefectureResponse;
import com.academy.service.PrefectureService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/prefectures")
@RequiredArgsConstructor
@Tag(name = "Prefectures", description = "Public prefecture list and document requirements")
public class PrefectureController {

    private final PrefectureService prefectureService;

    @GetMapping
    @Operation(summary = "List active prefectures (for the registration dropdown)")
    public ResponseEntity<ApiResponse<List<PrefectureResponse>>> list() {
        return ResponseEntity.ok(ApiResponse.success(prefectureService.listActive()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a prefecture with its required-document checklist")
    public ResponseEntity<ApiResponse<PrefectureResponse>> get(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(prefectureService.getWithDocuments(id)));
    }
}
