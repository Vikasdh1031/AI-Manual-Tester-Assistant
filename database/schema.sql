-- AI Manual Tester Assistant - Complete Database Schema
-- MySQL 8.0+

CREATE DATABASE IF NOT EXISTS ai_manual_tester CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ai_manual_tester;

-- =============================================
-- USERS
-- =============================================
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('TESTER') DEFAULT 'TESTER',
    is_active BOOLEAN DEFAULT TRUE,
    profile_picture_url VARCHAR(500),
    reset_password_token VARCHAR(255),
    reset_token_expiry DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_username (username)
);

-- =============================================
-- REQUIREMENTS
-- =============================================
CREATE TABLE requirements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    content LONGTEXT NOT NULL,
    source_type ENUM('TEXT', 'PDF', 'DOCX', 'URL') DEFAULT 'TEXT',
    file_name VARCHAR(255),
    file_path VARCHAR(500),
    analysis_status ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED') DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_requirements_user (user_id),
    INDEX idx_requirements_status (analysis_status)
);

-- =============================================
-- EXTRACTED FEATURES
-- =============================================
CREATE TABLE extracted_features (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    requirement_id BIGINT NOT NULL,
    feature_type ENUM('FEATURE','BUSINESS_RULE','VALIDATION','DEPENDENCY','RISK','ACCEPTANCE_CRITERIA') NOT NULL,
    content TEXT NOT NULL,
    order_index INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (requirement_id) REFERENCES requirements(id) ON DELETE CASCADE,
    INDEX idx_features_requirement (requirement_id)
);

-- =============================================
-- TEST SCENARIOS
-- =============================================
CREATE TABLE test_scenarios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    requirement_id BIGINT,
    user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    scenario_type ENUM('FUNCTIONAL','NEGATIVE','BOUNDARY','SECURITY','ACCESSIBILITY','COMPATIBILITY','USABILITY','REGRESSION') NOT NULL,
    priority ENUM('HIGH','MEDIUM','LOW') DEFAULT 'MEDIUM',
    ai_generated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (requirement_id) REFERENCES requirements(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_scenarios_requirement (requirement_id),
    INDEX idx_scenarios_user (user_id),
    INDEX idx_scenarios_type (scenario_type)
);

-- =============================================
-- TEST CASES
-- =============================================
CREATE TABLE test_cases (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    scenario_id BIGINT,
    requirement_id BIGINT,
    user_id BIGINT NOT NULL,
    tc_id VARCHAR(50) NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    preconditions TEXT,
    expected_result TEXT NOT NULL,
    priority ENUM('CRITICAL','HIGH','MEDIUM','LOW') DEFAULT 'MEDIUM',
    severity ENUM('CRITICAL','MAJOR','MINOR','TRIVIAL') DEFAULT 'MINOR',
    category VARCHAR(100),
    test_type ENUM('FUNCTIONAL','REGRESSION','SMOKE','SANITY','PERFORMANCE','SECURITY','USABILITY','ACCESSIBILITY','COMPATIBILITY') DEFAULT 'FUNCTIONAL',
    estimated_time_minutes INT DEFAULT 15,
    version INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    tags JSON,
    ai_generated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (scenario_id) REFERENCES test_scenarios(id) ON DELETE SET NULL,
    FOREIGN KEY (requirement_id) REFERENCES requirements(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_tc_user (user_id),
    INDEX idx_tc_scenario (scenario_id),
    INDEX idx_tc_tcid (tc_id),
    INDEX idx_tc_priority (priority),
    FULLTEXT INDEX idx_tc_fulltext (title, description)
);

-- =============================================
-- TEST CASE STEPS
-- =============================================
CREATE TABLE test_case_steps (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    test_case_id BIGINT NOT NULL,
    step_number INT NOT NULL,
    action TEXT NOT NULL,
    expected_result TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (test_case_id) REFERENCES test_cases(id) ON DELETE CASCADE,
    INDEX idx_steps_testcase (test_case_id)
);

-- =============================================
-- TEST CASE VERSION HISTORY
-- =============================================
CREATE TABLE test_case_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    test_case_id BIGINT NOT NULL,
    version INT NOT NULL,
    snapshot JSON NOT NULL,
    changed_by BIGINT NOT NULL,
    change_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (test_case_id) REFERENCES test_cases(id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by) REFERENCES users(id),
    INDEX idx_versions_testcase (test_case_id)
);

-- =============================================
-- TEST EXECUTIONS
-- =============================================
CREATE TABLE test_executions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    execution_status ENUM('IN_PROGRESS','COMPLETED','ABORTED') DEFAULT 'IN_PROGRESS',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    environment VARCHAR(100),
    build_version VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_execution_user (user_id),
    INDEX idx_execution_status (execution_status)
);

