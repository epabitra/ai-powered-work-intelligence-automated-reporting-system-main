CREATE TABLE employee_summary_stores (
    id BIGINT NOT NULL AUTO_INCREMENT,
    uuid VARCHAR(36) NOT NULL,
    user_id BIGINT NOT NULL,
    summary_date DATE NOT NULL,
    summary_text TEXT NOT NULL,
    created_by VARCHAR(255),
    created_date TIMESTAMP(6) NULL,
    updated_by VARCHAR(255),
    updated_date TIMESTAMP(6) NULL,
    active BIT(1) NOT NULL DEFAULT 1,
    PRIMARY KEY (id),
    CONSTRAINT uk_ess_uuid UNIQUE (uuid),
    CONSTRAINT fk_ess_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT uk_ess_user_date UNIQUE (user_id, summary_date)
);

CREATE INDEX idx_ess_summary_date ON employee_summary_stores (summary_date);
