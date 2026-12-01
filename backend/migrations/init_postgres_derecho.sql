-- ============================================================================
-- SCRIPT DE MIGRACIÓN PARA POSTGRESQL / PGADMIN
-- BASE DE DATOS: derecho
-- SISTEMA: Simulador de Juicios Orales y Estrado Judicial
-- ============================================================================

-- 1. Tabla de Expedientes Judiciales (case_files)
CREATE TABLE IF NOT EXISTS case_files (
    id VARCHAR(36) PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size INTEGER NOT NULL,
    page_count INTEGER DEFAULT 1,
    raw_text TEXT,
    extracted_text_by_pages JSONB,
    analysis JSONB,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'UTC')
);

COMMENT ON TABLE case_files IS 'Expedientes judiciales analizados y procesados';
COMMENT ON COLUMN case_files.extracted_text_by_pages IS 'Lista paginada de fragmentos del expediente en JSONB';
COMMENT ON COLUMN case_files.analysis IS 'Estructura procesal extraída: hechos, pruebas, leyes y participantes';

-- 2. Tabla de Sesiones de Simulación de Sala Oral (simulation_sessions)
CREATE TABLE IF NOT EXISTS simulation_sessions (
    id VARCHAR(36) PRIMARY KEY,
    case_file_id VARCHAR(36) NOT NULL,
    user_role VARCHAR(50) NOT NULL,
    current_stage VARCHAR(50) DEFAULT 'introduccion_juez',
    status VARCHAR(50) DEFAULT 'en_curso',
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'UTC'),
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'UTC'),
    CONSTRAINT fk_session_case_file
        FOREIGN KEY (case_file_id)
        REFERENCES case_files (id)
        ON DELETE CASCADE
);

COMMENT ON TABLE simulation_sessions IS 'Sesiones de debate oral y juicio en sala 3D';
COMMENT ON COLUMN simulation_sessions.user_role IS 'Rol asumido por el estudiante (juez, abogado_demandante, abogado_defensor)';

-- 3. Tabla de Intervenciones Procesales en Sala (interventions)
CREATE TABLE IF NOT EXISTS interventions (
    id VARCHAR(36) PRIMARY KEY,
    session_id VARCHAR(36) NOT NULL,
    speaker_role VARCHAR(50) NOT NULL,
    speaker_name VARCHAR(100) NOT NULL,
    stage VARCHAR(50) NOT NULL,
    text TEXT NOT NULL,
    is_user BOOLEAN DEFAULT FALSE,
    model_3d_key VARCHAR(50) DEFAULT 'persona1',
    options JSONB,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'UTC'),
    CONSTRAINT fk_intervention_session
        FOREIGN KEY (session_id)
        REFERENCES simulation_sessions (id)
        ON DELETE CASCADE
);

COMMENT ON TABLE interventions IS 'Transcripción procesal coral de todos los turnos de habla en la sala';

-- 4. Tabla de Decisiones y Respuestas del Estudiante (user_decisions)
CREATE TABLE IF NOT EXISTS user_decisions (
    id VARCHAR(36) PRIMARY KEY,
    session_id VARCHAR(36) NOT NULL,
    stage VARCHAR(50) NOT NULL,
    selected_option_id VARCHAR(100),
    free_text_response TEXT,
    legal_consequence TEXT,
    fidelity_valid BOOLEAN DEFAULT TRUE,
    fidelity_notes TEXT,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'UTC'),
    CONSTRAINT fk_decision_session
        FOREIGN KEY (session_id)
        REFERENCES simulation_sessions (id)
        ON DELETE CASCADE
);

COMMENT ON TABLE user_decisions IS 'Historial exacto de respuestas, alegatos libres y control de fidelidad del alumno';

-- 5. Tabla de Evaluaciones Académicas y Dictamen (academic_evaluations)
CREATE TABLE IF NOT EXISTS academic_evaluations (
    id VARCHAR(36) PRIMARY KEY,
    session_id VARCHAR(36) NOT NULL UNIQUE,
    academic_disclaimer TEXT NOT NULL,
    verdict VARCHAR(200) NOT NULL,
    ruling_summary TEXT NOT NULL,
    score_coherence DOUBLE PRECISION NOT NULL,
    score_fidelity_to_facts DOUBLE PRECISION NOT NULL,
    score_evidence_usage DOUBLE PRECISION NOT NULL,
    final_feedback TEXT NOT NULL,
    strengths JSONB,
    areas_for_improvement JSONB,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT (NOW() AT TIME ZONE 'UTC'),
    CONSTRAINT fk_evaluation_session
        FOREIGN KEY (session_id)
        REFERENCES simulation_sessions (id)
        ON DELETE CASCADE
);

COMMENT ON TABLE academic_evaluations IS 'Rúbricas de calificación pericial y sentencia final motivada';

-- ============================================================================
-- ÍNDICES PARA ALTO RENDIMIENTO EN CONSULTAS Y REPORTES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_sessions_case_file_id ON simulation_sessions(case_file_id);
CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON simulation_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON simulation_sessions(status);
CREATE INDEX IF NOT EXISTS idx_interventions_session_id ON interventions(session_id);
CREATE INDEX IF NOT EXISTS idx_interventions_created_at ON interventions(created_at);
CREATE INDEX IF NOT EXISTS idx_user_decisions_session_id ON user_decisions(session_id);
CREATE INDEX IF NOT EXISTS idx_user_decisions_created_at ON user_decisions(created_at);
CREATE INDEX IF NOT EXISTS idx_evaluations_session_id ON academic_evaluations(session_id);
