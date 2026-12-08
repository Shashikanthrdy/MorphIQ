# MorphIQ — An Intent-Adaptive Workspace

> **Hackathon Problem Statement:** `SNH-WD-02: WebMorph – Interfaces That Reconfigure Around User Intent`

## 1. Project Overview
**MorphIQ** is an intelligent, client-side business analytics workspace built with React, Vite, and Tailwind CSS v4. Instead of forcing users to hunt through static dashboards and menus, MorphIQ interprets natural-language objectives and dynamically restructures its interface—reordering and filtering widgets, adapting sidebar navigation, updating page hierarchy, and learning from ongoing interactions and feedback.

## 2. Problem Being Solved
Enterprise analytics dashboards are typically rigid: every user sees the same layout regardless of whether they are investigating failed payments, comparing monthly revenue, auditing customer churn, or exporting executive reports. This creates cognitive overload and slow time-to-insight.

## 3. Proposed Solution
MorphIQ introduces a deterministic, three-stage adaptive pipeline:
1. **Intent Detection (`intentEngine.js`)**: Normalizes and tokenizes natural-language objectives, extracts entities (`status`, `period`, `domain`), scores 7 supported intents with conflict penalties, and enforces confidence thresholds (`>= 0.80` auto-execute, `0.60–0.79` confirmation, `< 0.60` clarification).
2. **UI Transformation (`uiTransformationEngine.js`)**: Maps confirmed intents to configuration-driven workspace presets (`adaptiveWorkspacePresets.js`) and resolves independent widgets from `widgetRegistry.js`, updating widget visibility, priority order, layout spans, page titles, recommended navigation, and contextual actions.
3. **Personalization & Learning (`personalizationEngine.js`)**: Tracks widget interactions, pinning, hiding, reordering, intent frequency, and workspace feedback in `localStorage` to compute deterministic preference scores and explainable workflow adaptations.

## 4. Core Features (Implemented)
- **Natural-Language Intent Command Bar** with suggested prompts, entity extraction, confidence scoring, and ambiguity clarification.
- **Dynamic Dashboard Restructuring** across 7 intent modes (`TRANSACTION_INVESTIGATION`, `REVENUE_ANALYSIS`, `REVENUE_COMPARISON`, `CUSTOMER_ANALYSIS`, `REPORT_GENERATION`, `PERFORMANCE_ANALYSIS`, `GENERAL_OVERVIEW`).
- **Adaptive Sidebar Navigation** that highlights recommended sections for the active objective while preserving access to all sections.
- **Interactive Analytics Widgets**: KPI Summary cards with sparklines, Revenue Analytics comparison chart, Transaction Distribution donut chart, searchable/sortable Recent Transactions ledger, Failed Transactions diagnostic modal, Customer Activity, Performance Overview, Notifications feed, and CSV Report Export Studio.
- **Urgency and Accessibility Adaptation**: Recognizes urgent transaction investigations and prioritizes failure diagnostics; provides persistent large-text and high-contrast settings, plus reduced-motion controls.
- **Real Report Downloads**: Executive performance, failed-transaction audit, and customer-retention exports are generated as CSV files from the displayed analytics data.
- **Responsive Loading**: Route pages and dashboard widgets load on demand, with loading fallbacks to reduce the initial JavaScript bundle.
- **Personalization & Feedback Loop**: Per-widget Pin/Unpin, Move Up/Down, Hide/Restore, workspace usefulness feedback (`Very Helpful`, `Helpful`, `Not Helpful`), explainable adaptation banner, **Back to Previous Workspace**, and **Restore Default Workspace**.
- **Persistent Preferences**: All user preferences, intent history, and personalization data persist in `localStorage` with graceful fallback for corrupted or missing entries.

## 5. Technology Stack
- **Frontend**: React 19, Vite 8, JavaScript (ES Modules)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons**: Lucide React
- **Charts**: Recharts
- **Animations**: Framer Motion
- **State & Persistence**: React Context API + `localStorage`

