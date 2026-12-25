# Sri Annapuri · Smart Restaurant

[GitHub Pages](https://sreevathshangovinthan638-dev.github.io/Smart-Restaurant-Ordering-and-Management-Platform/) · React frontend with a Render API. Pages publishes on pushes to main.

[Live demo](https://sv638-restaurant.vercel.app) · [GitHub](https://github.com/sreevathshangovinthan638-dev/Smart-Restaurant-Ordering-and-Management-Platform) · Verified on 25 December 2026 at 390 px. Use fictional data only. Allow time for a cold start. [Verification](PROJECT_STATUS.md)

Order from a searchable menu, reserve a table and manage service from a staff account.

![Verified local screen](app/preview.png)

## Local setup

Use Python 3.14 and an isolated environment. From the repository root run the following in PowerShell.

```powershell
cd app
python -m venv .venv
.venv/Scripts/Activate.ps1
python -m pip install -r requirements.txt
python -c "import secrets,pathlib; p=pathlib.Path('.privatekey'); p.exists() or p.write_text(secrets.token_hex(48))"
npm ci
python manage.py migrate
python manage.py shell -c "exec(open('seed.py',encoding='utf8').read())"
python manage.py test
npm run build
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8001 --insecure
```

Use Node 24. In another terminal in app run `npm run dev -- --host 127.0.0.1` and visit http://127.0.0.1:5174. The admin site is http://127.0.0.1:8001/admin/. The insecure flag only serves local admin assets during development.

For PostgreSQL create database **restaurant** and set PGUSER, PGPASSWORD, PGHOST and PGPORT before migrating. Tests need database creation rights. Without PGPASSWORD or the local ignored .privatepg file a fresh checkout uses SQLite for evaluation. Never commit keys, database files or uploaded user material. The API uses POST /api/register, POST /api/login and GET or POST /api/work with a bearer token. Access expires after 45 minutes. Sign in again to continue.


## Walkthrough

Register, search for dosa, add it, enter HELLO10 and choose counter payment. Open the PDF bill. With a staff login advance the order twice, then rate it as the buyer. Use the admin site for users, categories, coupons, stock and bookings.

## Architecture

```mermaid
flowchart LR
  React --> Axios --> DRF --> PostgreSQL
  DRF --> JWT
  Admin --> PostgreSQL
```

## Workflow

```mermaid
flowchart TD
  N0["Menu"] --> N1["Cart"] --> N2["Checkout"] --> N3["Kitchen"] --> N4["Bill"] --> N5["Feedback"]
```

## Design and data

Demo menu, inventory, slots and coupons come from seed.py. Staff use Django admin for records and the React dashboard for order progression. Recommendations use character TF-IDF similarity against previously ordered categories. The QR code defaults to the app origin. Set VITE_MENU_URL before building for a reachable URL. A localhost link only works on the same computer.

Cash works without keys. For sandbox checkout set STRIPE_TEST_KEY in the server environment and RETURN_URL to the frontend origin. Use only test mode. Select Verify payment after returning. The server checks paid status, amount and currency. A cancelled checkout can leave stock reserved. No actual payment credentials or transactions were used.


See [project status](PROJECT_STATUS.md) for verification boundaries and remaining work.

## Follow-up verification

Staff can rename categories across dishes and review customer activity and best sellers. Run python manage.py reconcile with STRIPE_TEST_KEY set to check pending test sessions and release stock for confirmed expired checkouts. Schedule this separately if needed. Repeated reconciliation was tested with mocked Stripe responses. Edge tested search, filtering, QR rendering, checkout and PDF download.
