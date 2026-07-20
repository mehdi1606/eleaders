package com.academy.service.impl;

import com.academy.dto.response.CourseResponse;
import com.academy.dto.response.DashboardResponse;
import com.academy.dto.response.UserResponse;
import com.academy.entity.Course;
import com.academy.entity.CourseEnrollment;
import com.academy.entity.User;
import com.academy.entity.enums.UserRole;
import com.academy.exception.ForbiddenException;
import com.academy.repository.CourseEnrollmentRepository;
import com.academy.repository.CourseRepository;
import com.academy.security.UserPrincipal;
import com.academy.service.FileStorageService;
import com.academy.service.InstructorService;
import com.academy.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InstructorServiceImpl implements InstructorService {

    private final CourseRepository courseRepository;
    private final CourseEnrollmentRepository enrollmentRepository;
    private final UserService userService;
    private final FileStorageService fileStorageService;

    @Override
    public DashboardResponse.InstructorDashboard getDashboard() {
        User instructor = getCurrentInstructor();

        long totalStudents = enrollmentRepository.countStudentsByInstructor(instructor);
        long totalCourses  = courseRepository.countByInstructor(instructor);

        List<DashboardResponse.CourseStats>      topCourses        = getTopCourses(instructor, 5);
        List<DashboardResponse.RecentEnrollment> recentEnrollments = getRecentEnrollments(instructor, 10);

        return DashboardResponse.InstructorDashboard.builder()
                .totalStudents((int) totalStudents)
                .totalCourses((int) totalCourses)
                .totalEarnings(BigDecimal.ZERO)
                .pendingEarnings(BigDecimal.ZERO)
                .monthlyEarnings(BigDecimal.ZERO)
                .topCourses(topCourses)
                .recentEnrollments(recentEnrollments)
                .build();
    }

    private List<DashboardResponse.CourseStats> getTopCourses(User instructor, int limit) {
        List<Course> courses = courseRepository.findByInstructor(instructor);
        return courses.stream()
                .map(course -> {
                    long enrollments = enrollmentRepository.countByCourse(course);
                    return DashboardResponse.CourseStats.builder()
                            .course(buildCourseResponse(course))
                            .enrollmentsCount((int) enrollments)
                            .revenue(BigDecimal.ZERO)
                            .averageRating(course.getRatingAverage())
                            .build();
                })
                .sorted((a, b) -> Integer.compare(b.getEnrollmentsCount(), a.getEnrollmentsCount()))
                .limit(limit)
                .collect(Collectors.toList());
    }

    private List<DashboardResponse.RecentEnrollment> getRecentEnrollments(User instructor, int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        Page<CourseEnrollment> enrollments =
                enrollmentRepository.findRecentEnrollmentsByInstructor(instructor, pageable);

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
        return enrollments.getContent().stream()
                .map(enrollment -> DashboardResponse.RecentEnrollment.builder()
                        .student(UserResponse.fromEntity(enrollment.getUser()))
                        .course(buildCourseResponse(enrollment.getCourse()))
                        .enrolledAt(enrollment.getEnrolledAt().format(formatter))
                        .build())
                .collect(Collectors.toList());
    }

    private CourseResponse buildCourseResponse(Course course) {
        CourseResponse response = CourseResponse.fromEntity(course);
        response.setThumbnailUrl(fileStorageService.getFileUrl(course.getThumbnailUrl()));
        if (response.getInstructor() != null && course.getInstructor() != null) {
            response.getInstructor().setAvatarUrl(
                    fileStorageService.getFileUrl(course.getInstructor().getAvatarUrl())
            );
        }
        return response;
    }

    private User getCurrentInstructor() {
        User currentUser = getCurrentUser();
        if (currentUser.getRole() != UserRole.INSTRUCTOR
                && currentUser.getRole() != UserRole.ADMIN) {
            throw new ForbiddenException("Instructor access required");
        }
        return currentUser;
    }

    private User getCurrentUser() {
        UserPrincipal userPrincipal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userService.findById(userPrincipal.getId());
    }
}
