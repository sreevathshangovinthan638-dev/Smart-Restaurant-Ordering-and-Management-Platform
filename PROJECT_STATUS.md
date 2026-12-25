# Sri Annapuri · Smart Restaurant · local validation

**In progress.** [GitHub](https://github.com/sreevathshangovinthan638-dev/Smart-Restaurant-Ordering-and-Management-Platform) · Local execution only · Hosted deployment pending.

Reused the Sri Annapuri Django data models in the existing restaurant repository. The original files on D remain untouched.

## Evidence

4 automated test methods passed locally. PostgreSQL 18 and Vite production build passed. [Browser capture](app/preview.png).

PostgreSQL rollback on insufficient stock, coupon math, bill ownership, PDF generation, reservation conflict, staff transitions, rating, denied role escalation, mocked checkout and amount verification. Edge placed an order.

## Remaining verification and limitations

Live Stripe test-mode round trip, expiry and reconciliation of abandoned payments, second-device QR scan, concurrent load and recommendation quality. Reservations use one shared table per half hour. Category names are copied into dishes. Treat any feature outside the listed checks as unverified. GitHub Actions is configured separately from local validation.

## Resume description

Built a JWT-protected restaurant application with transactional ordering, PDF receipts, inventory checks and content-based menu ranking.
