# Kurogane Heavy Industries / 黒鉄重工
Revision: 0.1.0 | Status: proposed baseline | 2026-12-21

## Mission / 目的
Build a believable fictional Japanese megacorporation with real, isolated security-training applications and a polished bilingual portfolio for a cybersecurity career in Japan. Kagero (陽炎) is a separate operator CLI and knowledge lineage system, not a corporate division.

## Approved direction
- Cinematic Japanese retro-futurism; warm orange phosphor on carbon black.
- Public corporate site polished and credible; intranet and operational systems increasingly technical.
- No physical personal computers or private network details in the fictional interface.
- English/Japanese content; Japanese romaji for new learning project names.
- Preserve the existing live SatGlobe stack. Develop and review prototypes separately; no production edits without approval.
- Real security practice only on owned or explicitly authorized, isolated targets. Clearly distinguish simulations from verified findings.
- Manual editing instructions use nano.

## Existing ecosystem (user-reported; not independently verified)
SatGlobe / Kaguya Link, Minato HQ, Dockyard Maintenance Gateway (Engagement 02), planned AKATSUKI-NET transit/AI grid. Kagero CLI, Markdown scrolls, persistent playbooks and rank progression: 下忍 → 中忍 → 上忍 → 忍頭. Inheritance: 継承.

## Open questions
Current repository tree, deployment boundaries and target addresses require verification before integration; supplied notes disagree on target address. Corporate division codes and fictional history remain proposals, not canon.

## Authority and workflow
This file is the master brief; DESIGN_SYSTEM defines visual tokens, ARCHITECTURE records verified system relationships, ADRs record approved decisions, SESSION_LOG records handoffs, CHANGELOG records shipped changes. Git commits are the history. Human approval precedes production changes.

## Revision 0.3.0 — HTTPS Deployment / HTTPS 配備

### Development checkpoint — December 2026

- Hi-SYS V03-C visual design approved.
- Japanese phosphor orange #E37139 established as the primary visual standard.
- Bilingual EN/JP interface implemented.
- Rotating 3D corporate emblem and breathing neural sphere implemented.
- Dedicated Nginx HTTPS virtual host deployed on Rocky Linux.
- Private Kurogane Root CA established.
- Server certificate and private key correspondence verified.
- Certificate chain and Subject Alternative Names verified.
- Kubernetes Traefik routing conflict investigated and documented as INC-KHI-001.
- Dedicated HTTPS port 8443 established.
- Browser operation confirmed by the operator.
- Existing SatGlobe and AKATSUKI-NET applications remain separate.
- Current authentication and corporate archive data are simulated.

### Outstanding validation / 残作業

- Confirm firewall persistence.
- Complete existing service regression checks.
- Record certificate renewal procedure.

### Next objective / 次の目標

Phase 03 — Corporate Database Architecture / 企業データベース設計.

Develop a real database schema, synthetic corporate records, archive API and automated tests before introducing server-side authentication.

All production integration requires explicit approval.
