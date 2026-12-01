# Contract-to-complaint: implementation plan

Feature: upload the sale contract, type the parties, describe the dispute in plain words, get a court-ready 民事起诉状 in the existing wizard. Reference output: the lawyer's draft in 程宏诉姚美荣 (房屋买卖合同纠纷, 北京市丰台区人民法院).

## 1. Goal and acceptance

Inputs
1. Contract files: PDF (text or scanned), DOCX, JPG/PNG photos. One to five files.
2. Party details typed by the agent (ID-verified): name, sex, DOB, ID number, 住所地, 送达地址, phone.
3. A free-text description of the dispute. May be a voice transcript with misspelled names.

Output
1. A fully populated `Draft` in the existing wizard, opened at the parties step for review.
2. Preview and .docx export produce a complaint with: 案由, parties with 送达地址, claims with verified amounts, 事实与理由 quoting the contract clauses verbatim, evidence list, 法律依据, correct court.

Acceptance test (golden case, built from the 程宏 facts)
1. Cause resolves to 房屋买卖合同纠纷 and court to 北京市丰台区人民法院 from the property address alone.
2. Four claims: delivery, occupancy fee, penalty, costs.
3. Amounts computed in code and matching the lawyer's draft: 2,750,000 × 15% = 412,500; 14,700 × months from 2026-06-16 to the chosen cut-off date.
4. Facts quote the delivery clause (第五条) and the penalty clause (第六条) verbatim with page numbers.
5. Both parties carry a 送达地址 in the party lines.

## 2. Design decisions

1. Generate into the existing `Draft` model, never into free text. The wizard, compliance panel, preview and .docx export remain the review, edit and export layer. The model fills fields; the lawyer edits.
2. Two model calls. Extract contract facts to structured JSON first; draft the complaint second. The user confirms the extraction before drafting, and drafting can be re-run without re-reading the contract.
3. All model calls run server-side in Vercel Functions under `api/`. The API key never reaches the browser. The static SPA is otherwise unchanged.
4. Model `claude-opus-5-5` for both calls. Thinking is always on for this model, so set `output_config.effort` explicitly: `medium` for extraction, `high` for drafting. Structured output through `client.messages.parse` with `zodOutputFormat`; the Zod schemas live in `src/lib/schema/` and are shared by `api/` and the UI. Enable the server-side refusal fallback (`fallbacks: "default"` with beta `server-side-fallback-2026-07-01`). Cache the stable drafting system prompt (rules plus the 140-entry statute catalogue) with `cache_control`, 1h TTL.
5. Code does arithmetic and lookups, the model does language. Penalty and occupancy fees are computed from extracted components, the court is derived from the property region through `recommendCourt`, statute ids are validated against the catalogue. Mismatches become warnings in the compliance panel.
6. Every extracted fact carries a verbatim quote and a page number, shown in a review table before drafting. The citations API cannot be combined with structured output (400), so quotes are schema fields; phase 2 verifies them against the PDF text layer.
7. Files go to Vercel Blob by client upload to stay under the 4.5 MB function body limit. The function fetches the blob, uploads it to the Anthropic Files API, references it by `file_id`, and deletes both in `finally`. Files under 3 MB may be sent base64 inline instead.
8. The manual wizard stays as it is. Intake is an additional entry point, not a replacement.

## 3. Flow

1. `/generate/intake`: drop files, type parties, paste description, enter the firm's access code.
2. Browser uploads files to Blob through `api/upload`.
3. `POST /api/extract` with blob URLs and the description → `ContractFacts`.
4. Review table: each fact with its quote and page, editable; uncertainties listed.
5. `POST /api/draft` with facts, typed parties, description → `DraftProposal`.
6. `applyProposal` (pure function) builds a `Draft`, saves it to the draft store, navigates to `/generate/:id` at step 1.
7. Existing wizard: parties → court (pre-selected) → case (claims, timeline, facts, evidence, statutes pre-filled) → preview → export.

## 4. Phase 1 work items (pilot)

