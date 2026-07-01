package com.aimanualtester.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "extracted_features")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ExtractedFeature {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requirement_id", nullable = false)
    private Requirement requirement;

    @Enumerated(EnumType.STRING)
    @Column(name = "feature_type", nullable = false)
    private FeatureType featureType;

    @Column(nullable = false, length = 500)
    private String title;

    @Column(columnDefinition = "LONGTEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    @Column(name = "order_index")
    @Builder.Default
    private int orderIndex = 0;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() { this.createdAt = LocalDateTime.now(); }

    public enum FeatureType {
        FEATURE, BUSINESS_RULE, VALIDATION_POINT, DEPENDENCY, RISK, ACCEPTANCE_CRITERIA
    }

    public enum Priority { HIGH, MEDIUM, LOW }
}
