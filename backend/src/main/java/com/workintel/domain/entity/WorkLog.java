package com.workintel.domain.entity;

import com.workintel.domain.enums.WorkLogStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@Entity
@Table(name = "work_logs")
public class WorkLog extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "task_name", nullable = false, length = 500)
    private String taskName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "hours_spent", nullable = false, precision = 6, scale = 2)
    private BigDecimal hoursSpent;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, length = 50)
    private WorkLogStatus status;

    @Column(name = "log_date", nullable = false)
    private LocalDate logDate;
}
