package com.workintel.repository;

import com.workintel.domain.entity.Report;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface ReportRepository extends JpaRepository<Report, Long> {

    Optional<Report> findByReportDateAndActiveTrue(LocalDate reportDate);

    Page<Report> findByActiveTrueOrderByReportDateDesc(Pageable pageable);
}
