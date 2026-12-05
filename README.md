# ShopLedger

ShopLedger is a Node.js and Express point-of-sale and khata ledger application for retail and wholesale billing, inventory, customer balances, and GST invoices.

## Requirements

- Node.js 18 or later
- npm

## Run locally

```powershell
npm install
$env:ADMIN_KEY = "replace-with-a-long-random-secret"
npm start
```

The app listens on `http://localhost:3000` by default. Set `PORT` to use another port.

The `ADMIN_KEY` environment variable protects `GET /api/admin/export`. That endpoint returns `403` if the key is not configured. Do not commit real keys or `.env` files.

## Tests

Run the test suite with:

```powershell
npm test
```

## Local data

The app reads and writes its JSON store at `data/db.json`. The checked-in file contains sanitized demo data; back it up before running operations that change it. Replace it with a suitable local or deployment database before using real customer information.
