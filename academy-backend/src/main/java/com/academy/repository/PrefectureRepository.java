package com.academy.repository;

import com.academy.entity.Prefecture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PrefectureRepository extends JpaRepository<Prefecture, UUID> {

    Optional<Prefecture> findByCode(String code);

    List<Prefecture> findByIsActiveTrueOrderByOrderIndexAsc();

    /** Active prefectures with their required documents eagerly loaded (for the public list/dropdown). */
    @Query("SELECT DISTINCT p FROM Prefecture p LEFT JOIN FETCH p.requiredDocuments rd " +
            "WHERE p.isActive = true ORDER BY p.orderIndex ASC")
    List<Prefecture> findActiveWithDocuments();
}
