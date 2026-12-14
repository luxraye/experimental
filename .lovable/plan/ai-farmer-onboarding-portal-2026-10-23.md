# AI Farmer Onboarding Portal

A new "Onboard farmers" screen where an officer uploads a PDF form, a CSV spreadsheet or a photo of a paper form. The AI reads it and fills in farmer profiles. A confirmation step lets you check and edit every field before the farmer is added. This is a prototype: added farmers show up for the current session only.

## User flow

```text
Upload (PDF / CSV / photo)  ->  AI reads it  ->  Review & edit  ->  Add to farmer list
```

1. **Upload** — drag-and-drop or choose a file. PDFs and photos go to the AI. CSV rows are read directly, and the AI tidies the column names to match LocalGrow's fields.
2. **Reading** — a progress state, then one draft card per farmer found.
3. **Review & confirm** — an editable form for each draft: name, district, village, phone, channel (Web/WhatsApp/USSD), programme, crops, plots, water source, total land held (ha) and actively cultivated (ha). Land utilization updates live as you edit. Fields the AI was unsure about or couldn't find are marked "Check this". Each draft can be accepted, edited or discarded, and there is also "Confirm all".
4. **Added** — confirmed farmers appear on the portfolio and production views for this session, with an audit entry ("Onboarded via AI scan — confirmed by officer").

The screen carries the advisory note: AI extraction is a draft and must be confirmed by a person. Scanning does not certify readiness.

## Where it appears
- New route `/admin/onboard` ("Onboard farmers"), linked from the Admin and Institution menus.
- A downloadable sample CSV template, plus a sample Botswana paper form image for demos.

## Technical details
- Server function (`createServerFn`) uses `@lovable.dev/ai-gateway` with the default vision-capable model on the Responses surface. Images and PDFs are sent as base64 file inputs, and a strict JSON schema describes the farmer drafts, with a per-field confidence value. No API key is needed in code.
- Lovable Cloud is enabled only so server AI calls work. No database tables are created.
- CSV is parsed client-side (papaparse). Unknown headers are mapped to fields by a small AI call, with a simple name-matching fallback.
- Session store: a small React context/zustand-style module in `src/data/onboarded.ts`. It merges with `FARMERS` through a `useFarmers()` helper, so land metrics still come from `src/data/land.ts`.
- Validation with zod (land active ≤ land held, required name/district). File limits: 10 MB, max 50 CSV rows.
- Error handling for credits running out, rate limits and unreadable files, with clear messages. What the user uploaded and edited is kept.
- Gateway errors are handled per the SDK guidance.
