package com.optiviz.repository;

import com.optiviz.model.IndustryInsightEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface IndustryInsightRepository extends JpaRepository<IndustryInsightEntity, String> {
    Optional<IndustryInsightEntity> findByIndustry(String industry);
}
