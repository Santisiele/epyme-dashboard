# ePyme Dashboard

A lightweight web app to query and visualize payment behavior data from [Caja de Valores ePyme](https://epyme.cajadevalores.com.ar/comportamientodepago), the Argentine registry for Electronic Credit Invoices (Facturas de Crédito Electrónicas MiPyMEs).

Built with the help of [Claude](https://claude.ai) by Anthropic.

## What it does

- Look up any company by CUIT and see their full payment history
- Charts for monthly billed amount and average delay days
- Summary metrics: compliance index, last period amount, 6-month and yearly averages
- **Bulk mode**: paste a list of CUITs and query them all at once, with a progress bar and CSV export
- Mobile responsive

## How it works

The app runs a small Node.js server that acts as a proxy to the Caja de Valores API, bypassing browser CORS restrictions. The frontend is served from the same server — no separate files needed.

## Deploy on Railway

1. Push `server.js` and `package.json` to a GitHub repository
2. Go to [railway.app](https://railway.app) and create a new service from that repo
3. Railway will detect the `package.json` and deploy automatically
4. Your app will be live at the URL Railway assigns

## Local usage

Requires [Node.js](https://nodejs.org).

```bash
node server.js
```

Then open `http://localhost:3001` in your browser. The server serves the dashboard directly — no need to open `dashboard.html` as a file.

## Notes

- Data is public and provided by Caja de Valores (BYMA)
- This tool is intended for internal business use
- No data is stored — every query goes directly to the source
