CREATE TABLE users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    uuid VARCHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_by VARCHAR(255),
    created_date TIMESTAMP(6) NULL,
    updated_by VARCHAR(255),
    updated_date TIMESTAMP(6) NULL,
    active BIT(1) NOT NULL DEFAULT 1,
    PRIMARY KEY (id),
    CONSTRAINT uk_users_uuid UNIQUE (uuid),
    CONSTRAINT uk_users_email UNIQUE (email)
);

CREATE TABLE work_logs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    uuid VARCHAR(36) NOT NULL,
    user_id BIGINT NOT NULL,
    task_name VARCHAR(500) NOT NULL,
    description TEXT,
    hours_spent DECIMAL(6, 2) NOT NULL,
    status VARCHAR(50) NOT NULL,
    log_date DATE NOT NULL,
    created_by VARCHAR(255),
    created_date TIMESTAMP(6) NULL,
    updated_by VARCHAR(255),
    updated_date TIMESTAMP(6) NULL,
    active BIT(1) NOT NULL DEFAULT 1,
    PRIMARY KEY (id),
    CONSTRAINT uk_work_logs_uuid UNIQUE (uuid),
    CONSTRAINT fk_work_logs_user FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE INDEX idx_work_logs_user_log_date ON work_logs (user_id, log_date);
CREATE INDEX idx_work_logs_log_date ON work_logs (log_date);

CREATE TABLE reports (
    id BIGINT NOT NULL AUTO_INCREMENT,
    uuid VARCHAR(36) NOT NULL,
    report_date DATE NOT NULL,
    summary_text TEXT NOT NULL,
    created_by VARCHAR(255),
    created_date TIMESTAMP(6) NULL,
    updated_by VARCHAR(255),
    updated_date TIMESTAMP(6) NULL,
    active BIT(1) NOT NULL DEFAULT 1,
    PRIMARY KEY (id),
    CONSTRAINT uk_reports_uuid UNIQUE (uuid),
    CONSTRAINT uk_reports_report_date UNIQUE (report_date)
);
