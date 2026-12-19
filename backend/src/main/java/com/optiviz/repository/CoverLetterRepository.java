package com.optiviz.repository;

import com.optiviz.model.CoverLetterEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CoverLetterRepository extends JpaRepository<CoverLetterEntity, String> {
    List<CoverLetterEntity> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<CoverLetterEntity> findByIdAndUserId(String id, String userId);
}
