# Smart Restaurant Ordering and Management Platform · verification

[Live demo](https://sv638-restaurant.vercel.app) · [GitHub](https://github.com/sreevathshangovinthan638-dev/Smart-Restaurant-Ordering-and-Management-Platform) · Verified on 25 December 2026 at 390 px. Use fictional data only. Allow time for a cold start.

Menu search and filter, order, PDF bill and table booking. JWT login, anonymous rejection and CORS passed. [Hosting guide](DEPLOYMENT.md)

Reused the Smart Restaurant Ordering and Management Platform Django data models in the existing restaurant repository. The original files on D remain untouched.

## Evidence

6 automated test methods passed locally. PostgreSQL 18 and Vite production build passed. [Browser capture](app/preview.png).

PostgreSQL rollback on insufficient stock, coupon math, bill ownership, PDF generation, reservation conflict, staff transitions, rating, denied role escalation, mocked checkout and amount verification. Edge placed an order.

## Remaining verification and limitations

Live Stripe test-mode round trip, scheduled reconciliation in a hosted environment, second-device QR scan, concurrent load and recommendation quality. Reservations use one shared table per half hour. Category names are copied into dishes. Treat any feature outside the listed checks as unverified. GitHub Actions is configured separately from local validation.

## Resume description

Built a JWT-protected restaurant application with transactional ordering, PDF receipts, inventory checks and content-based menu ranking.

## Follow-up verification

Staff can rename categories across dishes and review customer activity and best sellers. Run python manage.py reconcile with STRIPE_TEST_KEY set to check pending test sessions and release stock for confirmed expired checkouts. Schedule this separately if needed. Repeated reconciliation was tested with mocked Stripe responses. Edge tested search, filtering, QR rendering, checkout and PDF download.

