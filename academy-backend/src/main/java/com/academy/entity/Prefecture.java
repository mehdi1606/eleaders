package com.academy.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

/**
 * A prefecture (administrative zone, e.g. "Nouaceur", "Aïn Chock").
 *
 * Drives two things:
 *  - Course visibility: a student only sees courses attached to their prefecture.
 *  - Validation: each prefecture has its own list of {@link RequiredDocument}s and
 *    its own onboarding guide PDF.
 *
 * Configurable: the list is seeded and can be extended at any time.
 */
@Entity
@Table(name = "prefectures", indexes = {
        @Index(name = "idx_prefectures_code", columnList = "code", unique = true),
        @Index(name = "idx_prefectures_is_active", columnList = "is_active")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Prefecture extends BaseEntity {

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "name_ar", length = 150)
    private String nameAr;

    @Column(name = "code", nullable = false, unique = true, length = 50)
    private String code;

    @Column(name = "region", length = 150)
    private String region;

    /** Relative path to the onboarding guide PDF for this prefecture (served via authenticated endpoint). */
    @Column(name = "guide_pdf_path", length = 500)
    private String guidePdfPath;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "order_index", nullable = false)
    @Builder.Default
    private Integer orderIndex = 0;

    @OneToMany(mappedBy = "prefecture", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("orderIndex ASC")
    @Builder.Default
    private List<RequiredDocument> requiredDocuments = new ArrayList<>();
}
