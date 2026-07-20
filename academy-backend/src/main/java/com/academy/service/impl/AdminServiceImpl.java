package com.academy.service.impl;

import com.academy.dto.response.CourseResponse;
import com.academy.dto.response.DashboardResponse;
import com.academy.dto.response.PageResponse;
import com.academy.dto.response.UserResponse;
import com.academy.entity.Course;
import com.academy.entity.User;
import com.academy.entity.enums.UserRole;
import com.academy.exception.ForbiddenException;
import com.academy.repository.*;
import com.academy.security.UserPrincipal;
import com.academy.service.AdminService;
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
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final CourseEnrollmentRepository enrollmentRepository;
    private final PrefectureRepository prefectureRepository;
    private final UserService userService;

    @Override
    public DashboardResponse.AdminDashboard getDashboard() {
        verifyAdmin();

        long totalUsers       = userRepository.count();
        long totalCourses     = courseRepository.countPublishedCourses();
        long totalEnrollments = enrollmentRepository.count();
        long totalPrefectures = prefectureRepository.count();

        List<DashboardResponse.CourseStats>    topCourses      = Collections.emptyList();
        List<DashboardResponse.UserStats>      topInstructors  = Collections.emptyList();
        List<DashboardResponse.MonthlyRevenue> revenueHistory  = Collections.emptyList();
        List<DashboardResponse.PrefectureStat> prefectureStats = Collections.emptyList();

        try { topCourses     = getTopCourses(5);       } catch (Exception e) { log.warn("getDashboard: getTopCourses failed — {}", e.getMessage()); }
        try { topInstructors = getTopInstructors(5);   } catch (Exception e) { log.warn("getDashboard: getTopInstructors failed — {}", e.getMessage()); }
        try { revenueHistory = getEnrollmentHistory(12);} catch (Exception e) { log.warn("getDashboard: getEnrollmentHistory failed — {}", e.getMessage()); }
        try { prefectureStats = getPrefectureStats();  } catch (Exception e) { log.warn("getDashboard: getPrefectureStats failed — {}", e.getMessage()); }

        return DashboardResponse.AdminDashboard.builder()
                .totalUsers((int) totalUsers)
                .totalCourses((int) totalCourses)
                .totalEnrollments((int) totalEnrollments)
                .activeSubscriptions(0)
                .totalRevenue(BigDecimal.ZERO)
                .monthlyRevenue(BigDecimal.ZERO)
                .topCourses(topCourses)
                .topInstructors(topInstructors)
                .revenueHistory(revenueHistory)
                .prefectureStats(prefectureStats)
                .totalPrefectures((int) totalPrefectures)
                .build();
    }

    @Override
    public Object getAnalytics(String period) {
        verifyAdmin();

        LocalDateTime startDate = calculateStartDate(period);

        Map<String, Object> analytics = new HashMap<>();

        long newUsers        = userRepository.countNewUsersSince(startDate);
        long totalStudents   = userRepository.countByRole(UserRole.STUDENT);
        long totalInstructors= userRepository.countByRole(UserRole.INSTRUCTOR);
        long newEnrollments  = enrollmentRepository.countEnrollmentsSince(startDate);
        long publishedCourses= courseRepository.countPublishedCourses();

        analytics.put("newUsers", newUsers);
        analytics.put("totalStudents", totalStudents);
        analytics.put("totalInstructors", totalInstructors);
        analytics.put("newEnrollments", newEnrollments);
        analytics.put("publishedCourses", publishedCourses);
        analytics.put("periodRevenue", BigDecimal.ZERO);

        return analytics;
    }

    @Override
    public Object getReports(String type) {
        verifyAdmin();

        return switch (type.toLowerCase()) {
            case "users"    -> generateUserReport();
            case "revenue"  -> generateRevenueReport();
            case "courses"  -> generateCourseReport();
            default         -> Map.of("error", "Unknown report type");
        };
    }

    private List<DashboardResponse.CourseStats> getTopCourses(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        Page<Course> popularCourses = courseRepository.findPopularCourses(pageable);

        return popularCourses.getContent().stream()
                .map(course -> {
                    long enrollments = enrollmentRepository.countByCourse(course);
                    return DashboardResponse.CourseStats.builder()
                            .course(CourseResponse.fromEntity(course))
                            .enrollmentsCount((int) enrollments)
                            .revenue(BigDecimal.ZERO)
                            .averageRating(course.getRatingAverage())
                            .build();
                })
                .collect(Collectors.toList());
    }

    private List<DashboardResponse.UserStats> getTopInstructors(int limit) {
        List<User> instructors = userRepository.findByRole(UserRole.INSTRUCTOR);

        return instructors.stream()
                .map(instructor -> {
                    long students = enrollmentRepository.countStudentsByInstructor(instructor);
                    long courses  = courseRepository.countByInstructor(instructor);
                    return DashboardResponse.UserStats.builder()
                            .user(UserResponse.fromEntity(instructor))
                            .studentsCount((int) students)
                            .coursesCount((int) courses)
                            .totalRevenue(BigDecimal.ZERO)
                            .build();
                })
                .sorted((a, b) -> Integer.compare(b.getStudentsCount(), a.getStudentsCount()))
                .limit(limit)
                .collect(Collectors.toList());
    }

    private List<DashboardResponse.MonthlyRevenue> getEnrollmentHistory(int months) {
        List<DashboardResponse.MonthlyRevenue> history = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM");

        LocalDateTime now = LocalDateTime.now();
        for (int i = months - 1; i >= 0; i--) {
            LocalDateTime monthStart = now.minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            long enrollments = enrollmentRepository.countEnrollmentsSince(monthStart);

            history.add(DashboardResponse.MonthlyRevenue.builder()
                    .month(monthStart.format(formatter))
                    .revenue(BigDecimal.ZERO)
                    .enrollments((int) enrollments)
                    .build());
        }

        return history;
    }

    private LocalDateTime calculateStartDate(String period) {
        return switch (period.toLowerCase()) {
            case "day"     -> LocalDateTime.now().minusDays(1);
            case "week"    -> LocalDateTime.now().minusWeeks(1);
            case "month"   -> LocalDateTime.now().minusMonths(1);
            case "quarter" -> LocalDateTime.now().minusMonths(3);
            case "year"    -> LocalDateTime.now().minusYears(1);
            default        -> LocalDateTime.now().minusMonths(1);
        };
    }

    private Map<String, Object> generateUserReport() {
        Map<String, Object> report = new HashMap<>();
        report.put("totalUsers", userRepository.count());
        report.put("students", userRepository.countByRole(UserRole.STUDENT));
        report.put("instructors", userRepository.countByRole(UserRole.INSTRUCTOR));
        report.put("admins", userRepository.countByRole(UserRole.ADMIN));
        report.put("generatedAt", LocalDateTime.now());
        return report;
    }

    private Map<String, Object> generateRevenueReport() {
        Map<String, Object> report = new HashMap<>();
        report.put("totalRevenue", BigDecimal.ZERO);
        report.put("monthlyRevenue", BigDecimal.ZERO);
        report.put("note", "Free platform — no payment transactions");
        report.put("generatedAt", LocalDateTime.now());
        return report;
    }

    private List<DashboardResponse.PrefectureStat> getPrefectureStats() {
        List<Object[]> rows = userRepository.countStudentsByPrefecture(UserRole.STUDENT);
        return rows.stream()
                .map(row -> DashboardResponse.PrefectureStat.builder()
                        .prefectureId(row[0] != null ? row[0].toString() : null)
                        .prefectureName((String) row[1])
                        .studentCount((Long) row[2])
                        .build())
                .collect(Collectors.toList());
    }

    private Map<String, Object> generateCourseReport() {
        Map<String, Object> report = new HashMap<>();
        report.put("totalCourses", courseRepository.count());
        report.put("publishedCourses", courseRepository.countPublishedCourses());
        report.put("totalEnrollments", enrollmentRepository.count());
        report.put("generatedAt", LocalDateTime.now());
        return report;
    }

    private void verifyAdmin() {
        User currentUser = getCurrentUser();
        if (currentUser.getRole() != UserRole.ADMIN) {
            throw new ForbiddenException("Admin access required");
        }
    }

    private User getCurrentUser() {
        UserPrincipal userPrincipal = (UserPrincipal) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userService.findById(userPrincipal.getId());
    }
}
