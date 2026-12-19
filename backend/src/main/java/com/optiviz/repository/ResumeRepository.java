package com.optiviz.repository;

import com.optiviz.model.ResumeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ResumeRepository extends JpaRepository<ResumeEntity, String> {
    Optional<ResumeEntity> findFirstByUserId(String userId);
}
