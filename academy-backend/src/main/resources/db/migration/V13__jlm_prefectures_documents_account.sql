-- ============================================================================
-- E-leaders by jlmalumni — inscription overhaul
--   * prefectures (configurable zones, drive course visibility + validation)
--   * required_documents (per-prefecture checklist of papers to provide)
--   * student_documents (uploaded files, reviewed by the coordinator)
--   * users: date of birth, prefecture, account lifecycle, email confirmation code
-- ============================================================================

-- ── Prefectures ─────────────────────────────────────────────────────────────
CREATE TABLE prefectures (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name           VARCHAR(150) NOT NULL,
    name_ar        VARCHAR(150),
    code           VARCHAR(50)  NOT NULL UNIQUE,
    region         VARCHAR(150),
    guide_pdf_path VARCHAR(500),
    is_active      BOOLEAN      NOT NULL DEFAULT TRUE,
    order_index    INTEGER      NOT NULL DEFAULT 0,
    created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_prefectures_is_active ON prefectures(is_active);

-- ── Required documents (per prefecture) ─────────────────────────────────────
CREATE TABLE required_documents (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prefecture_id         UUID NOT NULL REFERENCES prefectures(id) ON DELETE CASCADE,
    label                 VARCHAR(255) NOT NULL,
    label_ar              VARCHAR(255),
    copies                INTEGER NOT NULL DEFAULT 1,
    requires_legalization BOOLEAN NOT NULL DEFAULT FALSE,
    order_index           INTEGER NOT NULL DEFAULT 0,
    is_active             BOOLEAN NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_required_documents_prefecture_id ON required_documents(prefecture_id);

-- ── Student documents (uploaded papers) ─────────────────────────────────────
-- file_path points to a NON-public store; files are streamed only through an
-- authenticated endpoint, never via /files/**.
CREATE TABLE student_documents (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    required_document_id UUID REFERENCES required_documents(id) ON DELETE SET NULL,
    file_path            VARCHAR(500) NOT NULL,
    original_file_name   VARCHAR(255),
    content_type         VARCHAR(100),
    file_size            BIGINT,
    status               VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    review_note          TEXT,
    reviewed_by          UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at          TIMESTAMP,
    created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_student_documents_user_id ON student_documents(user_id);
CREATE INDEX idx_student_documents_status  ON student_documents(status);

-- ── Users: new columns ──────────────────────────────────────────────────────
ALTER TABLE users
    ADD COLUMN date_of_birth                      DATE,
    ADD COLUMN prefecture_id                      UUID REFERENCES prefectures(id) ON DELETE SET NULL,
    ADD COLUMN account_status                     VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    ADD COLUMN email_confirmation_code            VARCHAR(10),
    ADD COLUMN email_confirmation_code_expires_at TIMESTAMP,
    ADD COLUMN email_confirmation_attempts        INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN rejection_reason                    VARCHAR(500);

CREATE INDEX idx_users_account_status ON users(account_status);
CREATE INDEX idx_users_prefecture_id  ON users(prefecture_id);

-- Existing accounts keep working: mark them ACTIVE explicitly (default already does this).
UPDATE users SET account_status = 'ACTIVE' WHERE account_status IS NULL;

-- ============================================================================
-- Seed prefectures from the official "Fiche des documents à fournir"
-- (Nouaceur & Aïn Chock — Casablanca-Settat). Extend this list later.
-- ============================================================================
INSERT INTO prefectures (name, name_ar, code, region, is_active, order_index) VALUES
    ('Nouaceur',  'النواصر', 'NOUACEUR',  'Casablanca-Settat', TRUE, 1),
    ('Aïn Chock', 'عين الشق', 'AIN_CHOCK', 'Casablanca-Settat', TRUE, 2);

-- Nouaceur — required documents
INSERT INTO required_documents (prefecture_id, label, label_ar, copies, requires_legalization, order_index)
SELECT p.id, d.label, d.label_ar, d.copies, d.legal, d.ord
FROM prefectures p
CROSS JOIN (VALUES
    ('Contrat de formation Nouaceur',   'عقد التكوين الخاص بالنواصر',   3, TRUE,  1),
    ('Contrat de formation Stellantis', 'عقد التكوين الخاص بستيلانتيس', 2, TRUE,  2),
    ('Carte nationale d''identité',     'البطاقة الوطنية للتعريف',       3, TRUE,  3),
    ('Photo d''identité',               'صور شمسية',                    3, FALSE, 4),
    ('Engagement',                      'الالتزام',                     1, TRUE,  5),
    ('Certificat de résidence',         'شهادة السكنى',                 1, FALSE, 6)
) AS d(label, label_ar, copies, legal, ord)
WHERE p.code = 'NOUACEUR';

-- Aïn Chock — required documents
INSERT INTO required_documents (prefecture_id, label, label_ar, copies, requires_legalization, order_index)
SELECT p.id, d.label, d.label_ar, d.copies, d.legal, d.ord
FROM prefectures p
CROSS JOIN (VALUES
    ('Contrat de formation Aïn Chock',  'عقد التكوين الخاص بعين الشق',  3, TRUE,  1),
    ('Contrat de formation Stellantis', 'عقد التكوين الخاص بستيلانتيس', 2, TRUE,  2),
    ('Carte nationale d''identité',     'البطاقة الوطنية للتعريف',       3, TRUE,  3),
    ('Photo d''identité',               'صور شمسية',                    3, FALSE, 4),
    ('Engagement',                      'الالتزام',                     1, TRUE,  5),
    ('Certificat de résidence',         'شهادة السكنى',                 1, FALSE, 6)
) AS d(label, label_ar, copies, legal, ord)
WHERE p.code = 'AIN_CHOCK';
