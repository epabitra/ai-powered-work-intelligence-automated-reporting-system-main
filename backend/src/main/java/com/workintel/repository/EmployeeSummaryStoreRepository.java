package com.workintel.repository;

import com.workintel.domain.entity.EmployeeSummaryStore;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface EmployeeSummaryStoreRepository extends JpaRepository<EmployeeSummaryStore, Long> {

    @EntityGraph(attributePaths = "user")
    Page<EmployeeSummaryStore> findByActiveTrueOrderBySummaryDateDesc(Pageable pageable);

    @EntityGraph(attributePaths = "user")
    Page<EmployeeSummaryStore> findByUser_IdAndActiveTrueOrderBySummaryDateDesc(
            Long userId, Pageable pageable);

    Optional<EmployeeSummaryStore> findByUser_IdAndSummaryDateAndActiveTrue(
            Long userId, LocalDate summaryDate);
}
