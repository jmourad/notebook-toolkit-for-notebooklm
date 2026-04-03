# Chrome Web Store Launch Checklist

Last reviewed: 2026-04-02

## Launch status

### Ready in the repo

- [x] Manifest V3 extension with a narrow host scope: `https://notebooklm.google.com/*`
- [x] Core icons available at `16`, `32`, `48`, and `128`
- [x] Localized UI with `es` as default locale and `en` available
- [x] In-product help page and popup
- [x] Privacy policy draft in the repo
- [x] Release packager script: [build-release.ps1](/C:/Users/josem/Documents/Antigravity/NoteBook%20Toolkit%20for%20NotebookLM/build-release.ps1)

### Blocking items before submit

- [ ] Public privacy policy URL hosted outside the extension package
- [ ] Public support URL for store users
- [ ] Chrome Web Store screenshots
- [ ] Small promo tile `440x280`
- [ ] YouTube demo link for the listing assets section
- [ ] Final reviewer-facing privacy justifications for each permission
- [ ] Final store copy in Spanish and English
- [ ] Trusted tester pass before public launch

## Current repo audit

### What is already in good shape

- [manifest.json](/C:/Users/josem/Documents/Antigravity/NoteBook%20Toolkit%20for%20NotebookLM/manifest.json) is already clean and focused on NotebookLM.
- The current version is `1.4.0`.
- The extension requests limited host access instead of broad patterns like `<all_urls>`.
- `_locales` is present and the UI is already translated.
- The main differentiators are clear enough for a store listing:
  - local-first downloads and exports
  - source actions
  - HTML briefing portals
  - open mindmap exports

### What needs work before publication

- The repo only has one store asset right now: [bmc-cover-1600x423.png](/C:/Users/josem/Documents/Antigravity/NoteBook%20Toolkit%20for%20NotebookLM/store-assets/bmc-cover-1600x423.png).
- [privacy.html](/C:/Users/josem/Documents/Antigravity/NoteBook%20Toolkit%20for%20NotebookLM/privacy.html) is only a local draft. The store needs a public privacy policy URL.
- Buy Me a Coffee is fine as a donation destination inside the product, but the store support URL should point to real support documentation or contact, not only donations.
- `debugger` is a powerful permission and will likely attract closer review. Its justification must be very explicit because it is used to print generated HTML into PDF.
- `downloads.open` also needs a clear user-benefit explanation because it opens files only after the user explicitly requests it.

## Production checklist

### 1. Freeze the release scope

- [ ] Confirm the feature set for `1.4.0` and stop adding new surface area.
- [ ] Re-test every critical flow inside a production-like NotebookLM session:
  - batch download
  - batch export
  - briefing portal
  - mindmap export
  - source numbering, sorting, and deletion
- [ ] Verify failure states do not look broken when NotebookLM markup changes.

### 2. Review manifest and permissions

- [ ] Keep the manifest permissions to the minimum needed.
- [ ] Prepare the privacy-tab justifications:
  - `downloads`: save generated and exported files locally
  - `downloads.open`: open generated local files only after user action
  - `debugger`: generate PDF output from a hidden local page for export
  - `storage`: persist local UI state such as prompt throttling
  - host permission `https://notebooklm.google.com/*`: only run inside NotebookLM
- [ ] Declare `No remote code` if that remains true for the final package.
- [ ] Prepare a single-purpose statement:
  - "Add local productivity actions to NotebookLM for exporting, downloading, organizing, and converting visible notebook content."

### 3. Produce the release ZIP

- [ ] Run:

```powershell
.\build-release.ps1
```

- [ ] Upload the generated ZIP from `dist/`.
- [ ] Keep the uploaded package free of non-runtime extras such as generator scripts, store mockups, and local drafts.

### 4. Public URLs

- [ ] Host a public privacy policy page.
- [ ] Host a public support page with:
  - contact email or issue form
  - FAQ
  - known limitations
  - changelog or release notes link
- [ ] Decide whether to expose an official site URL or publisher URL for trust.

### 5. Reviewer preparation

- [ ] Add concise test instructions even if they are technically optional.
- [ ] Explain that the extension works only on NotebookLM pages.
- [ ] If reviewers need a specific NotebookLM setup, provide exact steps and a safe sample notebook workflow.
- [ ] Mention that flashcards and quizzes are intentionally skipped from batch download and portal inclusion.

### 6. Private testing before public launch

- [ ] Publish first with `Private` visibility for trusted testers.
- [ ] Test on at least:
  - one clean Chrome profile
  - one different machine
  - one account with many artifacts
  - one account with sparse data
- [ ] Verify naming, folder layout, ZIP generation, PDF export, and portal opening.

## Store listing and marketing checklist

### Required or practical listing assets

- [ ] Store icon `128x128`
- [ ] At least `1` screenshot, ideally `4-5`
- [ ] Screenshot target: `1280x800`
- [ ] Small promo tile `440x280`
- [ ] YouTube demo video link
- [ ] Optional marquee image `1400x560`

### Recommended screenshot set

- [ ] Screenshot 1: Studio actions overview
- [ ] Screenshot 2: Export modal with notebook and saved notes options
- [ ] Screenshot 3: Briefing portal with local assets
- [ ] Screenshot 4: Mindmap export and interactive portal
- [ ] Screenshot 5: Source numbering and cleanup workflow
- [ ] Follow the bilingual capture guide in [store-assets/cws-screenshot-capture-checklist.md](/C:/Users/josem/Documents/Antigravity/NoteBook%20Toolkit%20for%20NotebookLM/store-assets/cws-screenshot-capture-checklist.md)

### Listing messaging

- [ ] Keep the first sentence utility-first, not feature-dump style.
- [ ] Lead with NotebookLM exports and organization.
- [ ] Mention local-first processing and no dedicated backend.
- [ ] Avoid vague claims like "best", "ultimate", or "AI-powered" unless the feature truly depends on it.

### Support and reputation

- [ ] Reply to reviews quickly once live.
- [ ] Add a lightweight support hub before launch.
- [ ] Keep the in-extension rating prompt subtle and only after real successful actions.
- [ ] Once the listing is live, use the exact Chrome Web Store listing URL for review prompts and marketing links.

## Launch sequence

### Soft launch

- [ ] Submit after private testing passes.
- [ ] Keep deferred publishing enabled if you want time between approval and public release.
- [ ] Monitor the dashboard and publisher email for `Pending review`, `Published`, or `Rejected`.

### Public launch day

- [ ] Switch visibility to `Public` when ready.
- [ ] Publish the support page and privacy page links.
- [ ] Publish the launch post with:
  - what problem it solves
  - top 3 user-visible wins
  - Chrome Web Store install link
  - short demo video

### First week after launch

- [ ] Watch reviews and support requests daily.
- [ ] Fix onboarding confusion fast.
- [ ] Prepare `1.4.1` only for high-signal issues.
- [ ] Do not submit cosmetic-only updates during the first review window unless needed.

## Suggested support URLs

Use Buy Me a Coffee only as a donation link. For the Chrome Web Store support field, prefer one of these:

- a public help page
- a GitHub issues page
- a lightweight support form
- a static support microsite with FAQ + contact

## Notes tied to this repo

- `debugger` is justified by PDF export, but it is the main review-sensitivity point.
- `privacy.html` is a good base, but it still needs to become a public URL.
- `store-assets/` is currently far from complete for a store launch.
- The donation CTA is fine in-product, but support and donations should be separated in the store presence.
