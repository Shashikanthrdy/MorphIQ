# MorphIQ Implemented Features

## 1. Natural-Language Intent Detection
- Supports 7 core business intents: `TRANSACTION_INVESTIGATION`, `REVENUE_ANALYSIS`, `REVENUE_COMPARISON`, `CUSTOMER_ANALYSIS`, `REPORT_GENERATION`, `PERFORMANCE_ANALYSIS`, and `GENERAL_OVERVIEW`.
- Extracts `status` (`failed`, `successful`, `pending`), `period` (`today`, `yesterday`, `this_week`, `this_month`, `last_month`, `last_30_days`, `last_90_days`), and `domain` entities.
- Enforces confidence thresholds (`>= 0.80` auto-transform, `0.60–0.79` user confirmation, `< 0.60` clarification UI).

## 2. Dynamic Interface Transformation
- Reconfigures widget visibility, ordering, responsive 12-column spans, page title/description, contextual actions, and sidebar navigation emphasis without page reloads.
- Provides `AdaptationExplanation` detailing what changed and why.
- Supports **Back to Previous Workspace** and **Restore Default Workspace**.

## 3. Analytics Dashboard & Interactive Widgets
- **KPI Summary**: Revenue (`₹24,85,600`), Total Transactions (`18,643`), Successful (`17,892`), Failed (`537`), and Pending (`214`) for the 30-day window, with sparklines and timeframe switching. The success rate uses all three settlement states (`96.0%`).
- **Revenue Analytics**: Recharts area comparison chart with custom INR tooltips.
- **Transaction Distribution**: Recharts donut chart with percentages and totals.
- **Recent Transactions**: Search, status filter, date/amount sorting, and Show More pagination.
- **Failed Transactions**: Exact calendar-date filtering for today/yesterday, failure-reason filters, urgent focus, and a guided, locally tracked investigation checklist in the diagnostic modal. Checklist actions are demonstrative and never change a payment.
- **Customer Activity & Performance Overview**: Cohort metrics, engagement bar chart, and progress benchmarks.
- **Report Export Studio**: Generates and downloads real CSV files for Revenue, Transactions, Executive Performance, and Customer Retention.

## 4. Personalization & Feedback
- Per-widget **Pin/Unpin**, **Move Up/Down**, **Hide**, and **Restore** controls.
- Per-widget helpful/not-helpful ratings feed back into that widget's priority for the current intent.
- Post-transformation **Workspace Feedback** (`Very Helpful`, `Helpful`, `Not Helpful`) persisted in `localStorage`.
- Dedicated **Settings & Personalization** page (`PreferencesPage.jsx`) to manage preferences, widget order, interaction history, and reset controls.
- Accessibility preferences include persisted large text, high contrast, and reduced motion (animation off) controls.
- Automatic density responds to screen width and intent; manual comfortable/compact choices remain available.
- Workspace motion also respects the operating system's reduced-motion preference.
- Urgent transaction requests enter an emergency focus layout, move failure diagnostics first, and reduce unrelated dashboard noise.
- Exact terms such as today, yesterday, and this week filter ledger rows by their calendar periods instead of being mislabeled as a rolling 7-day range.
