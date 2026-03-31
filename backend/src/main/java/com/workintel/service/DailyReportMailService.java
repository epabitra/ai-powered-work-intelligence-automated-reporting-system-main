package com.workintel.service;

import com.workintel.config.WorkIntelProperties;
import com.workintel.domain.entity.User;
import com.workintel.domain.entity.WorkLog;
import com.workintel.domain.enums.UserRole;
import com.workintel.domain.enums.WorkLogStatus;
import com.workintel.repository.UserRepository;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DailyReportMailService {

    private final JavaMailSender mailSender;
    private final WorkIntelProperties properties;
    private final UserRepository userRepository;

    public void sendDailyTeamReport(LocalDate date, String summaryText, List<WorkLog> logs) {
        sendDailyTeamReport(date, summaryText, logs, false);
    }

    /**
     * @param throwOnFailure when true (interactive/API), validation and SMTP errors propagate; when false
     *     (scheduler), failures are logged only.
     */
    public void sendDailyTeamReport(
            LocalDate date, String summaryText, List<WorkLog> logs, boolean throwOnFailure) {
        if (!properties.getMail().isEnabled()) {
            String hint =
                    "Set MAIL_ENABLED=true and configure spring.mail.username / spring.mail.password.";
            if (throwOnFailure) {
                throw new IllegalArgumentException("Outbound email is disabled. " + hint);
            }
            log.warn("Daily report email skipped for {}: workintel.mail.enabled is false. {}", date, hint);
            return;
        }
        List<User> recipients =
                userRepository.findByRoleInAndActiveTrue(List.of(UserRole.MANAGER, UserRole.ADMIN));
        Set<String> emails = new LinkedHashSet<>();
        for (User u : recipients) {
            emails.add(u.getEmail());
        }
        if (emails.isEmpty()) {
            if (throwOnFailure) {
                throw new IllegalArgumentException(
                        "No active managers or admins found to send the report to.");
            }
            log.warn("No active managers or admins found; skipping daily report email for {}", date);
            return;
        }
        String[] to = emails.toArray(String[]::new);
        String html = buildHtml(date, summaryText, logs);
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(properties.getMail().getFrom());
            helper.setTo(to);
            helper.setSubject("Daily Team Work Report");
            helper.setText(html, true);
            mailSender.send(message);
            log.info("Sent daily team report email for {} to {} recipient(s)", date, to.length);
        } catch (Exception e) {
            log.error("Failed to send daily report email for {}: {}", date, e.getMessage());
            if (throwOnFailure) {
                throw new IllegalArgumentException(smtpFailureMessage(e), e);
            }
        }
    }

    private static String smtpFailureMessage(Exception e) {
        String raw = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
        Throwable c = e.getCause();
        while (c != null && c.getMessage() != null) {
            raw = raw + " — " + c.getMessage();
            c = c.getCause();
        }
        String lower = raw.toLowerCase();
        boolean auth =
                lower.contains("authentication failed")
                        || lower.contains("535")
                        || lower.contains("username and password not accepted")
                        || lower.contains("535-5.7.8");
        String base = "Could not send email: " + raw + ".";
        if (auth) {
            return base
                    + " For Gmail: enable 2-Step Verification, create an App Password"
                    + " (Google Account → Security → App passwords), set MAIL_USERNAME to your full Gmail address,"
                    + " MAIL_PASSWORD to that 16-character app password (not your normal password),"
                    + " and set MAIL_FROM to the same Gmail address."
                    + " For Microsoft 365, use smtp.office365.com and an app password if required by your tenant.";
        }
        return base + " Check MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD, and firewall rules.";
    }

    private String buildHtml(LocalDate date, String summaryText, List<WorkLog> logs) {
        String safeSummary = HtmlUtils.htmlEscape(summaryText);
        String breakdown = buildBreakdownTable(logs);
        String alerts = buildAlerts(logs);
        return """
                <html><body style="font-family:Segoe UI,Arial,sans-serif;color:#1e293b;">
                <h2 style="margin-bottom:8px;">Daily Team Work Report</h2>
                <p style="color:#64748b;">Date: %s</p>
                <h3>Summary</h3>
                <pre style="white-space:pre-wrap;background:#f8fafc;padding:12px;border-radius:8px;">%s</pre>
                <h3>Employee-wise breakdown</h3>
                %s
                <h3>Alerts</h3>
                %s
                </body></html>
                """
                .formatted(date, safeSummary, breakdown, alerts);
    }

    private String buildBreakdownTable(List<WorkLog> logs) {
        if (logs.isEmpty()) {
            return "<p>No entries.</p>";
        }
        StringBuilder rows = new StringBuilder();
        for (WorkLog w : logs) {
            rows.append("<tr>")
                    .append(td(w.getUser().getName()))
                    .append(td(w.getTaskName()))
                    .append(td(w.getHoursSpent().toString()))
                    .append(td(w.getStatus().name()))
                    .append("</tr>");
        }
        return "<table border='1' cellspacing='0' cellpadding='6' style='border-collapse:collapse;width:100%%;'>"
                + "<thead><tr><th>Employee</th><th>Task</th><th>Hours</th><th>Status</th></tr></thead><tbody>"
                + rows
                + "</tbody></table>";
    }

    private String td(String v) {
        return "<td>" + HtmlUtils.htmlEscape(v) + "</td>";
    }

    private String buildAlerts(List<WorkLog> logs) {
        List<WorkLog> blocked =
                logs.stream()
                        .filter(w -> w.getStatus() == WorkLogStatus.BLOCKED)
                        .collect(Collectors.toList());
        if (blocked.isEmpty()) {
            return "<p>No blockers reported.</p>";
        }
        StringBuilder ul = new StringBuilder("<ul>");
        for (WorkLog w : blocked) {
            ul.append("<li>")
                    .append(HtmlUtils.htmlEscape(w.getUser().getName()))
                    .append(" — ")
                    .append(HtmlUtils.htmlEscape(w.getTaskName()))
                    .append("</li>");
        }
        ul.append("</ul>");
        return ul.toString();
    }
}
