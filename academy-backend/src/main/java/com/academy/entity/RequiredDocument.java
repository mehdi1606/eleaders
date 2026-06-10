package com.academy.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * A document a student must provide to validate their account, defined per prefecture.
 * Example (Nouaceur): "3 copies légalisées de la carte nationale d'identité"
 *   -> label = "Carte nationale d'identité", copies = 3, requiresLegalization = true.
 */
@Entity
@Table(name = "required_documents", indexes = {
        @Index(name = "idx_required_documents_prefecture_id", columnList = "prefecture_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RequiredDocument extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prefecture_id", nullable = false)
    private Prefecture prefecture;

    @Column(name = "label", nullable = false, length = 255)
    private String label;

    @Column(name = "label_ar", length = 255)
    private String labelAr;

    /** How many copies are required. */
    @Column(name = "copies", nullable = false)
    @Builder.Default
    private Integer copies = 1;

    /** Whether the copies must be legalized ("copie légalisée"). */
    @Column(name = "requires_legalization", nullable = false)
    @Builder.Default
    private Boolean requiresLegalization = false;

    @Column(name = "order_index", nullable = false)
    @Builder.Default
    private Integer orderIndex = 0;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;
}
