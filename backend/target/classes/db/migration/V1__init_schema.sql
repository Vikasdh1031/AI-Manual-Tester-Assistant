-- AI Manual Tester Assistant - Complete Database Schema
-- MySQL 8.0+

CREATE DATABASE IF NOT EXISTS ai_manual_tester CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ai_manual_tester;

-- Users
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('TESTER') NOT NULL DEFAULT 'TESTER',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    reset_token VARCHAR(255),
    reset_token_expiry DATETIME,
    profile_picture_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_username (username)
);

-- Requirements
CREATE TABLE requirements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    raw_content LONGTEXT NOT NULL,
    content_type ENUM('TEXT','PDF','DOCX') NOT NULL DEFAULT 'TEXT',
    original_filename VARCHAR(255),
    file_path VARCHAR(500),
    status ENUM('PENDING','ANALYZED','FAILED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_req_user (user_id),
    INDEX idx_req_status (status)
);

-- Extracted Features from Requirements
CREATE TABLE extracted_features (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    requirement_id BIGINT NOT NULL,
    feature_type ENUM('FEATURE','BUSINESS_RULE','VALIDATION_POINT','DEPENDENCY','RISK','ACCEPTANCE_CRITERIA') NOT NULL,
    title VARCHAR(500) NOT NULL,
    description LONGTEXT,
    priority ENUM('HIGH','MEDIUM','LOW') DEFAULT 'MEDIUM',
    order_index INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (requirement_id) REFERENCES requirements(id) ON DELETE CASCADE,
    INDEX idx_ef_requirement (requirement_id),
    INDEX idx_ef_type (feature_type)
);

-- Test Scenarios
CREATE TABLE test_scenarios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    requirement_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    title VARCHAR(500) NOT NULL,
    description LONGTEXT,
    scenario_type ENUM('FUNCTIONAL','NEGATIVE','BOUNDARY','SECURITY','ACCESSIBILITY','COMPATIBILITY','USABILITY','REGRESSION') NOT NULL,
    priority ENUM('HIGH','MEDIUM','LOW') NOT NULL DEFAULT 'MEDIUM',
    status ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (requirement_id) REFERENCES requirements(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_ts_requirement (requirement_id),
    INDEX idx_ts_user (user_id),
    INDEX idx_ts_type (scenario_type)
);

-- Test Cases
CREATE TABLE test_cases (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    scenario_id BIGINT,
    requirement_id BIGINT,
    test_case_id_display VARCHAR(50) NOT NULL UNIQUE,
    title VARCHAR(500) NOT NULL,
    description LONGTEXT,
    preconditions LONGTEXT,
    expected_result LONGTEXT NOT NULL,
    priority ENUM('CRITICAL','HIGH','MEDIUM','LOW') NOT NULL DEFAULT 'MEDIUM',
    severity ENUM('BLOCKER','CRITICAL','MAJOR','MINOR','TRIVIAL') NOT NULL DEFAULT 'MAJOR',
    category VARCHAR(100),
    type ENUM('FUNCTIONAL','NON_FUNCTIONAL','REGRESSION','SMOKE','SANITY','INTEGRATION','BOUNDARY','NEGATIVE','SECURITY','ACCESSIBILITY','USABILITY','COMPATIBILITY') NOT NULL DEFAULT 'FUNCTIONAL',
    estimated_time_minutes INT DEFAULT 5,
    version INT NOT NULL DEFAULT 1,
    status ENUM('ACTIVE','ARCHIVED','DRAFT') NOT NULL DEFAULT 'ACTIVE',
    tags JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (scenario_id) REFERENCES test_scenarios(id) ON DELETE SET NULL,
    FOREIGN KEY (requirement_id) REFERENCES requirements(id) ON DELETE SET NULL,
    INDEX idx_tc_user (user_id),
    INDEX idx_tc_scenario (scenario_id),
    INDEX idx_tc_priority (priority),
    INDEX idx_tc_type (type),
    INDEX idx_tc_status (status),
    FULLTEXT INDEX ft_tc_title (title)
);

-- Test Case Steps
CREATE TABLE test_case_steps (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    test_case_id BIGINT NOT NULL,
    step_number INT NOT NULL,
    action LONGTEXT NOT NULL,
    test_data TEXT,
    expected_outcome LONGTEXT,
    FOREIGN KEY (test_case_id) REFERENCES test_cases(id) ON DELETE CASCADE,
    INDEX idx_tcs_testcase (test_case_id)
);

-- Test Case Version History
CREATE TABLE test_case_versions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    test_case_id BIGINT NOT NULL,
    version INT NOT NULL,
    snapshot JSON NOT NULL,
    changed_by BIGINT NOT NULL,
    change_note VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (test_case_id) REFERENCES test_cases(id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by) REFERENCES users(id),
    INDEX idx_tcv_testcase (test_case_id)
);

