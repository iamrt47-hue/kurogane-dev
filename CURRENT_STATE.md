
# 黒鉄重工 / KUROGANE HEAVY INDUSTRIES

## CURRENT STATE / 現在の状態

Revision: REV.06-F
Checkpoint: 2026-12-24
Environment: Private HTTPS staging
Status: Operational

## Project Mission

Build a realistic Japanese industrial megacorporation
environment serving as an authorized cybersecurity lab,
enterprise development platform and professional portfolio.

Certification objectives:

- CompTIA PenTest+
- OSCP / OSCP+
- Cybersecurity career development in Japan

## Corporate Applications

| System | Function | Status |
|---|---|---|
| EMBLEM.01 | Corporate entrance | Online |
| KAGAMI | Central identity authority | Online |
| Hi-SYS | Enterprise mainframe | Online |
| Hi-SYS CORE | Corporate registry | Running |
| SATGLOBE / KAGUYA | Earth observation | Existing separate deployment |
| AKATSUKI-NET | Intelligent transit | Integration pending |
| DATA-NET | Security operations | Planned |
| KANTOPAY | Financial infrastructure | Integration pending |
| SERANO | Financial API infrastructure | Integration pending |
| KOBE-GENESIS | Biotechnology | Integration pending |
| TACHIKOMA | Robotics | Integration pending |
| KURAMORI | Secure vault | Planned |
| TATARA | CI/CD infrastructure | Planned |
| KANAME | Industrial infrastructure | Planned |
| HAGANE | Fictional inventory and logistics | Planned |

## HTTPS Access Directory

- Corporate:
  https://corp.kurogane.internal:9443/

- Hi-SYS:
  https://corp.kurogane.internal:9443/mainframe/

- KAGAMI:
  https://kagami.kurogane.internal:9443/realms/kurogane/account/

## Infrastructure

Development and staging:

- ASUS workstation
- Ubuntu WSL2
- systemd
- Docker Engine
- Nginx
- Gunicorn
- Python / Flask / Authlib

Target hosting:

- Woven-Target
- Rocky Linux
- Deployment pending isolation and security review

Authorized security testing:

- Kali Linux Chromebook
- Separate security testing environment

## Active Services

| Service | Supervisor | Port |
|---|---|---|
| HTTPS reverse proxy | systemd | 9443 |
| Hi-SYS gateway | systemd | 8095 |
| KAGAMI identity | Docker | 8096 |
| Corporate registry API | Docker | 8094 |
| PostgreSQL | Docker | Internal |
| MariaDB | Docker | Internal |

Published staging ports are bound to loopback.

## Persistence

Systemd:

- khi-gateway.service
- khi-nginx.service

Both enabled for automatic startup.

Docker restart policy:

- kagami-idp-dev: unless-stopped
- kagami-db-dev: unless-stopped
- kurogane-api-dev: unless-stopped
- kurogane-db-dev: unless-stopped

Compose definitions updated and validated.

Complete cold-start recovery remains unverified.

## Identity Infrastructure

- Keycloak 26.8.4
- Realm: kurogane
- Client: hisys-mainframe
- OpenID Connect
- Authorization Code Flow
- PKCE S256
- HTTPS issuer
- Private certificate authority
- Secure application session cookies configured
- Native account console operational

Issuer:

https://kagami.kurogane.internal:9443/realms/kurogane

Centralized global logout remains pending.

## Design Standard

Primary color: #E37139
Background: #000000
Structural copper: #784028
Secondary copper: #71472A
Signal amber: #FF8000

Typography:

- M PLUS 1 Code
- Share Tech Mono

Visual direction:

- Japanese industrial retro-futurism
- Phosphor-orange terminal graphics
- CRT-inspired rendering
- Hard geometric corners
- Rotating KHI and KAGAMI emblems
- Breathing dot-matrix graphics
- Square terminal cursor
- Japanese-first bilingual interfaces
- EN / JP / DUAL language standard

Preserve approved graphics and animations.

## Command Vocabulary

Approved:

- id.scan
- id.auth
- id.manage
- id.clearance
- id.revoke
- sys.scan
- net.scan
- net.connect
- net.disconnect
- data.query

Not all approved commands are implemented.

Navigation semantics:

- home: return to corporate entrance
- exit: terminate Hi-SYS application session
- id.revoke: planned centralized logout

## Verified Milestones

- Private CA and HTTPS certificate trust
- Windows and WSL hostname resolution
- KAGAMI HTTPS discovery
- Employee authentication through KAGAMI
- Corporate HTTPS routing
- Corporate portal HTTP 200
- Unauthenticated session HTTP 401
- Gunicorn supervised by systemd
- Nginx supervised by systemd
- Docker restart policies
- Compose configuration validation

## Outstanding Verification

- Complete HTTPS employee SSO journey
- Authenticated registry queries
- Session navigation and termination
- Automatic recovery after service failures
- Complete WSL cold-start recovery
- Deployment configuration checkpoint in Git

## Remaining Development

REV.06-G:
Custom KAGAMI industrial account interface.

REV.06-H:
Centralized logout and session revocation.

REV.06-I:
Complete approved terminal command vocabulary.

REV.06-J:
Security assessment and least-privilege hardening.

REV.07:
Isolated Woven-Target deployment.

REV.08+:
Additional corporate application integration.

## Security Constraints

- Do not modify live SATGLOBE without approval.
- Do not expose staging services publicly.
- Do not commit passwords or private keys.
- Do not commit client secrets or session databases.
- Do not commit identity database backups.
- Preserve certificate verification.
- Keep vulnerable training workloads isolated.
- Gateway non-root execution remains pending.
- Keep all penetration testing authorized.

## PROJECT.ASTRA

Status: DEFERRED

Upgrade only after the planned enterprise applications
are online, integrated and stable.

Conduct an independent assessment using Astra Pro:

- Enterprise architecture
- Source code quality
- Authentication security
- Network security
- Infrastructure resilience
- Performance optimization
- Visual design
- Maintainability
- Certification alignment

Compare findings against the existing GPT-6.2 baseline.

## Next Action

Complete the REV.06-F Git checkpoint.

Proceed to REV.06-G:
KAGAMI custom industrial account interface.
