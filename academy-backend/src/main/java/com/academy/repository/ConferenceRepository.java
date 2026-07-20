package com.academy.repository;

import com.academy.entity.Conference;
import com.academy.entity.enums.ConferenceStatus;
import com.academy.entity.enums.ConferenceVisibility;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface ConferenceRepository extends JpaRepository<Conference, UUID> {

    /**
     * Flexible, role-aware search. All filters are optional (pass {@code null} to skip).
     * When {@code includePrivate} is false, PRIVATE conferences are excluded — used to
     * scope what non-owner viewers may list.
     */
    // Note: {@code search} must never be null — pass "" to match all. A null string
    // inside LOWER(CONCAT(..)) is typed as bytea by PostgreSQL and fails ("lower(bytea)").
    @Query("SELECT c FROM Conference c WHERE " +
            "(:instructorId IS NULL OR c.instructor.id = :instructorId) AND " +
            "(:courseId IS NULL OR c.course.id = :courseId) AND " +
            "(:status IS NULL OR c.status = :status) AND " +
            "(:includePrivate = true OR c.visibility <> :privateVisibility) AND " +
            "LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "ORDER BY c.scheduledStart DESC")
    Page<Conference> search(@Param("instructorId") UUID instructorId,
                            @Param("courseId") UUID courseId,
                            @Param("status") ConferenceStatus status,
                            @Param("includePrivate") boolean includePrivate,
                            @Param("privateVisibility") ConferenceVisibility privateVisibility,
                            @Param("search") String search,
                            Pageable pageable);

    List<Conference> findByStatusOrderByScheduledStartAsc(ConferenceStatus status);

    /** Instructor's conferences in the given statuses — used for duplicate/overlap checks. */
    List<Conference> findByInstructorIdAndStatusIn(UUID instructorId, Collection<ConferenceStatus> statuses);
}
