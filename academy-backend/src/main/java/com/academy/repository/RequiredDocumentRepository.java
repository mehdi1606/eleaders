package com.academy.repository;

import com.academy.entity.RequiredDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface RequiredDocumentRepository extends JpaRepository<RequiredDocument, UUID> {

    List<RequiredDocument> findByPrefectureIdAndIsActiveTrueOrderByOrderIndexAsc(UUID prefectureId);
}