-- Test Executions (runs/sessions)
CREATE TABLE test_executions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    environment VARCHAR(100) DEFAULT 'QA',
    browser VARCHAR(100),
    os VARCHAR(100),
    build_version VARCHAR(100),
    status ENUM('IN_PROGRESS','COMPLETED','ABORTED') NOT NULL DEFAULT 'IN_PROGRESS',
    total_cases INT DEFAULT 0,
    passed INT DEFAULT 0,
    failed INT DEFAULT 0,
    blocked INT DEFAULT 0,
    not_executed INT DEFAULT 0,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_te_user (user_id),
    INDEX idx_te_status (status)
);

-- Test Execution Results (individual case results)
CREATE TABLE test_execution_results (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    execution_id BIGINT NOT NULL,
    test_case_id BIGINT NOT NULL,
    status ENUM('PASS','FAIL','BLOCKED','NOT_EXECUTED') NOT NULL DEFAULT 'NOT_EXECUTED',
    notes LONGTEXT,
    actual_result LONGTEXT,
    execution_time_seconds INT,
    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (execution_id) REFERENCES test_executions(id) ON DELETE CASCADE,
    FOREIGN KEY (test_case_id) REFERENCES test_cases(id),
    INDEX idx_ter_execution (execution_id),
    INDEX idx_ter_testcase (test_case_id),
    INDEX idx_ter_status (status)
);

-- Bug Reports
CREATE TABLE bug_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    execution_result_id BIGINT,
    requirement_id BIGINT,
    bug_id_display VARCHAR(50) NOT NULL UNIQUE,
    title VARCHAR(500) NOT NULL,
    description LONGTEXT NOT NULL,
    steps_to_reproduce LONGTEXT,
    expected_behavior LONGTEXT,
    actual_behavior LONGTEXT,
    severity ENUM('BLOCKER','CRITICAL','MAJOR','MINOR','TRIVIAL') NOT NULL DEFAULT 'MAJOR',
    priority ENUM('CRITICAL','HIGH','MEDIUM','LOW') NOT NULL DEFAULT 'HIGH',
    status ENUM('OPEN','IN_PROGRESS','RESOLVED','CLOSED','WONT_FIX') NOT NULL DEFAULT 'OPEN',
    environment VARCHAR(200),
    browser VARCHAR(100),
    os VARCHAR(100),
    build_version VARCHAR(100),
    suggested_root_cause LONGTEXT,
    user_short_description TEXT,
    user_logs LONGTEXT,
    ai_generated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (execution_result_id) REFERENCES test_execution_results(id) ON DELETE SET NULL,
    FOREIGN KEY (requirement_id) REFERENCES requirements(id) ON DELETE SET NULL,
    INDEX idx_br_user (user_id),
    INDEX idx_br_severity (severity),
    INDEX idx_br_status (status)
);

-- Attachments
CREATE TABLE attachments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    uploaded_by BIGINT NOT NULL,
    entity_type ENUM('BUG_REPORT','EXECUTION_RESULT','REQUIREMENT') NOT NULL,
    entity_id BIGINT NOT NULL,
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    content_type VARCHAR(100),
    file_size BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(id),
    INDEX idx_att_entity (entity_type, entity_id)
);

-- Coverage Reports
CREATE TABLE coverage_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    requirement_id BIGINT NOT NULL,
    total_features INT DEFAULT 0,
    covered_features INT DEFAULT 0,
    coverage_percentage DECIMAL(5,2) DEFAULT 0,
    missing_boundary_tests INT DEFAULT 0,
    missing_negative_tests INT DEFAULT 0,
    missing_security_tests INT DEFAULT 0,
    missing_accessibility_tests INT DEFAULT 0,
    missing_compatibility_tests INT DEFAULT 0,
    suggestions JSON,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (requirement_id) REFERENCES requirements(id) ON DELETE CASCADE,
    INDEX idx_cr_requirement (requirement_id)
);

-- AI Conversations
CREATE TABLE ai_conversations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    context_type ENUM('CHAT','REQUIREMENT_ANALYSIS','TEST_GENERATION','BUG_GENERATION','COVERAGE','SCREENSHOT') NOT NULL DEFAULT 'CHAT',
    context_id BIGINT,
    session_id VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_ai_user (user_id),
    INDEX idx_ai_session (session_id)
);

-- AI Messages
CREATE TABLE ai_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    conversation_id BIGINT NOT NULL,
    role ENUM('USER','ASSISTANT') NOT NULL,
    content LONGTEXT NOT NULL,
    tokens_used INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id) ON DELETE CASCADE,
    INDEX idx_aim_conversation (conversation_id)
);

-- Audit Logs
CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id BIGINT,
    details JSON,
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_al_user (user_id),
    INDEX idx_al_action (action),
    INDEX idx_al_entity (entity_type, entity_id),
    INDEX idx_al_created (created_at)
);

-- Sample Data
INSERT INTO users (username, email, password_hash, full_name, role) VALUES
('vikas', 'vikasdh1031@gmail.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGniMrCMqwf0lXGq5W5bTOBP3Ky', 'Vikas D H', 'TESTER'),
('testuser', 'test@example.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGniMrCMqwf0lXGq5W5bTOBP3Ky', 'Test User', 'TESTER');
-- Default password for both: Test@1234
