# ES Autónomo Quota & IRPF (`es-autonomo-fee`)

**Live App**: https://peterkuo.github.io/es-autonomo-fee/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for self-employed workers (*autónomos*) in **Spain (`ES`)**. Computes your monthly **Seguridad Social** contribution across the official **15-tier real net income (RETA) brackets**, **Tarifa Plana (€80/mo)**, **7% generic deduction** (3% for *societarios*), and **quarterly IRPF** provision (*Modelo 130* 20% advance or 15% / 7% invoice retention).

> **Disclaimer**: For local estimation reference only — not official tax, social security, accounting, or legal advice. Constants reflect Spain's 2025–2026 Seguridad Social RETA 15-tier minimum bases (31.5% in 2026 incl. 0.9% MEI; 31.4% in 2025 incl. 0.8% MEI), national €80 Tarifa Plana, 7% generic deduction, and AEAT Modelo 130 / 15% & 7% withholding rules.

## Features

- **15-Tier RETA Real Income Calculator**: Enter monthly gross revenue (excl. VAT) and deductible business expenses (excl. SS quota). Automatically applies the 7% generic deduction (or 3% for *autónomo societario* in `?`) to find your bracket (Tramo 1–3 Reduced, Tramo 4–15 General) and minimum monthly quota (€205.88–€607.35).
- **Tarifa Plana (€80/mo) Comparison**: Toggle between Standard 15-Tier and Tarifa Plana to immediately see your monthly €80 quota and monthly savings compared to your real-income bracket.
- **Quarterly IRPF & Cash Reserve**: Switch between **Modelo 130 (20% advance)**, **15% B2B invoice retention**, and **7% new autónomo retention**, with estimated monthly net take-home and total quarterly cash reserve (3 months SS + quarterly IRPF).
- **Interactive 15-Tier Ladder Chart**: Pure inline SVG bar chart showing all 15 tramos and the €80 Tarifa Plana reference line; tap any bar to inspect that tramo's net range and min–max quota.
- **100% Local & Offline**: Preferences and inputs stay in browser `localStorage` on your device. Zero runtime external CDN dependencies.
- **Languages**: Supports Spanish (`es`) and English (`en`) UI per `(A)`-class region-specific rules (`ES`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/es-autonomo-fee/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
