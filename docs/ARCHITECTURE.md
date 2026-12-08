# MorphIQ System Architecture

## Overview
MorphIQ is structured as a modular, configuration-driven React application where UI layout, navigation emphasis, and widget visibility are derived from structured intent and personalization state rather than hardcoded page branches.

## Core Layers
1. **Presentation & Design System (`src/components/common/`)**:
   - Reusable, accessible primitives (`Button`, `Card`, `Badge`, `Tooltip`, `Modal`, `SearchInput`, `Dropdown`, `LoadingIndicator`, `EmptyState`, `ErrorBoundary`) built on Tailwind CSS v4 tokens in `src/index.css`.
2. **State & Persistence (`src/context/AppContext.jsx`, `src/utils/storage.js`)**:
   - `AppProvider` manages global preferences, active intent, intent history, personalization state, notifications, and workspace restoration snapshots.
   - `localStorage` keys are namespaced under `morphiq_` and hydrated defensively.
3. **Intent Detection Engine (`src/engine/intentEngine.js`)**:
   - Pure JavaScript module independent of React.
   - Performs normalization, tokenization, phrase/keyword scoring, conflict detection, and entity extraction (`status`, `period`, `domain`).
4. **UI Transformation Engine (`src/engine/uiTransformationEngine.js`)**:
   - Consumes confirmed intent outputs and retrieves preset layouts from `src/data/adaptiveWorkspacePresets.js`.
   - Resolves widget components from `src/data/widgetRegistry.js` and injects entity-aware props (such as pre-filtering `RecentTransactionsWidget`).
5. **Personalization Engine (`src/engine/personalizationEngine.js`)**:
   - Pure JavaScript scoring and layout-packing layer applied on top of base workspace presets.
   - Handles widget pinning, hiding, custom ordering, usage frequency, feedback weighting, and evidence-backed adaptation explanations.

## Scope Note
All analytics datasets (`src/data/`), intent classification, and persistence run locally in the browser without external AI APIs or backend services.
