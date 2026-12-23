
-- KUROGANE HEAVY INDUSTRIES / 黒鉄重工
-- Hi-SYS Corporate Registry
-- Migration 002: Initial Seed Data

USE kurogane_core;

SET NAMES utf8mb4;

START TRANSACTION;

INSERT INTO divisions (code, name_en, name_ja)
VALUES
('CORP', 'Corporate Information Systems', '企業情報基盤'),
('AERO', 'Aerospace Systems', '航空宇宙事業'),
('CITY', 'Urban Infrastructure', '都市交通事業'),
('SEC', 'Cybersecurity Operations', '情報セキュリティ事業'),
('FIN', 'Financial Technology', '金融技術事業'),
('BIO', 'Advanced Biosciences', '先端生命科学事業'),
('ROB', 'Robotics Engineering', 'ロボット工学事業'),
('IND', 'Advanced Heavy Industries', '重工業・先端製造事業');

INSERT INTO systems (
    division_id,
    system_code,
    name,
    description_en,
    description_ja,
    lifecycle_state
)
SELECT
    d.id,
    s.system_code,
    s.system_name,
    s.description_en,
    s.description_ja,
    s.lifecycle_state
FROM (
    SELECT
        'CORP' AS division_code,
        'HISYS' AS system_code,
        'Hi-SYS' AS system_name,
        'Central corporate information system' AS description_en,
        '企業基幹情報システム' AS description_ja,
        'development' AS lifecycle_state

    UNION ALL SELECT
        'AERO', 'SATGLOBE', 'SATGLOBE',
        'Orbital awareness and satellite telemetry',
        '軌道状況認識・衛星テレメトリ管理',
        'operational'

    UNION ALL SELECT
        'CITY', 'AKATSUKI', 'AKATSUKI-NET',
        'Neo-Tokyo autonomous pod transit infrastructure',
        'ネオ東京自律型ポッド交通基盤',
        'development'

    UNION ALL SELECT
        'SEC', 'DATANET', 'DATA-NET',
        'Security operations and infrastructure monitoring',
        '統合セキュリティ監視基盤',
        'development'

    UNION ALL SELECT
        'FIN', 'KANTOPAY', 'KANTOPAY',
        'Synthetic financial payment gateway',
        '金融決済ゲートウェイ',
        'development'

    UNION ALL SELECT
        'FIN', 'SERANO', 'SERANO',
        'Financial information services infrastructure',
        '金融情報サービス基盤',
        'development'

    UNION ALL SELECT
        'BIO', 'GENESIS', 'KOBE-GENESIS',
        'Advanced biosciences and iPSC research information',
        '先端生命科学・iPS細胞研究情報基盤',
        'development'

    UNION ALL SELECT
        'ROB', 'TACHIKOMA', 'TACHIKOMA',
        'Autonomous robotics and machine telemetry',
        '自律型ロボット・機械テレメトリ管理',
        'development'

    UNION ALL SELECT
        'CORP', 'KAGAMI', 'KAGAMI',
        'Enterprise identity and access management',
        '企業認証・アクセス管理基盤',
        'planned'

    UNION ALL SELECT
        'CORP', 'KURAMORI', 'KURAMORI',
        'Protected corporate document repository',
        '企業機密文書保管基盤',
        'planned'

    UNION ALL SELECT
        'IND', 'HAGANE', 'HAGANE',
        'Fictional defense equipment inventory and logistics',
        '架空防衛装備の資産・物流管理',
        'planned'

    UNION ALL SELECT
        'IND', 'TATARA', 'TATARA',
        'Advanced manufacturing and engineering systems',
        '先端製造・技術開発基盤',
        'planned'

    UNION ALL SELECT
        'IND', 'KANAME', 'KANAME',
        'Industrial infrastructure and asset management',
        '産業設備・資産管理基盤',
        'planned'
) AS s
JOIN divisions AS d
    ON d.code = s.division_code;

COMMIT;
