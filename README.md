# Taiwan ROC Year & School Age (`tw-roc-date`)

A minimalist, offline-first tactile slider converting **Taiwan ROC years (民國)** ↔ **Gregorian years**, **actual vs. nominal age (實歲 / 虛歲)**, and **Taiwan's September 2 school-age cutoff 6-3-3-4 graduation timeline** with one-tap summary copy and parameter sharing.

> **Region scope:** Category (A) region-locked tool for **Taiwan (`TW`)**. UI supports Traditional Chinese (`zh-TW`) and English (`en`), falling back to `en` for other browser locales.
> **Release status:** `v001 · Beta`

## Disclaimer

For local reference only; not official legal, tax, or school-placement advice. School entry and graduation years follow Taiwan's Compulsory Education Act practice (September 1 inclusive / September 2 cutoff for age 6 elementary entry) and the standard 6-3-3-4 track, excluding skipping, deferral, or extended study. All calculations run 100% locally in the browser with zero data upload.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/tw-roc-date/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. Both modes can use their last complete copy offline.

To keep a fixed version, download its offline HTML via Ctrl+S, ⌘S or **? → Download offline HTML**. The saved file never updates itself even when online.

For iPhone and iPad, use Safari’s Share menu and Add to Home Screen. For Android phones and tablets, open Chrome’s menu and choose Install or Add to Home screen.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/smoke.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
