# Smart Restaurant Ordering and Management Platform · master implementation guide

[Overview](README.md) · [Architecture](#architecture) · [Setup](#local-setup) · [Checks](#checks) · [Release](#release) · [Source map](#source-map)

Order from a searchable menu, reserve a table and manage service from a staff account.

**Reference revision** [be6f1909](https://github.com/sreevathshangovinthan638-dev/Smart-Restaurant-Ordering-and-Management-Platform/tree/be6f19090d1d382e720c58fccd4874118d6a181a) · React · Vite · Django REST · PostgreSQL

## Reproduce the reference

Use Git and PowerShell in a new directory. The optional detached checkout reproduces the source before this manual was added. Keep the guide open on main. For active development skip the checkout and create a branch.

```powershell
git clone https://github.com/sreevathshangovinthan638-dev/Smart-Restaurant-Ordering-and-Management-Platform.git
cd Smart-Restaurant-Ordering-and-Management-Platform
git checkout --detach be6f19090d1d382e720c58fccd4874118d6a181a
```

Use an isolated environment. Python requirements are not a full dependency lock. Record working versions with `python -m pip freeze`. 

## Implementation order

1. Model dishes, inventory, coupons, orders and lines. Compute totals server-side.
2. Lock stock and validate the coupon in one transaction. Test insufficient stock with no partial order.
3. Add staff progression, owner-only bills, table conflict checks and ratings.

Follow requests from [React](app/main.jsx) through [routing](app/server/urls.py), [authentication](app/core/base.py), [handlers](app/core/views.py) and [models](app/core/models.py).

- Domain models include Food, Order, OrderItem, Booking, Offer, Slot, Coupon, Feedback, Category. Apply migrations in order.
- Use the React request payloads as examples. The workspace dispatches on `action`. Handlers include order, verify, status, bill, rate, book, category, food. Role and project settings restrict availability.
- Request the workspace without credentials and expect HTTP 401. Register a fictional user, log in and repeat with the returned bearer token. Keep tokens out of the repository.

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

## Checks

- [test_checkout_contract](app/core/test_billing.py)
- [test_management](app/core/test_operations.py)
- [test_expiry_once](app/core/test_operations.py)
- [test_order](app/core/tests.py)
- [test_register](app/core/tests.py)
- [test_service](app/core/tests.py)

**Recorded checks** — PostgreSQL rollback on insufficient stock, coupon math, bill ownership, PDF generation, reservation conflict, staff transitions, rating, denied role escalation, mocked checkout and amount verification. Edge placed an order.

**Public smoke test** — Menu search and filter, order, PDF bill and table booking. Repeat at 390 px and compare [desktop](app/preview.png) and [mobile](app/mobile.png) previews. Record the commit, inputs, expected output and actual result.

**Limitations and open checks** — Live Stripe test-mode round trip, expiry and reconciliation of abandoned payments, second-device QR scan, concurrent load and recommendation quality. Reservations use one shared table per half hour. Category names are copied into dishes.

## Release

1. Run the local tests above. [Application CI](.github/workflows/verify-app.yml) and [Pages](.github/workflows/pages.yml) run independently. A successful static deployment alone cannot verify the backend.
2. Build with npm ci and the repository base path in [pages.yml](.github/workflows/pages.yml). For a fork change the base path, VITE_API_URL and menu URL where present. Update allowed origins in Django. Verify /healthz and sign-in.
3. Follow [deployment settings](DEPLOYMENT.md). Replace original account names and service addresses in a fork. Keep secrets outside Git and use fictional inputs only.
4. Open [the demo](https://sreevathshangovinthan638-dev.github.io/Smart-Restaurant-Ordering-and-Management-Platform/) and repeat the walkthrough. If a release fails, redeploy the last passing revision and compatible configuration. Back up data before migrations. Code rollback alone cannot undo database changes.

## Passkey pilot

The [private Worker implementation](cloudflare/passkey-pilot/README.md) was tested separately on 27 December 2026 using virtual authenticators and a fictional account. The D1 snapshot was refreshed to 142 application and Django rows. It does not continuously synchronize. The public UI still uses Django authentication. Keep Render active until feature and recovery parity are established.

## Storage and migration

Cloudflare D1 `sv638-restaurant` contains a 25 December 2026 snapshot of 120 rows from Render PostgreSQL excluding active sessions. It does not receive live writes. Recreate locally without production data or cloud credentials.

Keep PostgreSQL active until a replacement supports access controls, atomic writes and concurrency. Compare a separate copy and reconcile new writes at cutover.

## Troubleshooting

For a blank page check the repository base path and JS response. For failed login check the API origin, CORS, migrations and token age. For missing demo data check the selected database.

## Source map

Keep the following tracked files in their relative locations.

- [.github/workflows/pages.yml](.github/workflows/pages.yml)
- [.github/workflows/verify-app.yml](.github/workflows/verify-app.yml)
- [app/.dockerignore](app/.dockerignore)
- [app/.gitignore](app/.gitignore)
- [app/.vercelignore](app/.vercelignore)
- [app/Dockerfile](app/Dockerfile)
- [app/core/__init__.py](app/core/__init__.py)
- [app/core/admin.py](app/core/admin.py)
- [app/core/apps.py](app/core/apps.py)
- [app/core/base.py](app/core/base.py)
- [app/core/management/commands/reconcile.py](app/core/management/commands/reconcile.py)
- [app/core/migrations/0001_initial.py](app/core/migrations/0001_initial.py)
- [app/core/migrations/__init__.py](app/core/migrations/__init__.py)
- [app/core/models.py](app/core/models.py)
- [app/core/test_billing.py](app/core/test_billing.py)
- [app/core/test_operations.py](app/core/test_operations.py)
- [app/core/tests.py](app/core/tests.py)
- [app/core/views.py](app/core/views.py)
- [app/index.html](app/index.html)
- [app/main.jsx](app/main.jsx)
- [app/manage.py](app/manage.py)
- [app/package-lock.json](app/package-lock.json)
- [app/package.json](app/package.json)
- [app/requirements.txt](app/requirements.txt)
- [app/seed.py](app/seed.py)
- [app/server/__init__.py](app/server/__init__.py)
- [app/server/asgi.py](app/server/asgi.py)
- [app/server/settings.py](app/server/settings.py)
- [app/server/urls.py](app/server/urls.py)
- [app/server/wsgi.py](app/server/wsgi.py)
- [app/start.sh](app/start.sh)
- [app/theme.css](app/theme.css)
- [app/vercel.json](app/vercel.json)
- [app/vite.config.js](app/vite.config.js)
