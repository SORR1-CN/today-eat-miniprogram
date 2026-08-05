# Sprint 7B Theme System Report

Implementation date: 2026-08-01

## 1. Theme Architecture

The theme system uses three persisted preferences:

- `system`: follow the WeChat system theme.
- `light`: force the existing warm light palette.
- `dark`: force the new warm charcoal palette.

`themeService.js` owns preference validation, persistence, effective-theme resolution, system-theme listening and subscribers. `app.js` subscribes once and updates the currently visible page when the effective theme changes.

Each covered page exposes a `theme` value and applies `theme-light` or `theme-dark` to its root `ds-page`. Semantic CSS variables inherit through the page and component tree, so ResultCard, Pointer, Spin Button and Wheel surfaces use the same theme without changing their business interfaces.

The app configuration enables WeChat dark-theme capability through `darkmode: true`.

## 2. Design Decision

### Light

The existing palette remains the default: warm white background, white surfaces, coral primary action and the existing mint/yellow supporting surfaces.

### Dark

The dark palette is a warm charcoal system rather than pure black:

- Background: deep warm gray-brown.
- Surface: layered charcoal with visible card separation.
- Text: soft warm white and muted warm gray.
- Accent: coral remains reserved for primary actions and important state.
- Borders/shadows: softened warm-gray borders and deeper neutral shadows.

The Wheel keeps its playful identity through six lower-saturation sector colors exposed as `--wheel-sector-*` tokens. Dark mode changes the visual color set through CSS variables only; the Pointer, sector count, angle math, label geometry, current rotation and result selection remain unchanged.

Theme switching uses a short background/color transition on page surfaces. It does not animate `transform`, Wheel rotation or Result reveal.

The selected design signature is a consistent warm surface-depth system: the same background, elevated surface, border and coral action hierarchy carries across Home, Spin, History, Food Management and More.

No targeted external inspiration was used; the existing product Design System was the source of truth.

## 3. Modified Files

- `miniprogram/utils/themeService.js`: new system/manual theme resolver, persistence, listener and subscriber service.
- `miniprogram/utils/storage.js`: added the independent `themePreference` Storage key.
- `miniprogram/app.js`: initializes theme state, listens for system changes and updates the current page.
- `miniprogram/app.json`: enabled WeChat dark-theme capability.
- `miniprogram/app.wxss`: added page-level color transition.
- `miniprogram/styles/design-system.wxss`: added warm dark semantic tokens, dark Wheel palette and transition rules.
- `miniprogram/components/wheel/wheel.js`: changed only the generated gradient color references to theme CSS variables; sector generation and angle calculations are unchanged.
- `miniprogram/pages/home/home.js` / `home.wxml`: applied effective theme to Home.
- `miniprogram/pages/spin/spin.js` / `spin.wxml`: applied effective theme to Spin and its ResultCard tree.
- `miniprogram/pages/food/food.js` / `food.wxml` / `food.wxss`: applied effective theme and removed direct white text from primary buttons.
- `miniprogram/pages/history/history.js` / `history.wxml`: applied effective theme to History.
- `miniprogram/pages/more/more.js` / `more.wxml` / `more.wxss`: added the theme mode entry, selector and selected-state display.
- `docs/Sprint-7B-Theme-System-Report.md`: this report.
- `docs/INDEX.md`: added this report to the document index.

## 4. Validation

### Theme Service

PASS.

- Default preference resolves to `system`.
- System light resolves to `light`.
- System dark resolves to `dark`.
- Manual `light` and `dark` override the system.
- Returning to `system` restores system resolution.
- Preference persists under `themePreference`.
- Invalid preferences are rejected.

### System Theme Propagation

PASS in the runtime test harness. A system theme callback updates the App effective theme and the current page's `theme` data without changing business state.

### Manual Selector

PASS in static/event-path review. More exposes `跟随系统`, `浅色模式` and `深色模式`; the selected option is highlighted, persisted through `themeService`, and the selector closes after selection.

### Page Coverage

Theme root classes are present on Home, Spin, History, Food Management and More. ResultCard, Pointer, Spin Button and Wheel inherit the semantic tokens from Spin's themed root.

### Static Checks

- `node --check`: PASS, 22 JavaScript files.
- JSON Parse: PASS, 15 JSON files.
- `git diff --check`: PASS.
- App config: `darkmode: true` present.
- No third-party dependency added.

The WeChat Developer Tools simulator was not used for a new visual screenshot pass in this Sprint because its simulator surface remained unavailable after the prior Sprint 6K layout failure. The report therefore does not claim device-level light/dark screenshot validation.

## 5. Scope Confirmation

Not modified:

- `random.js`
- `menuService.js`
- `historyService.js`
- History data model and History flow
- Wheel data structure
- Sector generation, sector count and angle calculations
- `centerAngle`, `sectorAngle`, `radius`, `labelPosition`
- `currentRotation`
- Pointer synchronization and index calculation
- Physics Motion
- Preview event/data flow
- `selectedIndex`
- Result state machine and Result business flow
- About functionality
- Third-party dependencies

Sprint 7B is complete. Do not enter About or another Sprint until the next instruction.
