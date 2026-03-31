package com.workintel.repository;

import com.workintel.domain.entity.User;
import com.workintel.domain.entity.WorkLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.workintel.domain.enums.WorkLogStatus;

import java.time.LocalDate;
import java.util.List;

public interface WorkLogRepository extends JpaRepository<WorkLog, Long> {

    @EntityGraph(attributePaths = "user")
    List<WorkLog> findByActiveTrueAndLogDate(LocalDate logDate);

    Page<WorkLog> findByActiveTrueAndUser(User user, Pageable pageable);

    Page<WorkLog> findByActiveTrue(Pageable pageable);

    @EntityGraph(attributePaths = "user")
    @Query("""
            SELECT w FROM WorkLog w
            WHERE w.active = true
            AND (:userId IS NULL OR w.user.id = :userId)
            AND (:from IS NULL OR w.logDate >= :from)
            AND (:to IS NULL OR w.logDate <= :to)
            """)
    Page<WorkLog> search(
            @Param("userId") Long userId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            Pageable pageable);

    List<WorkLog> findByActiveTrueAndLogDateBetween(LocalDate start, LocalDate end);

    List<WorkLog> findByActiveTrueAndUserAndLogDateBetween(User user, LocalDate start, LocalDate end);

    long countByActiveTrueAndUserAndLogDateBetween(User user, LocalDate start, LocalDate end);

    @Query("""
            SELECT COALESCE(SUM(w.hoursSpent), 0) FROM WorkLog w
            WHERE w.active = true AND w.user.id = :userId
            AND w.logDate BETWEEN :start AND :end
            """)
    java.math.BigDecimal sumHoursByUserAndDateRange(
            @Param("userId") Long userId,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end);

    long countByActiveTrueAndUserAndStatusAndLogDateBetween(
            User user, WorkLogStatus status, LocalDate start, LocalDate end);

    @Query(
            """
            SELECT w.logDate, SUM(w.hoursSpent)
            FROM WorkLog w
            WHERE w.active = true AND w.user.id = :userId
            AND w.logDate BETWEEN :from AND :to
            GROUP BY w.logDate
            ORDER BY w.logDate
            """)
    List<Object[]> aggregateHoursByDayForUser(
            @Param("userId") Long userId, @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query(
            """
            SELECT w.logDate, SUM(w.hoursSpent)
            FROM WorkLog w
            WHERE w.active = true
            AND w.logDate BETWEEN :from AND :to
            GROUP BY w.logDate
            ORDER BY w.logDate
            """)
    List<Object[]> aggregateHoursByDayAll(
            @Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query(
            """
            SELECT COUNT(w) FROM WorkLog w
            WHERE w.active = true AND w.status = :status
            AND w.logDate BETWEEN :from AND :to
            AND (:userId IS NULL OR w.user.id = :userId)
            """)
    long countByStatusAndRange(
            @Param("status") WorkLogStatus status,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            @Param("userId") Long userId);

    @Query(
            """
            SELECT COALESCE(SUM(w.hoursSpent), 0) FROM WorkLog w
            WHERE w.active = true AND w.logDate BETWEEN :from AND :to
            AND (:userId IS NULL OR w.user.id = :userId)
            """)
    java.math.BigDecimal sumHoursInRange(
            @Param("from") LocalDate from, @Param("to") LocalDate to, @Param("userId") Long userId);
}
