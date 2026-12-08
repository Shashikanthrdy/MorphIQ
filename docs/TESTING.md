# MorphIQ Testing Guide

## Automated Test Suites

### 1. Intent Detection Engine (`src/engine/intentEngine.test.js`)
Run:
```bash
node src/engine/intentEngine.test.js
```
Covers 39 assertions across all 7 intents, wording variations, time/status/domain entity extraction, ambiguous queries, empty/non-string inputs, conflicting keywords, and low-confidence thresholds.

### 2. UI Transformation Engine (`src/engine/uiTransformationEngine.test.js`)
Run:
```bash
node src/engine/uiTransformationEngine.test.js
```
Uses Vite's module loader to verify all 7 Phase 4 workflows: Transaction Investigation, Revenue Comparison, Customer Analysis, Report Generation + CSV export generation, ambiguous intent blocking, Performance/Revenue Analysis, and Default Workspace restoration.

### 3. Personalization Engine (`src/engine/personalizationEngine.test.js`)
Run:
```bash
node src/engine/personalizationEngine.test.js
```
Verifies 10 scenarios: usage-based priority boost, pinning visibility across intents, unpinning, hiding, restoring, positive feedback boost, negative feedback bounds on non-essential vs. essential widgets, intent-specific scoring, corrupted storage normalization & reordering, and `adaptiveEnabled=false` / arrangement reset behavior.

### 4. Browser Storage (`src/utils/storage.test.js`)
Run:
```bash
node src/utils/storage.test.js
```
Checks JSON persistence, namespaced clearing, missing-key fallbacks, and graceful behavior when browser storage access throws.

## Build & Lint Verification
```bash
npm.cmd run build
npm.cmd run lint
```
