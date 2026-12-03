# SOL-2027 — Kodak's 13-Month × 28-Day Calendar Rebuilt for 2027

![SOL-2027 Swiss Archival Wall Calendar](assets/demo-4-swiss-kodak.jpg)

From **1928 to 1989**, Eastman Kodak ran global payroll, factories, and accounting on the **International Fixed Calendar**: 13 equal 28-day months (`13 × 28 = 364`) plus one timeless **Year Day** (`Dec 31` in 2027 → `Dec 29` IFC).

**Live Explorer (Zero Login, Pure HTML/CSS/Vanilla JS):** https://sol-2027.vercel.app (also available in [Deutsch](https://sol-2027.vercel.app/de) & [Español](https://sol-2027.vercel.app/es))

---

## 3 Receipts That Show Why Gregorian 2027 Breaks

1. **Two New Moons in 31 Days:** Gregorian **August 2027** crams two New Moons into one month (`Aug 2 at 10:06 UTC` & `Aug 31 at 17:42 UTC`), leaving **September 2027** with zero — whereas **2027 has exactly 13 New Moons**, fitting one inside every 28-day IFC month.
2. **Quarterly Drift (`90d` vs `92d`):** Q1 has `90` days while Q3 has `92` days; in `13×28`, every month is four exact 7-day weeks.
3. **Year Day Stops Weekday Drift:** Placing Day 365 outside the 7-day cycle means every calendar date locks to the same perpetual weekday forever.

---

## Included in This Open-Source Repo

- **15-Route Zero-Dependency Web App (`EN / DE / ES`):** Root explorer (`index.html`), `/de`, `/es`, Kodak history dossier (`/kodak`), 13 New Moons ephemeris (`/moons`), Year Day (`/year-day`), and more.
- **Interactive Viral Mechanics:** 13-Month Birthday Converter (`Jul 1 → SOL 14`), **SOL Club Rarity Badge**, **"Compare a Friend" viral mini-loop**, and live **3-Receipt Bug Inspector**.
- **Standalone Libraries (`lib/`):**
  - [`lib/sol-2027-ics.js`](lib/sol-2027-ics.js) — Zero-dependency ES module for `gregorianToIFC()`, 2027 UTC New Moons, and 33-event RFC 5545 `.ics` generation.
  - [`lib/sol2027.py`](lib/sol2027.py) — Zero-dependency Python 3 CLI (`python3 lib/sol2027.py 2027-07-01`).

### Quick Start

```bash
# Run the full 15-route static web app locally
python3 -m http.server 8080

# Or test the CLI converters
python3 lib/sol2027.py 2027-07-01
# -> SOL 14 (Month 07/13, Day 182/365, Perpetual Saturday)
```

---

## Free 10-File Starter Print Kit & Physical Wall Editions

- **Free 10-File Starter Kit (`ZIP`, US Letter + ISO A4 + 32-Event `.ics`):**
  Download directly from [GitHub Releases `v2.0.0`](https://github.com/Iker1211/sol-2027/releases/tag/v2.0.0) or [Gumroad (`$0+`)](https://7622406416853.gumroad.com/l/vaoynm).
- **Print-Shop 35-File 300 DPI Master Bundle (`$15`):** [`36×24`, `24×18`, `18×24`, 14-page Planners & Dark Editions on Gumroad](https://7622406416853.gumroad.com/l/puqgl).
- **Physical 18-Month Wire-O Wall Calendar (`$34.99`):** [Lulu.com](https://www.lulu.com/shop/iker-velez/sol-2027-2028-18-month-fixed-calendar/paperback/product-2m7nrej.html) | **Archival Framed Posters (`$31–$41`):** [Zazzle Store](https://www.zazzle.com/store/projectsol2027).

![SOL-2027 36x24 Linear Wall Planner](assets/demo-2-linear-planner.jpg)

## License

MIT © 2026 [ER Carltz / Project SOL-2027](https://sol-2027.vercel.app)