### A. Server (`api/`)
1. `api/_lib/anthropic.ts`: client, `MODEL = "claude-opus-5-5"`, a `callStructured(schema, system, content, effort)` helper, fallback settings, usage logging (`usage.cache_read_input_tokens` to confirm caching).
2. `api/upload.ts`: `handleUpload` from `@vercel/blob/client`. Allow pdf, docx, jpeg, png; 25 MB per file; five files per request.
3. `api/extract.ts`: input `{ files: [{url, mediaType, name}], description }`. DOCX → text with `mammoth`, sent as a text document block. PDF and images → Files API upload → document or image block. Returns `ContractFacts`. Deletes blobs and files in `finally`.
4. `api/draft.ts`: input `{ facts, parties, description, caseTypeId?, cutoffDate }`. System prompt (cached): SPC complaint structure, drafting rules, the house-sale defaults from `caseTypes.ts`, and the statute catalogue as `id | 法律 | 条 | 标题`. Returns `DraftProposal`.
5. Guards: `X-Access-Code` header checked against `DRAFT_ACCESS_CODE`; Vercel Firewall rate-limit rule on `/api/*`; `maxDuration = 300` with Fluid compute; `vercel.json` rewrite changed to `/((?!api/).*)` so function routes never fall through to `index.html`.
6. Env: `ANTHROPIC_API_KEY`, `BLOB_READ_WRITE_TOKEN`, `DRAFT_ACCESS_CODE` in Vercel; `.env.local` for `vercel dev`.
7. Dependencies: `@anthropic-ai/sdk`, `zod`, `@vercel/blob`, `mammoth`.

### B. Shared schemas (`src/lib/schema/`)
1. `contract.ts` → `ContractFacts`: contractTitle, signedOn, parties[{role: seller|buyer, name, idNumber?, address?, phone?}], property{address, area?, certificateNo?}, price{total, paymentTerms, paidAmount?}, delivery{quote, page, rule}, transfer{quote, page, completedOn?}, penalty{quote, page, rate?, fixedAmount?, trigger}, disputeResolution{quote, page, agreedCourt?, arbitration?}, otherClauses[{title, quote, page}], uncertainties[].
2. `proposal.ts` → `DraftProposal`: caseTypeId (one of the 18), cause, claims[{kind: deliver|money|penalty|occupancy|costs|other, text, amount?, computation?: {base, rate} | {monthly, from, to}}], factsParagraphs[], timeline[{date, title, detail}], evidence[{name, source, purpose}], statuteIds[], propertyRegion{province, city, district}, principalAmount, warnings[].
3. Types in `src/types/index.ts` are inferred from these schemas, not duplicated.

