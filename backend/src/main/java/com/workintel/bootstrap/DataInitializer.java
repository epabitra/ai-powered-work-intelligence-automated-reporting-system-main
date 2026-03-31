package com.workintel.bootstrap;

import com.workintel.domain.entity.User;
import com.workintel.domain.entity.WorkLog;
import com.workintel.domain.enums.UserRole;
import com.workintel.domain.enums.WorkLogStatus;
import com.workintel.repository.UserRepository;
import com.workintel.repository.WorkLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
@Order(Integer.MAX_VALUE)
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final WorkLogRepository workLogRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }
        User admin = persistUser("System Admin", "admin@workintel.com", UserRole.ADMIN);
        User manager = persistUser("Pat Manager", "manager@workintel.com", UserRole.MANAGER);
        User alice = persistUser("Alice Employee", "alice@workintel.com", UserRole.EMPLOYEE);
        User bob = persistUser("Bob Employee", "bob@workintel.com", UserRole.EMPLOYEE);

        log.info(
                "Seeded users (password for all: ChangeMe!123): admin@workintel.com, manager@workintel.com, alice@workintel.com, bob@workintel.com");

        LocalDate today = LocalDate.now();
        seedLogs(alice, today.minusDays(1), "API integration", "Integrated billing webhook", 3, WorkLogStatus.DONE);
        seedLogs(alice, today.minusDays(1), "Code review", "Reviewed PR #112", 1.5, WorkLogStatus.DONE);
        seedLogs(bob, today.minusDays(1), "Database tuning", "Indexed slow queries", 4, WorkLogStatus.IN_PROGRESS);
        seedLogs(bob, today, "Client escalation", "Waiting on vendor credentials", 2, WorkLogStatus.BLOCKED);
        seedLogs(alice, today, "Sprint planning", "Refined backlog", 2, WorkLogStatus.DONE);
        seedLogs(manager, today.minusDays(2), "1:1s", "Weekly syncs", 2, WorkLogStatus.DONE);
    }

    private User persistUser(String name, String email, UserRole role) {
        User u = new User();
        u.setName(name);
        u.setEmail(email);
        u.setRole(role);
        u.setPassword(passwordEncoder.encode("ChangeMe!123"));
        u.setCreatedBy("SYSTEM");
        u.setUpdatedBy("SYSTEM");
        u.setActive(true);
        return userRepository.save(u);
    }

    private void seedLogs(
            User user,
            LocalDate logDate,
            String task,
            String description,
            double hours,
            WorkLogStatus status) {
        WorkLog w = new WorkLog();
        w.setUser(user);
        w.setTaskName(task);
        w.setDescription(description);
        w.setHoursSpent(BigDecimal.valueOf(hours));
        w.setStatus(status);
        w.setLogDate(logDate);
        w.setCreatedBy("SYSTEM");
        w.setUpdatedBy("SYSTEM");
        w.setActive(true);
        workLogRepository.save(w);
    }
}
