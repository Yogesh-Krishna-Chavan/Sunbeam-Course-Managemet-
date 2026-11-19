CREATE TABLE daily_log_attachments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    daily_log_id BIGINT UNSIGNED NOT NULL,
    uploaded_by_user_id BIGINT UNSIGNED NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    stored_filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size_bytes BIGINT UNSIGNED NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY ix_daily_log_attachments_log_created (daily_log_id, created_at),
    CONSTRAINT fk_daily_log_attachments_log FOREIGN KEY (daily_log_id) REFERENCES daily_logs (id) ON DELETE CASCADE,
    CONSTRAINT fk_daily_log_attachments_user FOREIGN KEY (uploaded_by_user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
