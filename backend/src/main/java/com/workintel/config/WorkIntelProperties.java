package com.workintel.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "workintel")
public class WorkIntelProperties {

    /**
     * Comma-separated patterns for {@link org.springframework.web.cors.CorsConfiguration#setAllowedOriginPatterns}.
     * Override entirely with env {@code CORS_ALLOWED_ORIGIN_PATTERNS} (see application.yml).
     */
    private String corsAllowedOriginPatterns =
            "http://localhost:*,http://127.0.0.1:*,http://192.168.*:*,http://10.*:*,https://*.onrender.com";

    private final Jwt jwt = new Jwt();
    private final OpenAi openAi = new OpenAi();
    private final Scheduler scheduler = new Scheduler();
    private final Mail mail = new Mail();

    @Getter
    @Setter
    public static class Jwt {
        private String secret;
        private long expirationMs;
    }

    @Getter
    @Setter
    public static class OpenAi {
        private String apiKey;
        private String baseUrl = "https://api.openai.com";
        private String model = "gpt-4o-mini";
    }

    @Getter
    @Setter
    public static class Scheduler {
        private String reportCron = "0 0 19 * * ?";
        private String zone = "Asia/Kolkata";
    }

    @Getter
    @Setter
    public static class Mail {
        private String from;
        private boolean enabled;
    }
}