-- =============================================
-- EXECUTION RESULTS
-- =============================================
CREATE TABLE execution_results (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    execution_id BIGINT NOT NULL,
    test_case_id BIGINT NOT NULL,
    status ENUM('PASS','FAIL','BLOCKED','NOT_EXECUTED') DEFAULT 'NOT_EXECUTED',
    notes TEXT,
    executed_at TIMESTAMP,
    execution_time_seconds INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (execution_id) REFERENCES test_executions(id) ON DELETE CASCADE,
    FOREIGN KEY (test_case_id) REFERENCES test_cases(id) ON DELETE CASCADE,
    INDEX idx_result_execution (execution_id),
    INDEX idx_result_testcase (test_case_id),
    INDEX idx_result_status (status)
);

-- =============================================
-- BUG REPORTS
-- =============================================
CREATE TABLE bug_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    execution_result_id BIGINT,
    bug_id VARCHAR(50) NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    steps_to_reproduce TEXT,
    expected_behavior TEXT,
    actual_behavior TEXT,
    severity ENUM('CRITICAL','MAJOR','MINOR','TRIVIAL') DEFAULT 'MINOR',
    priority ENUM('HIGH','MEDIUM','LOW') DEFAULT 'MEDIUM',
    environment TEXT,
    os VARCHAR(100),
    browser VARCHAR(100),
    app_version VARCHAR(100),
    suggested_root_cause TEXT,
    ai_generated BOOLEAN DEFAULT FALSE,
    status ENUM('OPEN','IN_PROGRESS','RESOLVED','CLOSED','DUPLICATE') DEFAULT 'OPEN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (execution_result_id) REFERENCES execution_results(id) ON DELETE SET NULL,
    INDEX idx_bug_user (user_id),
    INDEX idx_bug_severity (severity),
    INDEX idx_bug_status (status),
    FULLTEXT INDEX idx_bug_fulltext (title, description)
);

-- =============================================
-- ATTACHMENTS
-- =============================================
CREATE TABLE attachments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    entity_type ENUM('BUG_REPORT','EXECUTION_RESULT','REQUIREMENT','SCREENSHOT_ANALYSIS') NOT NULL,
    entity_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT,
    mime_type VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_attachment_entity (entity_type, entity_id),
    INDEX idx_attachment_user (user_id)
);

-- =============================================
-- COVERAGE REPORTS
-- =============================================
CREATE TABLE coverage_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    requirement_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    total_scenarios INT DEFAULT 0,
    covered_scenarios INT DEFAULT 0,
    missing_boundary_tests INT DEFAULT 0,
    missing_negative_tests INT DEFAULT 0,
    missing_security_tests INT DEFAULT 0,
    missing_accessibility_tests INT DEFAULT 0,
    missing_compatibility_tests INT DEFAULT 0,
    missing_performance_tests INT DEFAULT 0,
    missing_localization_tests INT DEFAULT 0,
    coverage_percentage DECIMAL(5,2) DEFAULT 0.00,
    ai_suggestions JSON,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (requirement_id) REFERENCES requirements(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_coverage_requirement (requirement_id)
);

-- =============================================
-- SCREENSHOT ANALYSES
-- =============================================
CREATE TABLE screenshot_analyses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    attachment_id BIGINT,
    analysis_result JSON,
    ui_issues_found INT DEFAULT 0,
    bug_draft_generated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (attachment_id) REFERENCES attachments(id) ON DELETE SET NULL,
    INDEX idx_screenshot_user (user_id)
);

-- =============================================
-- AI CONVERSATIONS
-- =============================================
CREATE TABLE ai_conversations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_conv_user (user_id)
);

CREATE TABLE ai_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    conversation_id BIGINT NOT NULL,
    role ENUM('USER','ASSISTANT') NOT NULL,
    content TEXT NOT NULL,
    token_count INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id) ON DELETE CASCADE,
    INDEX idx_msg_conversation (conversation_id)
);

-- =============================================
-- AUDIT LOGS
-- =============================================
CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id BIGINT,
    old_value JSON,
    new_value JSON,
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_audit_user (user_id),
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_action (action),
    INDEX idx_audit_created (created_at)
);

-- =============================================
-- SAMPLE DATA
-- =============================================
INSERT INTO users (username, email, password_hash, full_name, role) VALUES
('demo_tester', 'tester@example.com', '$2a$12$LcVLSvEZ5TuPuHT7FH0.9u9GFqpH7m5oB3V9qo4LzN6Fgb.PL9nZi', 'Demo Tester', 'TESTER');
-- Password: Test@1234
