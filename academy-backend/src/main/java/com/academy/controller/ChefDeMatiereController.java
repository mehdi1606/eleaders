package com.academy.controller;

import com.academy.dto.response.ApiResponse;
import com.academy.dto.response.CourseResponse;
import com.academy.dto.response.PageResponse;
import com.academy.service.CourseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/chef")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('CHEF_DE_MATIERE', 'ADMIN')")
@Tag(name = "Chef de Matière", description = "Course approval management for Chef de Matière")
public class ChefDeMatiereController {

    private final CourseService courseService;

    @GetMapping("/courses/pending")
    @Operation(summary = "List courses pending review")
    public ResponseEntity<ApiResponse<PageResponse<CourseResponse>>> pending(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(courseService.getPendingCourses(page, size)));
    }

    @PostMapping("/courses/{id}/approve")
    @Operation(summary = "Approve and publish a course")
    public ResponseEntity<ApiResponse<Void>> approve(@PathVariable UUID id) {
        courseService.approveCourse(id);
        return ResponseEntity.ok(ApiResponse.success("Course approved and published", null));
    }

    @PostMapping("/courses/{id}/reject")
    @Operation(summary = "Reject a course back to DRAFT")
    public ResponseEntity<ApiResponse<Void>> reject(
            @PathVariable UUID id,
            @RequestParam(required = false) String reason) {
        courseService.rejectCourse(id, reason);
        return ResponseEntity.ok(ApiResponse.success("Course rejected", null));
    }
}
