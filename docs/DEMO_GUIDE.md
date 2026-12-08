# MorphIQ Live Judge Demonstration Guide

Follow this 10-step sequence using the live application (`npm.cmd run dev` at `http://localhost:5173`):

1. **Default Dashboard**: Show the default Business Overview with the KPI cards (`₹24,85,600`, `18,643` transactions, `17,892` successful, `537` failed, `214` pending, `96.0%` success rate), Revenue Analytics, Transaction Distribution, and Recent Transactions.
2. **Intent Detection**: Enter `"Investigate today's failed transactions."` in the Intent Command Bar and press Enter. Point out the detected intent (`Transaction Investigation`), confidence score, extracted entities (`status: failed`, `period: today`), and recommended components.
3. **Full Workspace Transformation**: Show that `Failed Transactions` moved to the top, `Recent Transactions` pre-filtered to `Failed` and the exact `Today` period, the page heading updated, sidebar navigation highlighted `Overview / Transactions / Performance`, and `AdaptationExplanation` appeared. Click a failed transaction to open the guided investigation checklist.
4. **Revenue Comparison**: Enter `"Compare this month's revenue with last month."` and show the workspace morph to `Revenue Comparison` with the comparison chart prioritized.
5. **Customer Analysis**: Enter `"Find inactive customers."` and show `Customer Intelligence` with `Customer Activity` prioritized.
6. **Pin & Feedback**: Pin a widget (e.g., `Revenue Analytics` or `Customer Activity`) using its toolbar, rate that widget with the thumbs controls, then rate the workspace **Very Helpful** in the feedback bar. Try an urgent query to demonstrate emergency focus mode.
7. **Cross-Intent Personalization**: Switch back to `"Investigate today's failed transactions."` and show the pinned widget remains visible with an explanation under `"Personalized for your workflow"`.
8. **Persistence Across Refresh**: Refresh the browser and open **Settings** to show pinned widgets, intent history, and feedback persisted in `localStorage`.
9. **Report Generation & CSV Export**: Enter `"Generate a monthly performance report."` and click **Export CSV** on any report card in the Report Export Studio.
10. **Restore Default Workspace**: Click **Restore Default Workspace** to return cleanly to the original dashboard.
