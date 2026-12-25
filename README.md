# Expense & Mileage Log

A free, browser-only expense + mileage log for freelancers — no account, no build step, no data leaving your browser.

![Expense & Mileage Log screenshot](https://api.microlink.io?url=https%3A%2F%2Fvirabuilds.github.io%2Fexpense-mileage-log%2F&screenshot=true&meta=false&embed=screenshot.url)

- Live demo: https://virabuilds.github.io/expense-mileage-log/
- Repo: https://github.com/ViraBuilds/expense-mileage-log

## What it does & who it's for

Expense & Mileage Log is a single-page tool for freelancers and solopreneurs who need to track business expenses and mileage trips without software bloat. You add entries by hand, see live totals (this month, year-to-date, per category), and export CSV/JSON whenever you want a copy.

## Why it exists

Paid tools like QuickBooks Solopreneur cost about $20/month, and free plans of similar tools often cap receipts or mileage entries. This is a simple, free, manual alternative: no subscription, no entry limits, no vendor lock-in.

## Features

- Expenses: add / edit / delete — date, category (presets + custom), amount, note/payee
- Mileage trips: add / edit / delete — distance × rate with the rate snapshot stored per trip
- Filters: by month, by category, plus search by note
- Totals dashboard: this month's expenses, mileage distance + amount, year-to-date, per-category totals for the selected month
- Settings: currency (£ / $ / €), mileage rate, unit (miles / km), saved in localStorage
- Export: expenses CSV, mileage CSV (proper quoting/escaping), JSON backup export + restore
- Print-friendly summary with a Print button
- Load clearly-labelled fictional sample data; clear all data with confirmation
- Inline validation (amount > 0, distance > 0, date required), responsive down to 390px, accessible labels

## How to use

1. Open the [live demo](https://virabuilds.github.io/expense-mileage-log/), or download the repo and open `index.html` in any browser.
2. Set your currency and mileage rate in Settings.
3. Add expenses and trips — totals update live.
4. Export CSV or a JSON backup regularly.

There is no build step: it's three files (`index.html`, `styles.css`, `app.js`) and plain vanilla JavaScript.

## How it works / privacy

Written in vanilla HTML/CSS/JS. All data lives in your browser's `localStorage` only — nothing is uploaded, there's no account, no server, no tracking, no analytics. Nothing ever leaves the browser unless you export a file yourself.

## Honest limits

- Manual entry only — no bank sync, no receipt OCR.
- Not tax advice. Numbers here are a log, not an accountant.
- Data lives only in this browser's localStorage. Clearing your browser data deletes it — export JSON backups yourself.

## Donate

If this saved you a subscription, donations are appreciated:

- TON: `UQAdlJHWw-2wkhmYEQDVb-bfsNdwKEFfF5T4MtuBSw5GJrdD`
- EVM: `0xf38cAF0757B611fD625cA2c392b24D79025D62c9`

## License

[MIT](LICENSE) © 2026 ViraBuilds
