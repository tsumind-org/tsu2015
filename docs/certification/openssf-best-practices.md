# OpenSSF Best Practices - Tsu 2015

Hồ sơ tự chứng nhận mức *passing* trên [bestpractices.dev](https://www.bestpractices.dev/), theo `.standards/docs/CERTIFICATION.md`. Dữ liệu để điền:
[`openssf-best-practices.json`](openssf-best-practices.json).

- **Trạng thái**: đạt *passing* ngày 24/12/2026, hồ sơ [18666](https://www.bestpractices.dev/projects/18666). Câu trả lời nào không còn đúng thì sửa cả ở đây và trên trang.

| Tiêu chí | Trả lời | Bằng chứng |
| --- | --- | --- |
| `description_good` | Met | README.md says what the project is, with an English summary: https://github.com/tsumind-org/tsu2015/blob/main/README.md#english |
| `interact` | Met | README.md explains how to run it, CONTRIBUTING.md how to report bugs and contribute: https://github.com/tsumind-org/tsu2015/blob/main/CONTRIBUTING.md#english |
| `contribution` | Met | CONTRIBUTING.md describes the pull request process: https://github.com/tsumind-org/tsu2015/blob/main/CONTRIBUTING.md#english |
| `contribution_requirements` | Met | CONTRIBUTING.md lists the requirements (tests with every behaviour change, all checks passing, changelog, licensing of third-party content): https://github.com/tsumind-org/tsu2015/blob/main/CONTRIBUTING.md#english |
| `floss_license` | Met | GNU AGPL-3.0-only: https://github.com/tsumind-org/tsu2015/blob/main/LICENSE |
| `floss_license_osi` | Met | AGPL-3.0 is approved by the OSI. |
| `license_location` | Met | LICENSE at the repository root: https://github.com/tsumind-org/tsu2015/blob/main/LICENSE |
| `documentation_basics` | Met | README.md covers install, run and content editing; docs/ARCHITECTURE.md covers the design: https://github.com/tsumind-org/tsu2015/blob/main/docs/ARCHITECTURE.md |
| `documentation_interface` | Met | The external interface is the website plus three read-only endpoints (/api/health, /api/stats, /api/live), implemented and commented in src/worker/index.ts; the architecture is in docs/ARCHITECTURE.md: https://github.com/tsumind-org/tsu2015/blob/main/src/worker/index.ts |
| `sites_https` | Met | https://2015.tsumind.com is HTTPS only (HTTP redirects, HSTS); the repository is on GitHub over HTTPS. |
| `discussion` | Met | GitHub Issues and pull requests are public, searchable and addressable by URL: https://github.com/tsumind-org/tsu2015/issues |
| `english` | Met | README.md, CONTRIBUTING.md and SECURITY.md have English sections and reports in English are accepted: https://github.com/tsumind-org/tsu2015/blob/main/SECURITY.md#english |
| `maintained` | Met | Actively maintained, latest release v1.1.1 on 2026-12-24: https://github.com/tsumind-org/tsu2015/releases |
| `repo_public` | Met | Public git repository: https://github.com/tsumind-org/tsu2015 |
| `repo_track` | Met | git records who changed what and when: https://github.com/tsumind-org/tsu2015/commits/main |
| `repo_interim` | Met | Changes between releases are pushed to public branches and merged through pull requests: https://github.com/tsumind-org/tsu2015/pulls?q=is%3Apr |
| `repo_distributed` | Met | git. |
| `version_unique` | Met | Each release has a unique version in package.json and a git tag: https://github.com/tsumind-org/tsu2015/releases |
| `version_semver` | Met | Semantic Versioning, stated in CHANGELOG.md: https://github.com/tsumind-org/tsu2015/blob/main/CHANGELOG.md |
| `version_tags` | Met | Annotated git tags vX.Y.Z: https://github.com/tsumind-org/tsu2015/tags |
| `release_notes` | Met | CHANGELOG.md has human-readable notes for every version, repeated in GitHub Releases: https://github.com/tsumind-org/tsu2015/blob/main/CHANGELOG.md |
| `release_notes_vulns` | N/A | No release fixed a vulnerability with a CVE or similar identifier. |
| `report_process` | Met | Bugs are reported through GitHub Issues, described in CONTRIBUTING.md: https://github.com/tsumind-org/tsu2015/blob/main/CONTRIBUTING.md#english |
| `report_tracker` | Met | GitHub Issues: https://github.com/tsumind-org/tsu2015/issues |
| `report_responses` | Met | No external bug report has been received yet. |
| `enhancement_responses` | Met | No external enhancement request has been received yet. |
| `report_archive` | Met | GitHub Issues are public and searchable: https://github.com/tsumind-org/tsu2015/issues?q=is%3Aissue |
| `vulnerability_report_process` | Met | SECURITY.md: https://github.com/tsumind-org/tsu2015/blob/main/SECURITY.md#english |
| `vulnerability_report_private` | Met | Email security@tsumind.com or GitHub private vulnerability reporting (enabled): https://github.com/tsumind-org/tsu2015/security/advisories/new |
| `vulnerability_report_response` | Met | No vulnerability report has been received. SECURITY.md commits to a reply within 72 hours. |
| `build` | Met | npm run build produces the whole site; CI runs it on every pull request: https://github.com/tsumind-org/tsu2015/blob/main/package.json |
| `build_common_tools` | Met | npm, Astro, TypeScript (tsx). |
| `build_floss_tools` | Met | Node.js, npm, Astro, TypeScript and Wrangler are FLOSS. |
| `test` | Met | Vitest unit tests, Vitest tests inside the Workers runtime, and Playwright end-to-end tests: https://github.com/tsumind-org/tsu2015/tree/main/tests |
| `test_invocation` | Met | npm test, npm run test:worker and npm run test:e2e, documented in README.md: https://github.com/tsumind-org/tsu2015/blob/main/README.md |
| `test_most` | Met | End-to-end tests open every public page (including axe accessibility checks) in Chromium, Firefox and WebKit; the API, WebSocket, rate limits and data migrations are tested in the Workers runtime. |
| `test_continuous_integration` | Met | GitHub Actions runs every suite on each pull request and push to main: https://github.com/tsumind-org/tsu2015/actions/workflows/ci.yml |
| `test_policy` | Met | CONTRIBUTING.md: behaviour changes must come with automated tests in the same pull request: https://github.com/tsumind-org/tsu2015/blob/main/CONTRIBUTING.md#english |
| `tests_are_added` | Met | Pull request #20 rewrote the Worker and added its tests in the same change: https://github.com/tsumind-org/tsu2015/pull/20 |
| `tests_documented_added` | Met | Stated in CONTRIBUTING.md: https://github.com/tsumind-org/tsu2015/blob/main/CONTRIBUTING.md#english |
| `warnings` | Met | TypeScript in the strictest configuration, astro check, html-validate and Semgrep run in CI: https://github.com/tsumind-org/tsu2015/blob/main/.github/workflows/ci.yml |
| `warnings_fixed` | Met | astro check reports 0 errors and 0 warnings; html-validate and Semgrep report no findings. |
| `warnings_strict` | Met | tsconfig.json extends the strictest Astro preset, and any Semgrep finding fails CI: https://github.com/tsumind-org/tsu2015/blob/main/tsconfig.json |
| `know_secure_design` | Met | The threat model documents least privilege, limited attack surface and strict browser policies: https://github.com/tsumind-org/tsu2015/blob/main/docs/THREAT_MODEL.md |
| `know_common_errors` | Met | docs/THREAT_MODEL.md lists the relevant classes (XSS, resource exhaustion, cross-site WebSocket use, cache poisoning, supply chain) with a countermeasure for each: https://github.com/tsumind-org/tsu2015/blob/main/docs/THREAT_MODEL.md |
| `crypto_published` | Met | Only HMAC-SHA-256, through the Web Crypto API: https://github.com/tsumind-org/tsu2015/blob/main/src/worker/bam-ip.ts |
| `crypto_call` | Met | Uses the Web Crypto API of the runtime; nothing is reimplemented: https://github.com/tsumind-org/tsu2015/blob/main/src/worker/bam-ip.ts |
| `crypto_floss` | Met | Web Crypto is implemented by FLOSS runtimes (workerd, Node.js). |
| `crypto_keylength` | Met | The HMAC key is 256 random bits: https://github.com/tsumind-org/tsu2015/blob/main/scripts/trien-khai.mjs |
| `crypto_working` | Met | No broken algorithm is used, only HMAC-SHA-256. |
| `crypto_weaknesses` | Met | No SHA-1, MD5 or similar, only HMAC-SHA-256. |
| `crypto_pfs` | N/A | The project implements no key agreement protocol; TLS is provided by Cloudflare. |
| `crypto_password_storage` | N/A | The project has no accounts and stores no passwords. |
| `crypto_random` | Met | The key comes from the Node.js CSPRNG (crypto.randomBytes): https://github.com/tsumind-org/tsu2015/blob/main/scripts/trien-khai.mjs |
| `delivery_mitm` | Met | The site and the source are delivered over HTTPS only. |
| `delivery_unsigned` | Met | Tools downloaded in CI come over HTTPS and are checked against SHA-256 values stored in the repository: https://github.com/tsumind-org/tsu2015/blob/main/.github/workflows/ci.yml |
| `vulnerabilities_fixed_60_days` | Met | No known unpatched vulnerability of medium or higher severity (npm audit, OSV-Scanner and Dependabot, checked 2026-12-24). |
| `vulnerabilities_critical_fixed` | Met | None reported. SECURITY.md commits to fixing critical issues within 7 days: https://github.com/tsumind-org/tsu2015/blob/main/SECURITY.md#english |
| `no_leaked_credentials` | Met | gitleaks scans the full history in CI; GitHub secret scanning with push protection is on: https://github.com/tsumind-org/tsu2015/blob/main/.github/workflows/ci.yml |
| `static_analysis` | Met | CodeQL and Semgrep: https://github.com/tsumind-org/tsu2015/blob/main/.github/workflows/ci.yml |
| `static_analysis_common_vulnerabilities` | Met | CodeQL security queries and the Semgrep OWASP Top Ten rules. |
| `static_analysis_fixed` | Met | No open medium or higher finding from CodeQL or Semgrep. |
| `static_analysis_often` | Met | CodeQL and Semgrep run on every pull request and push to main. |
| `dynamic_analysis` | Met | OWASP ZAP active scan was run before release 1.0.0; results are in docs/NGHIEM_THU.md: https://github.com/tsumind-org/tsu2015/blob/main/docs/NGHIEM_THU.md |
| `dynamic_analysis_unsafe` | N/A | All code is TypeScript and JavaScript, which are memory safe. |
| `dynamic_analysis_enable_assertions` | Unmet | The scan ran against the normal production build, without extra run-time assertions. |
| `dynamic_analysis_fixed` | Met | ZAP reported no finding of low or higher severity. |
