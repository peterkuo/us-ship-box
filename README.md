# DIM Weight Checker (`us-ship-box`)

> **Beta (`v001 · Beta`) · US Region (`US`)** — Live web app: [https://peterkuo.github.io/us-ship-box/](https://peterkuo.github.io/us-ship-box/) · Directory: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)

A fast, 100% offline US shipping dimensional weight (DIM) surcharge detector and USPS Priority Mail Flat Rate box fit checker for phones, tablets, and desktops.

## What it checks

- **Carrier DIM Weight (`÷139` / `÷166`)**: Rounds fractional outer inches up to the next whole inch, calculates cubic size, and compares actual scale weight against dimensional weight (`Math.ceil(L × W × H / divisor)`).
- **USPS `1,728 in³` Exemption**: Automatically flags packages ≤ `1,728 in³` (1 cubic foot) as exempt from USPS DIM pricing.
- **USPS Priority Mail Flat Rate Fit**: Tests item dimensions across all 3D rotations against official USPS interior dimensions (Small, Medium Top-Load, Medium Side-Load, Large boxes, plus approximate Padded Flat Rate Envelope check, up to 70 lb domestic).
- **Share & Deep Link**: Copy a plain-text breakdown and URL hash (`#l=…&w=…&h=…&wt=…&div=…`) without uploading anything.

*Local estimate only — not official carrier billing or legal/tax advice. Based on 2026 USPS DMM / Notice 123 (Oct 2026 peak reference) and published UPS/FedEx DIM divisors (139 / 166).*

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/us-ship-box/`. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

- Browser tabs check for updates automatically on open/reload.
- Installed home-screen apps update manually via **? → Check for updates and install**.
- Press `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a portable single-file copy (`offline.html`).

## Development

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author & License

Created by **TaiOne** · [MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
