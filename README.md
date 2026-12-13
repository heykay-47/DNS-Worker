<div align="center">
  <img src="https://raw.githubusercontent.com/Oppidi/DNS-Worker/main/web/src/assets/dns_worker_cat_eye_logo-256.webp" alt="DNS Worker Logo" width="128">
  <h1>DNS Worker</h1>
  <p>Privacy-First Protective DNS Resolver & DoH / DoT Server & AD Blocker</p>
  <p>Protect your first hop on the internet</p>
  <p align="center">
    English | <a href="README_zh-CN.md">中文 (简体)</a> | <a href="README_zh-TW.md">中文 (正體)</a>
  </p>

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
[![npm: dns-worker](https://img.shields.io/npm/v/dns-worker.svg?logo=npm&color=CB3837)](https://www.npmjs.com/dns-worker)
[![Docker: hugokoo/dns-worker](https://img.shields.io/badge/docker-hugokoo%2Fdns--worker-2496ED.svg?logo=docker)](https://hub.docker.com/r/hugokoo/dns-worker)
[![Platform: Cloudflare Workers](https://img.shields.io/badge/Platform-Cloudflare%20Workers-orange.svg)](https://workers.cloudflare.com/)
[![Runtime: Node.js / Bun](https://img.shields.io/badge/Runtime-Node.js%20%7C%20Bun-green.svg)](https://nodejs.org/)
[![Database: D1 | Turso | File](https://img.shields.io/badge/Database-D1%20%7C%20Turso%20%7C%20File-blue.svg)](https://oppidi.github.io/DNS-Worker/deployment/database/)
[![Security: NIST FIPS 203 PQC](https://img.shields.io/badge/Security-NIST%20FIPS%20203%20PQC-purple.svg)](https://csrc.nist.gov/pubs/fips/203/final)
[![Docs: Astro Starlight](https://img.shields.io/badge/Docs-Astro%20Starlight-blueviolet.svg)](https://oppidi.github.io/DNS-Worker/)
[![Protocols: UDP 53 · DoT / DoQ · DoH (H2/H3)](https://img.shields.io/badge/Protocols-UDP%2053%20%7C%20DoT%20%2F%20DoQ%20%7C%20DoH%20(H2%2FH3)-brightgreen.svg)](https://oppidi.github.io/DNS-Worker/deployment/matrix/)

</div>

---

## 📖 Introduction

**DNS Worker** is a privacy-first protective DNS resolution system with built-in ad & malicious domain blocking, supporting **Dual-Engine Architecture**:

- **☁️ Edge Serverless Mode**: Run on Cloudflare Workers across 300+ edge locations worldwide with D1 database, enjoying zero maintenance and high-availability DoH (HTTP/2 & HTTP/3 compatible).
- **🖥️ Standalone Server Mode (Serverfull)**: Run completely free of Cloudflare on your own VPS, Linux home server, or Windows machine, with native **UDP 53**, **DoT 853** (DoQ compatible with TLS SNI routing for Android Private DNS), and local SQLite.

> 📚 **User Documentation**  
> 👉 [**https://oppidi.github.io/DNS-Worker/**](https://oppidi.github.io/DNS-Worker/)

### Quick Start

#### Deploy to Cloudflare Workers
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/heykay-47/DNS-Worker)

1. Sign in to Cloudflare and connect GitHub. Choose a new name for the deployment copy Cloudflare creates. Keep the Workers Free plan and allow Cloudflare to create the D1 database and SQLite Durable Object. Leave the repository root at its default. Use `npm run deploy` as the deploy command. Wrangler runs the UI build, so the separate build-command field can be blank.
2. Under **Secrets**, supply three **different** random values of at least 32 characters. Use your password manager's generator. `JWT_SECRET` signs sessions, `KEK_v1` protects stored credentials, and `SETUP_TOKEN` authorizes initial administrator registration. Keep a secure copy of all three. Enter these as Worker secrets in the dashboard if the setup form does not show them.
3. Click **Deploy**. The build applies D1 migrations using the `DB` binding before publishing. Open the Worker URL, choose **Sign up**, and enter the value of `SETUP_TOKEN` in the administrator setup field. Save your recovery key and set up a passkey or TOTP. The default user limit is one.
4. Open **Access Points → Manage**. Create a separate Access Point per device, bind it to your profile, and copy its DoH URL under **Setup**. Treat each URL as a password and rotate its token if exposed.

New profiles use the free HaGeZi Pro DoH upstream, have ECS disabled, and keep query logs for one day by default. The profile still applies your rules and rewrites first. When you need to allow a domain blocked by HaGeZi, select the unfiltered **Cloudflare** upstream and add the **HaGeZi Pro** subscription under **Filters**. Confirm its sync completes before switching devices over. Large filter imports can exceed the Workers Free CPU limit. The filtered upstream requires no local list compilation.

**Windows 11.** Under **Settings → Network & internet → Wi-Fi or Ethernet → DNS server assignment → Edit**, choose **Manual** and turn on **IPv4**. For **Preferred DNS**, enter a current A-record address for the Worker hostname shown in **Access Points → Setup**. For **DNS over HTTPS**, select **On (manual template)** and paste the device's full DoH URL. Turn off plaintext fallback and provide an alternate only if you configure it with the same DoH template. Save, generate a DNS lookup, and check **Verify Your Connection** or **Logs**. Update the address if the hostname's A records change.

**Android 17.** Workers accept DoH over HTTPS. Stock Private DNS with a custom provider hostname may expect DoT on port 853, which this deployment cannot serve. On a build with custom-provider DDR available, an existing custom domain attached to the Worker can advertise its DoH endpoint with a priority-1 `SVCB` record at `_dns.dns.example.com`, targeting `dns.example.com.` and parameters `alpn=h2,h3 dohpath="/DEVICE_TOKEN{?dns}"`. Turn on HTTP/3 if advertising it. Set Private DNS to `dns.example.com` and reconnect. [Loophole](https://github.com/eyalm2000/loophole#enable-the-flags) documents a one-time device-side flag setup for builds that need it. It is experimental. A public SVCB record exposes the path to anyone who queries that record. Keep your private device tokens out of DNS. If you accept public access, use a separate unbound or low-privilege Access Point and apply rate limiting before publishing its token. On devices where DDR is unavailable, Chrome's custom Secure DNS provider can use the DoH URL for Chrome traffic.

**Free limits.** Workers Free allows 100,000 requests per day and 10 ms of CPU per invocation. D1 allows 5 million rows read and 100,000 rows written per day across the account and 500 MB per database. Index maintenance, logs, analytics and cleanup count toward these limits. Keep log retention short or disable it for busy profiles. Private mode rejects unverified keys during database outages. Previously verified keys can still fall back to the configured upstream without your local rules or logs. Revocation can take time to reach other Cloudflare locations with cached keys.

If Cloudflare sends you to its repository picker, select this fork in **Workers & Pages → Create → Import a repository**. Keep the Worker name `dns-worker` and set the deploy command to `npm run deploy`. Workers Builds provisions `dns_worker_db` if needed, reuses a database with that name in the same account on retries, and writes its ID only to the build checkout. Use a build token with D1 write access. After the first build, add the three runtime secrets in **Settings → Variables and Secrets**, then open the Worker to finish administrator setup.

See [Cloudflare deploy buttons](https://developers.cloudflare.com/workers/platform/deploy-buttons/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), and [D1 limits](https://developers.cloudflare.com/d1/platform/limits/).

#### Standalone Server via npm
```bash
# Install globally and run
npm install -g dns-worker
dns-worker config init
dns-worker
# Web Dashboard: http://localhost:10080

# Register background service & enable autostart on boot:
#   Linux (systemd): sudo dns-worker service install   (auto-enables boot start & CAP_NET_BIND_SERVICE for ports 53/853)
#   Windows (Admin): dns-worker service install        (creates SYSTEM /sc onstart scheduled task)
# Manage autostart & service:
#   sudo dns-worker service enable | disable | start | stop | restart | status | logs | uninstall
```

> **Runtime Requirements & Bun Auto-Selection:** Requires **Node.js `>= 22.5.0`** or **Bun `>= 1.4.0`** (both require native `node:sqlite`). By default (`--runtime auto`), Serverfull checks if the `bun` command (`>= 1.4.0`) is available in `PATH` and automatically switches to `bun` unless multi-worker clustering (`-w`/`--workers > 1`) is configured. If `bun` is missing from `PATH`, outdated (`< 1.4.0`), or fails to spawn, it transparently falls back to `node`. Force an engine anytime with `--runtime node|bun|auto` or `DNS_WORKER_RUNTIME`.

#### Standalone Server via Docker (Beta)
```bash
# Run container with HTTPS (443), DoT (853), classic DNS (53), and TLS certificates
docker run -d \
  --name dns-worker \
  --restart unless-stopped \
  -p 53:53/udp \
  -p 853:853/tcp \
  -p 80:80/tcp \
  -p 443:443/tcp \
  -v dns_worker_data:/var/lib/dns-worker \
  -v dns_worker_config:/etc/dns-worker \
  -v /etc/letsencrypt:/etc/ssl/dns-worker:ro \
  hugokoo/dns-worker:latest

# Web Dashboard: https://your-domain-or-ip (HTTP on port 80 auto-redirects to HTTPS 443)
```

### Key Highlights
- ⚡ **Full-Stack Protocols**: UDP 53, DoT 853 (DoQ RFC 9250 compatible), DoH (HTTP/2 & HTTP/3 compatible), ECH & DDR (RFC 9460).
- 🔀 **Decoupled Profiles & Access Points**: Create independent DNS policy **Profiles** (rules, blocklists, upstreams) and user-owned **Access Points** (device tokens), bind or switch any Access Point across Profiles on the fly without touching device settings (unbound Access Points safely fall back to `FAIL_OPEN`).
- 🗄️ **Multi-Database Engines**: Easily switch between `D1`, `Turso`, and `File` backends via the `DATABASE_SERVICE` environment variable, eliminating D1 free-tier quota limits.
- 🛡️ **Post-Quantum Zero-Knowledge E2EE**: NIST FIPS 203 **P256-MLKEM768** hybrid lattice cryptography + Hardware Passkeys (WebAuthn).
- 🚀 **Local-First Architecture**: Embedded in-browser WebAssembly SQLite + OPFS for instant 0ms log analytics and charting.
- 🛡️ **Tiered Hybrid Protection & Ad Blocking**: Native compatibility with AdGuard Home syntax (`@@` whitelist hash set exceptions, `$dnsrewrite`, regex pool), dual-state prefix-encoded Bloom filter for millions of blocklist entries, configurable subdomain matching per rule, on-demand single-list sync, and staggered anti-burst pacing.

---

## 🔎 Quick Look

| Analytics & Insights | Destinations Map |
|:---:|:---:|
| ![Analytics](https://raw.githubusercontent.com/Oppidi/DNS-Worker/main/docs/screenshots/dns_worker-stats.webp) | ![Destinations](https://raw.githubusercontent.com/Oppidi/DNS-Worker/main/docs/screenshots/dns_worker-stats_dest.webp) |

| Multi-Access Points & Endpoints | Setup Guide |
|:---:|:---:|
| ![Access Points](https://raw.githubusercontent.com/Oppidi/DNS-Worker/main/docs/screenshots/dns_worker-endpoints.webp) | ![Setup Guide](https://raw.githubusercontent.com/Oppidi/DNS-Worker/main/docs/screenshots/dns_worker-setup.webp) |

| Rules Configuration | Filter Subscriptions |
|:---:|:---:|
| ![Rules](https://raw.githubusercontent.com/Oppidi/DNS-Worker/main/docs/screenshots/dns_worker-rules.webp) | ![Filters](https://raw.githubusercontent.com/Oppidi/DNS-Worker/main/docs/screenshots/dns_worker-filter.webp) |

| Query Logs | Log Detail Inspector |
|:---:|:---:|
| ![Query Logs](https://raw.githubusercontent.com/Oppidi/DNS-Worker/main/docs/screenshots/dns_worker-log.webp) | ![Log Detail](https://raw.githubusercontent.com/Oppidi/DNS-Worker/main/docs/screenshots/dns_worker-log_detail.webp) |

| Mobile Responsive | Mobile Logs |
|:---:|:---:|
| ![Mobile Stats](https://raw.githubusercontent.com/Oppidi/DNS-Worker/main/docs/screenshots/dns_worker-mobile_stats.webp) | ![Mobile Log](https://raw.githubusercontent.com/Oppidi/DNS-Worker/main/docs/screenshots/dns_worker-mobile_log.webp) |

> 💡 For live demonstrations and endpoints setup, visit your Web Dashboard after launch or refer to the [Official Documentation](https://oppidi.github.io/DNS-Worker/).

---

## 💪 Powered and Dependencies

DNS Worker stands on the shoulders of modern open-source infrastructure and cryptography:

- **Compute & Runtime**: [Node.js](https://nodejs.org/) (native `node:sqlite`) / [Bun](https://bun.sh/) (>= 1.4.0) & [Cloudflare Workers](https://workers.cloudflare.com/) + [D1 Database](https://developers.cloudflare.com/d1/) / [Turso Database](https://turso.tech/) (libSQL)
- **User Interface**: [React](https://github.com/facebook/react), [Blueprint](https://github.com/palantir/blueprint) & [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss)
- **Documentation**: [Astro](https://astro.build/) & [Starlight](https://starlight.astro.build/) (lightning-fast, zero-JS static documentation)
- **Cryptography & Storage**: [NIST FIPS 203](https://csrc.nist.gov/pubs/fips/203/final) (ML-KEM-768) & [wa-sqlite](https://github.com/rhashimoto/wa-sqlite) (WASM + OPFS Local-First driver)

---

## 📄 License

Licensed under the [AGPL-3.0](LICENSE) License.

<div align="center">
  <br>
  <b>If DNS Worker helps you protect your DNS security, consider giving it a ⭐</b>
</div>
