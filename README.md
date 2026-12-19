# HLG Rotary Hospital – Consent Manager

An offline-first, mobile-first Progressive Web App (PWA) for managing **OP, IP, OT, and Emergency** patient consents in alignment with **India's Digital Personal Data Protection (DPDP) Act 2023**, built for **Haria L G Rotary Hospital** (*"We Care"*).

- **Languages:** English (`en`), Gujarati (`ગુજરાતી`, `gu`), and Hindi (`हिन्दी`, `hi`)
- **Fonts Bundled Offline:** `Plus Jakarta Sans`, `Noto Sans Gujarati`, `Noto Sans Devanagari`, and `IBM Plex Mono` via `@fontsource` (works offline and renders Gujarati/Hindi conjuncts accurately in generated PDFs)
- **Theme:** Royal/Navy Blue (`#1F2A7C`), Red Accent (`#E31E24`), light & dark modes, adjustable text size
- **Security:** AES-GCM encrypted IndexedDB storage at rest, PBKDF2-SHA256 PIN hashing, SHA-256 tamper-evident consent hashes, hash-chained append-only audit trail, masked mobile/ID numbers, and 5-minute inactivity auto-lock

> **Legal Notice:** Default consent templates are flagged as *"Reviewed by hospital legal: Pending"*. Have Haria L G Rotary Hospital's legal advisor review and mark each template **Approved** before clinical deployment.

---

## 1. Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. On first run, complete the **Onboarding Wizard** (hospital details, default language, optional clearly fictional demo data, and primary Admin account).

If demo data is enabled, test accounts for every role use PIN `1234`:
- `admin` — Admin
- `desk` — Front Desk / Registration
- `nurse` — Nurse
- `doctor` — Doctor
- `dpo` — Data Protection Officer
- `mrd` — Medical Records

---

## 2. Production Build & Deploying as a PWA

```bash
npm run build
npm run preview
```

Deploy the `dist/` folder over **HTTPS** (required for Service Worker, Web Crypto, and Android PWA installation) to any static host or internal hospital intranet server (Nginx, Caddy, Apache, IIS, etc.).

Ensure your server serves:
- `manifest.webmanifest` with `Content-Type: application/manifest+json`
- `sw.js` with `Cache-Control: no-cache`
- SPA fallback to `index.html`

---

## 3. Wrapping into an Android APK

### Option A: PWABuilder (Fastest)
1. Deploy the built PWA to an HTTPS URL.
2. Go to [pwabuilder.com](https://www.pwabuilder.com), enter the URL, and confirm manifest & service worker checks pass (192x192, 512x512, and maskable icons are already configured).
3. Select **Android → Trusted Web Activity (TWA)**, set package name (e.g. `org.hlghospital.consentmanager`), and download the signed `.apk` / `.aab`.

### Option B: Capacitor (Offline Bundled APK)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "HLG Consent" "org.hlghospital.consentmanager" --web-dir=dist
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
Build the APK/AAB inside Android Studio.

---

## 4. Backup & Restore

- Go to **More → Encrypted Backup & Restore**.
- **Export:** Enter a strong passphrase (minimum 6 characters). Downloads an AES-GCM encrypted `.hlgbackup` JSON file containing settings, users, patients, templates, consents, rights requests, breach register, and audit trail.
- **Restore (Admin Only):** Select the `.hlgbackup` file, enter the backup passphrase and your current Admin PIN.
- A dashboard reminder automatically appears every **7 days** after the last backup.

---

## 5. Editing Translations & Consent Templates

- **UI Translations (EN / GU / HI):** Edit the single dictionary file at `src/i18n/dictionary.ts`.
- **Default Consent Templates (17 forms):** Edit `src/data/defaultTemplates.ts` before deployment, OR edit directly inside the running app via **More → Consent Templates** (Admin only). Every edit automatically increments the template version, records version history, and preserves the exact template snapshot on previously signed consents.

---

## 6. Future Hospital REST API / HIMS Sync Contract

All data access flows through a single repository layer (`src/services/repository.ts`). Set **More → Hospital Settings → Sync Server URL** when integrating a hospital-hosted backend. Replace `LocalEncryptedRepository` with a REST implementation supporting:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Authenticate staff user, return short-lived session token & role |
| `GET/POST/PUT` | `/api/v1/patients` | Sync patient registry (`uhid` unique key) |
| `GET/POST/PUT` | `/api/v1/templates` | Fetch/manage versioned consent templates |
| `GET/POST` | `/api/v1/consents` | Store signed consents with SHA-256 hash & `verificationId` |
| `POST` | `/api/v1/consents/:id/withdraw` | Record granular/full consent withdrawal |
| `GET` | `/api/v1/consents/verify/:verificationId` | Verify document hash authenticity |
| `GET/POST/PUT` | `/api/v1/rights-requests` | Manage DPDP data principal rights register |
| `GET/POST/PUT` | `/api/v1/breaches` | Manage DPO breach register |
| `GET/POST` | `/api/v1/audit-logs` | Append-only hash-chained audit trail |