### C. Data model and composition (`src/`)
1. `types/index.ts`: `Party.serviceAddress?`; `Draft.cause?`; `Draft.intake?` holding files[{name, size}], description, facts, proposal, generatedAt, model. Kept for regeneration and audit.
2. `lib/compose.ts`: `partyLine` appends 送达地址 when present; `ComposedDoc.cause`; `docToText` emits the 案由 line. `DocPreview.tsx` and `docxBuild.ts` render it.
3. `lib/jurisdiction.ts`: `resolveRegionByNames(province, city, district)` → codes, tolerant of 市/区/县 suffixes and municipality shapes (北京市 has no separate city level); then `recommendCourt`.
4. `lib/calc.ts`: `monthsBetween`, `occupancyFee(monthly, from, to)`, `verifyClaim(claim)` returning ok or a warning.
5. `lib/intake.ts`: `applyProposal(draft, facts, proposal, parties)` → `Partial<Draft>`. Typed parties win; blanks (address, ID) filled from the contract and flagged. Statute ids not in the catalogue are dropped with a warning. Facts paragraphs joined with blank lines so the existing split works.
6. `data/caseTypes.ts` house-sale: add delivery-withheld claim variants (交付房屋, 房屋占用费, 违约金), timeline hints (过户完成, 交付逾期, 催告), and evidence (不动产权证, 契税完税凭证, 租金市场价证明).
7. `data/statutes.ts`: the catalogue has 民法典 509/577/579/580/585/598 and 民诉法 34, but not 601/603/604 (seller's delivery obligation). Add them, or the model cannot cite them.

### D. UI
1. `pages/generate/Intake.tsx` at `/generate/intake`: `FileDrop` (new, in `components/ui`), description textarea, party quick-form reusing `PartyCard`, access-code field kept in localStorage, cut-off date for the occupancy fee. Buttons: 识别合同 → review table → 生成起诉状草稿.
2. Honest progress states with expected times (上传中, 识别中 30–60 s, 起草中 60–90 s), `AbortController` cancel, error toasts. The fake typing animation stays only for the template path.
3. `StepType.tsx` banner and Home hero CTA linking to intake.
4. `StepParties.tsx`: 送达地址 field.
5. `StepPreview.tsx`: compliance rows 金额核验 and 引用核验 fed by `draft.intake.warnings`.
6. i18n strings in `i18n/dict.ts` (zh and en).
7. Mobile layout checked at phone width, same as the rest of the wizard.

### E. Copy
1. FAQ-03 and the About privacy paragraph: contract files and case facts are sent to the drafting service and to Anthropic's API for processing, are not used for training, and uploaded files are deleted after processing.
2. Pricing and Home copy: name the feature; no change to plan structure yet.

### F. Testing
1. Unit (add `vitest`): schemas, `verifyClaim`, `resolveRegionByNames`, `applyProposal`, compose output with 送达地址 and 案由.
2. Golden run: synthetic 程宏 contract PDF in `test/fixtures/` (the firm has not supplied the real contract; ask for it). `scripts/golden-draft.ts` runs extract and draft against the live API and asserts the §1 checklist. Spends roughly one draft per run.
3. Manual: a text PDF, a scanned PDF, phone photos, one DOCX; the full wizard path to .docx.

### G. Deploy
1. Preview deployment with env vars, Fluid compute on, firewall rule in place; smoke test; promote.

Suggested order: B → A (with a CLI smoke test before any UI) → C → D → E → F → G.

## 5. API usage

| Call | Model | Effort | Input | Output |
|---|---|---|---|---|
| extract | claude-opus-5-5 | medium | document blocks via Files API, description | ContractFacts, `max_tokens` 16000 |
| draft | claude-opus-5-5 | high | cached system prompt, facts, parties, description | DraftProposal, `max_tokens` 16000 |

Per-draft cost at Opus 5.5 rates ($4 in, $20 out, $0.20 cache read per MTok)

| Item | Tokens | Cost |
|---|---|---|
| 15-page contract (PDF pages run 1,500–3,000 tokens each) | 25k–45k in | $0.10–0.18 |
| Drafting input after cache hit | ~15k | ~$0.03 |
| Output plus thinking, both calls | 10k–15k | $0.20–0.30 |
| Total | | about $0.35–0.55 |

Latency: extraction 20–60 s, drafting 40–90 s. Both fit a 300 s `maxDuration`. Extraction uses non-streaming `parse`; drafting streams (phase 2 item 2).

## 6. Phase 2 (after pilot feedback)

1. Done. Quote verification against the file text layer (pdf.js for PDFs, the mammoth text for DOCX): `api/extract` returns `quoteChecks`, corrects quote pages from the PDF, and the review page badges each clause as verified, unverified, no text layer, or edited; unverified or edited quotes become draft warnings.
2. Done. `api/draft` streams the model's JSON as newline-delimited events (`delta`, `done`, `error`) through a `ReadableStream`; the intake page shows the facts paragraphs as they are written (`partialStringArray` in `src/lib/stream.ts`). The Vite dev middleware pipes streamed bodies through.
3. Done. Multi-document intake: each uploaded file carries a user-chosen type (contract, payment voucher, title certificate, deed-tax receipt, other); extraction returns a `documents` entry per file and fills paid amount, transfer date and certificate number from them; the draft lists each uploaded file at the head of the evidence list with its `fileIndex`, and the mapping fills an empty source with 原告持有. The golden run now uploads a transfer slip alongside the contract.
4. Firm house style for party lines (住所地 and 送达地址 on separate lines) as a format option; SPC model text stays the default.
5. Eval set of 5–10 contracts across case types, then prompt tuning against it.
6. Real auth (Supabase Auth) and server-side drafts replacing the demo login; per-user usage metering.

## 7. Risks and open questions

1. Mainland access. The pilot firm is in Beijing. Vercel and the Anthropic API may be slow or unreachable from the mainland. Decide where users sit before building; a mainland-reachable host or proxy for `api/` may be required.
   Decision 2026-10-15: accepted for internal testing. Users sit both in mainland China and abroad at low traffic, and both locations must work. Open risk to revisit before any external launch: measure reachability and latency from the mainland for the site and for `/api/*`, and plan a mainland-reachable host or proxy if either fails.
2. Data handling. Contracts contain ID numbers and now leave the browser. Copy must change (E1); Blob and Files are deleted after processing; ask Anthropic about zero data retention for the firm if required.
3. Scan quality. Stamps, handwriting and photos degrade extraction. Phase 1 caps at 100 pages and reports `uncertainties` instead of guessing.
4. Name mismatches. Transcripts misspell names (程红 vs 程宏). Typed party data wins; the model reports discrepancies in `warnings`.
5. Hallucinated clauses. Mitigated by mandatory quotes with pages and the review table; closed properly by phase 2 item 1.
6. Catalogue coverage. Missing statutes (C7) and the title-transfer bias of the current house-sale template (C6) would otherwise push the model toward the wrong claims.
7. Vercel plan limits. Confirm `maxDuration` and Fluid compute on the current plan before relying on 300 s.

## 8. Effort

| Phase 1 area | Days |
|---|---|
| Server, schemas, prompts (A, B) | 2–3 |
| Data model, compose, export, case-type data (C) | 1 |
| Intake UI and review table (D) | 2 |
| Copy, i18n, deploy config (E, G) | 0.5 |
| Golden test and prompt iteration (F) | 1.5–2 |
| Total | 7–9 |

## 9. Phase 1 setup notes (as implemented)

Local development
1. `pnpm dev` serves the SPA and the `api/` functions together through a Vite middleware (see `devApi` in `vite.config.ts`); the Vercel CLI is not needed.
2. Server-side variables are read from `.env.local` or `.env.development.local` (both gitignored); see `.env.example`. `VITE_`-prefixed names are never used for secrets.
3. `DERUN_MOCK_MODEL=1` answers extract and draft calls with canned fixtures (`api/_lib/mock.ts`) so the UI can be exercised without a key or spend. It is ignored in production.
4. `pnpm test` runs the unit tests and never calls the model. `pnpm test:live` (sets `RUN_LIVE=1`, needs `ANTHROPIC_API_KEY` in the shell) runs the golden test and the schema guard and spends roughly one draft per run.

Vercel
1. Environment variables: `ANTHROPIC_API_KEY`, `DRAFT_ACCESS_CODE` (required in production; the intake page sends it as `X-Access-Code`), optionally `BLOB_READ_WRITE_TOKEN` after attaching a Blob store (enables files above 3 MB through client uploads to `api/upload`).
2. `vercel.json` sets `maxDuration` 300 for `api/**`, bundles the pdf.js cmaps, standard fonts and worker with the functions (`includeFiles`, needed for PDFs whose CJK fonts are not embedded), and excludes `/api/` from the SPA rewrite. Confirm Fluid compute is on for the project so the 300 s limit applies.
3. Add a Firewall rate-limit rule for `/api/*` in the dashboard before sharing the access code.
4. Smoke test on the preview deployment: `GET /api/config` should report `modelConfigured: true` and `accessCodeRequired: true`.

Measured on 2026-10-15 (live golden test, Claude Opus 5.5, fictional DOCX contract plus one transfer slip, three consecutive passes)

| Call | Input tokens | Cached input | Output tokens | Latency | Cost |
|---|---|---|---|---|---|
| extract | ~7.5k | 0 | 2.3k–2.7k | 19–24 s | ~$0.08 |
| draft | ~2.8k | ~34.7k (system prompt) | 4.4k–5.0k | 40–42 s | ~$0.11 |
| per draft | | | | ~65 s | ~$0.19 |

PDF contracts will cost more on the extraction side (page images), so the earlier $0.35–0.55 estimate still stands as the upper range.

Two API limits found on the first live run, both now guarded by tests: at most 16 nullable or union-typed parameters per structured-output schema (`src/lib/schema/unions.test.ts`), and a compiled-grammar size limit (`test/schema-probe.live.test.ts`, runs with a key). Strings in both schemas are therefore required, with an empty string meaning "not in the file"; only amounts, rates, pages and clause objects stay nullable; the unused `keyDates` field was removed. Prompt changes were limited to that wording.

## 10. Sign-in and server-side drafts (Supabase)

Code state: implemented and unit-tested, dormant until the Supabase variables exist. Without them the app runs in local demo mode and the API is gated by `DRAFT_ACCESS_CODE`; with them, sign-in is required and the API accepts only a valid Supabase access token (verified against the project's JWKS in `api/_lib/auth.ts`). Drafts are mirrored per user into the `drafts` table (`src/lib/draftsSync.ts`); profiles are created by trigger. Schema: `supabase/migrations/20261015120000_profiles_and_drafts.sql`.

Production domain: `derunzhisu.com` (registered on Vercel, Vercel nameservers, attached to the project). Sender address for auth mail: `noreply@mail.derunzhisu.com` via Resend; its DNS records live in Vercel DNS.

Project (created 2026-10-15): `derun-legal`, ref `hgpxuvlukfqbzddukotd`, Tokyo (ap-northeast-1), micro compute, in the Pro organisation managed through the Vercel Marketplace. The migration is applied; `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_URL` are set in Vercel (Production and Preview) and in `.env.local`. The Site URL points at local development until production is deployed; switch it to the production domain then.

Human steps, in order
1. Make room for the project: the organization is on the Free plan with its two active projects used. Either upgrade the organization to Pro (US$25/month, which is what "a real database" needs: no auto-pause, backups, support) or pause one of the other projects. Then the project `derun-legal` can be created (region ap-southeast-1, Singapore) and the migration applied.
2. In the Supabase dashboard, Authentication → Providers → Email: keep Email enabled and turn off "Allow new users to sign up" (accounts are invite-only). Authentication → URL configuration: set the Site URL to the production domain and add `http://localhost:5173/**` plus the Vercel preview domain pattern to the redirect list.
3. Invite the firm's users under Authentication → Users → Invite user; each receives an email to set a password.
4. Variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (public), `SUPABASE_URL` (functions) in Vercel for Production and Preview, and in `.env.local` for local work. `DRAFT_ACCESS_CODE` can then be removed.
5. Email templates: done 2026-10-15. Invitation, password reset, login link, confirm email, change email, re-authentication and password-changed are branded 德润智诉 in Chinese (password-changed stays switched off, as shipped).
6. Sender identity: done 2026-10-15. Resend domain `mail.derunzhisu.com` (Tokyo region) is verified; its DKIM, sending CNAMEs and DMARC records are in Vercel DNS; Supabase custom SMTP is enabled with sender `noreply@mail.derunzhisu.com` / 德润智诉, host `smtp.resend.com`, port 465, username `resend`; a password-reset test mail went out through it the same day and Resend shows it delivered from "德润智诉" <noreply@mail.derunzhisu.com>. The Resend key `supabase-auth` is sending-only but covers all Resend domains (the domain was not yet verified when it was created); rotate it to a domain-restricted key when convenient. Original steps, for reference: create a Resend account, add the firm's domain (a subdomain such as `mail.<domain>` is recommended), publish the DNS records Resend lists (DKIM, SPF, MX for bounces) and wait for verification; create an API key with sending access restricted to that domain; in Supabase, Authentication → Emails → SMTP Settings: enable custom SMTP, sender name 德润智诉, sender address `noreply@<verified domain>`, host `smtp.resend.com`, port 465 (or 587 with STARTTLS), username `resend`, password = the Resend API key (pasted by the owner, never stored in the repo); then raise the Auth email rate limit from the default 30 per hour if needed.
7. Self-registration: opened 2026-10-15 at the owner's request ("any email can register for now"). Supabase "Allow new users to sign up" is on, email confirmation stays on, and the login page has a register tab that calls `signUp` with a redirect to `/login`; a confirmed link is greeted with a toast, an expired one with its error. Open risk: anyone on the web can create an account and run drafts (about US$0.11 each) behind only the per-IP rate limit; restrict sign-ups to the firm's email domain or add admin approval before wider exposure.
