package com.optiviz.repository;

import com.optiviz.model.AssessmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AssessmentRepository extends JpaRepository<AssessmentEntity, String> {
    List<AssessmentEntity> findByUserIdOrderByCreatedAtDesc(String userId);
}