## 6. System Architecture
```text
User Input (IntentBar)
  │
  ▼
Intent Detection Engine (src/engine/intentEngine.js)
  ├─ Confidence < 0.60 ──▶ Clarification UI (No transformation)
  ├─ Confidence 0.60–0.79 ▶ User Confirmation Prompt
  └─ Confidence >= 0.80 ─┐
                         ▼
UI Transformation Engine (src/engine/uiTransformationEngine.js)
  ├─ Reads Adaptive Presets (src/data/adaptiveWorkspacePresets.js)
  ├─ Resolves Widgets (src/data/widgetRegistry.js)
  └─ Applies Personalization Layer (src/engine/personalizationEngine.js)
                         │
                         ▼
Dynamic Workspace (DashboardGrid, Sidebar, HeroSection, AdaptationExplanation)
```

## 7. Project Folder Structure
```text
src/
├── components/
│   ├── common/          # Button, Card, Badge, Tooltip, Modal, SearchInput, Dropdown, LoadingIndicator, EmptyState, ErrorBoundary
│   ├── dashboard/       # DashboardGrid, HeroSection, KpiStatCard, StatTile
│   ├── intent/          # IntentBar, IntentResultPanel, AdaptationExplanation, WorkspaceFeedback
│   ├── layout/          # AppShell, Topbar
│   ├── navigation/      # Sidebar
│   └── widgets/         # KpiGridWidget, RevenueAnalyticsWidget, TransactionDistributionWidget, RecentTransactionsWidget, FailedTransactionsWidget, CustomerActivityWidget, PerformanceOverviewWidget, NotificationsWidget, ReportGeneratorWidget, SparklinePreview
├── context/             # AppContext.jsx, appContextInstance.js
├── data/                # widgetRegistry.js, adaptiveWorkspacePresets.js, workspacePresets.js, transactions.js, revenue.js, customers.js, notifications.js
├── engine/              # intentEngine.js, uiTransformationEngine.js, personalizationEngine.js + *.test.js
├── hooks/               # useApp.js, useLocalStorage.js
├── pages/               # OverviewPage, RevenuePage, TransactionsPage, CustomersPage, ReportsPage, PerformancePage, PreferencesPage, DesignSystemPage
├── utils/               # storage.js, formatters.js, exportCsv.js, cn.js
├── App.jsx
├── index.css
└── main.jsx
```

## 8. Installation, Development & Build
```bash
# Install dependencies
npm.cmd install

# Start development server
npm.cmd run dev

# Build for production
npm.cmd run build

# Run linter
npm.cmd run lint
```

## 9. Example User Commands
- `"Investigate today's failed transactions."` → `TRANSACTION_INVESTIGATION`
- `"Show me revenue analytics."` → `REVENUE_ANALYSIS`
- `"Compare this month's revenue with last month."` → `REVENUE_COMPARISON`
- `"Find inactive customers."` → `CUSTOMER_ANALYSIS`
- `"Generate a monthly performance report."` → `REPORT_GENERATION`
- `"Analyze overall business performance."` → `PERFORMANCE_ANALYSIS`
- `"Show me the dashboard."` → `GENERAL_OVERVIEW`
- `"Show me the numbers."` → Triggers ambiguity clarification

## 10. Testing
```bash
node src/engine/intentEngine.test.js
node src/engine/uiTransformationEngine.test.js
node src/engine/personalizationEngine.test.js
```

## 11. Current Limitations & Future Enhancements
- **Implemented Today**: 100% client-side deterministic NLP engine, mock INR business datasets, local CSV export, and browser `localStorage` persistence.
- **Future Enhancements**: Backend REST/GraphQL data connectors, LLM-backed semantic intent fallback for complex multi-clause queries, multi-user cloud profile sync, and real-time WebSocket alert streaming.
