# Frontend Skills Catalog and Installation Report

## 1. Scope

- Target project: `project009（今天吃什么微信小程序）`
- Catalog source: [OpenAI Skills Repository](https://github.com/openai/skills)
- Branch inspected: `main`
- Catalog revision inspected: `49f948faa9258a0c61caceaf225e179651397431`
- Inspection date: 2026-07-31
- Project files changed: None

The official repository currently contains 39 curated Skills and 5 system Skills at the inspected revision. No `skills/.experimental` directory was present at that revision.

## 2. Official Matching Skills

The following Skills are related to at least one requested area: frontend, UI, UX, design, components, or frontend validation.

### 2.1 Curated Skills

| Exact Skill Name | Official GitHub URL | Category | Short Description | Status | Project Usefulness |
| --- | --- | --- | --- | --- | --- |
| `figma` | [official](https://github.com/openai/skills/tree/main/skills/.curated/figma) | Design / UI / UX | Fetches Figma design context, screenshots, variables and assets, and helps translate Figma nodes into production code. | Curated | Directly useful when the mini program receives Figma screens or component specifications; output must be adapted to WXML/WXSS. |
| `figma-code-connect-components` | [official](https://github.com/openai/skills/tree/main/skills/.curated/figma-code-connect-components) | Components / Design System | Connects Figma components with code components. | Curated | Limited usefulness: the project uses native WeChat components rather than the web component ecosystems this workflow targets. |
| `figma-create-design-system-rules` | [official](https://github.com/openai/skills/tree/main/skills/.curated/figma-create-design-system-rules) | UI / UX / Design System | Creates project-specific Figma design-system rules for consistent design-to-code work. | Curated | Useful only if the existing UI Guideline is converted into a Figma-based design workflow. |
| `figma-create-new-file` | [official](https://github.com/openai/skills/tree/main/skills/.curated/figma-create-new-file) | Design | Creates a new Figma design file through the Figma workflow. | Curated | Not needed for the current native mini program implementation; no Figma file is currently in scope. |
| `figma-generate-design` | [official](https://github.com/openai/skills/tree/main/skills/.curated/figma-generate-design) | UI / UX / Design | Generates design work in Figma from a design request. | Curated | Optional for future visual exploration, but not required for the frozen Sprint 3 component design. |
| `figma-generate-library` | [official](https://github.com/openai/skills/tree/main/skills/.curated/figma-generate-library) | Components / Design System | Generates or organizes reusable Figma component libraries. | Curated | Useful for a future Figma component library, not directly needed for native WXML components. |
| `figma-implement-design` | [official](https://github.com/openai/skills/tree/main/skills/.curated/figma-implement-design) | Frontend / Design-to-Code | Implements a Figma design in an existing codebase while preserving project conventions. | Curated | Potentially useful when Figma becomes the source of truth; generated web-oriented code must not be copied directly into this mini program. |
| `figma-use` | [official](https://github.com/openai/skills/tree/main/skills/.curated/figma-use) | Design / UX | Provides the general Figma MCP usage workflow. | Curated | Useful for Figma-driven UI review, but requires a Figma workflow that is not currently configured for this project. |
| `playwright` | [official](https://github.com/openai/skills/tree/main/skills/.curated/playwright) | Frontend QA / UI Validation | Uses Playwright for browser-based frontend testing and validation. | Curated | Not directly applicable: WeChat native WXML is rendered by WeChat Developer Tools, not a browser page. |
| `playwright-interactive` | [official](https://github.com/openai/skills/tree/main/skills/.curated/playwright-interactive) | Frontend QA / Interaction | Provides interactive browser control for frontend workflows. | Curated | Not directly applicable to native mini program pages without a browser-renderable implementation. |
| `screenshot` | [official](https://github.com/openai/skills/tree/main/skills/.curated/screenshot) | UI Validation / Visual QA | Captures visual screenshots for interface review. | Curated | Useful for web interfaces, but cannot replace WeChat Developer Tools or device screenshots for this native mini program. |

### 2.2 System Skill Related to Design Assets

| Exact Skill Name | Official GitHub URL | Category | Short Description | Status | Project Usefulness |
| --- | --- | --- | --- | --- | --- |
| `imagegen` | [official](https://github.com/openai/skills/tree/main/skills/.system/imagegen) | Design Assets | Generates or edits raster images and visual assets. | System | Not needed for the current frontend stage because no image asset request is in scope; it is already system-installed and was not installed in this task. |

## 3. Recommendation Matrix

Priority is based on direct benefit to this native WeChat Mini Program, not on general frontend usefulness.

| Priority | Skill | Recommendation | Reason |
| --- | --- | --- | --- |
| ★★★★★ | None | No mandatory official Skill | The official catalog has no WeChat Mini Program, native mobile, CSS, animation/motion, or accessibility-specific Skill. |
| ★★★★☆ | None | No recommended installation | Browser and Figma workflows are conditional and cannot replace WeChat Developer Tools. |
| ★★★☆☆ | `figma` | Optional and installed | It is the closest official UI/UX Skill. It becomes useful if future Spin component screens are provided through Figma. |

The following official Skills were deliberately not installed because they are Figma-only auxiliary workflows or browser-oriented tools that do not directly operate on native WXML/WXSS: `figma-code-connect-components`, `figma-create-design-system-rules`, `figma-create-new-file`, `figma-generate-design`, `figma-generate-library`, `figma-implement-design`, `figma-use`, `playwright`, `playwright-interactive`, and `screenshot`.

## 4. Installed Skills

| Skill Name | Version / Branch | Source URL | Installation Status | Purpose |
| --- | --- | --- | --- | --- |
| `figma` | `main` @ `49f948faa9258a0c61caceaf225e179651397431` | [openai/skills](https://github.com/openai/skills/tree/main/skills/.curated/figma) | Installed successfully at `<LOCAL_USER_PATH>\.codex\skills\figma` | Use Figma design context, screenshots, variables and assets as input for future UI/component implementation. |

## 5. Explicitly Unavailable Official Coverage

No official Skill was found in the inspected OpenAI repository whose primary scope is:

- WeChat Mini Program or WXML/WXSS.
- Native mobile UI implementation.
- CSS-specific guidance.
- Animation or motion-specific implementation.
- Accessibility-specific validation for native mini programs.

The existing project documents remain the source of truth for those areas: `04-Architecture.md`, `05-UI-Guideline.md`, `08-Code-Style.md`, `09-Component-Spec.md`, and `Sprint-3-Planning.md`.

## 6. Verification

- Official repository source was inspected at the `main` revision listed above.
- `figma` exists in the official curated directory and was installed through the official `skill-installer` script.
- No community Skill was installed.
- No files under `project009（今天吃什么微信小程序）` were modified.
- The temporary official catalog checkout is removed after report generation.

After installation, restart Codex to load the new Skill.
