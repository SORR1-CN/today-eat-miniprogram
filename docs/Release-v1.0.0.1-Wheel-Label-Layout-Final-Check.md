# Release v1.0.0.1 Wheel Label Layout Final Check

## 1. Scope

This change is limited to the Wheel sector label presentation layer.

Modified:

- `miniprogram/components/wheel/wheel.js`

Not modified:

- Wheel dimensions and sector generation
- `centerAngle` and sector count logic
- Pointer and Pointer index calculation
- Wheel disc transform and Motion lifecycle
- Sound, Preview, Complete, and Result flows
- Food data and selection logic

## 2. Root Cause

The label wrapper combined percentage translation and rotation in one transform. This made label anchoring harder to keep symmetric across all directions in the Mini Program renderer.

The safe label width also used a half-chord value as if it were the full sector chord. Label wrappers were therefore narrower than the available sector space. The radial bounds calculation used a coordinate conversion that did not match the actual percentage position used by the label center.

## 3. Layout Adjustment

- Moved regular Wheel label centers from `39%` to `41%` of the disc coordinate space.
- Moved compact Combo Wheel label centers from `37%` to `40%`.
- Calculated the complete safe sector chord before applying the existing safety ratio.
- Calculated radial bounds from the actual label center distance.
- Replaced `translate(-50%, -50%) rotate(...)` with an explicit centered `left`/`top` position and a rotation-only transform.
- Kept the existing radial text direction, font tiers, line height, center hub, and Wheel size.

The resulting label ring remains outside the hub and inside the Wheel edge:

| Mode | Label center | Inner edge | Outer edge |
| --- | ---: | ---: | ---: |
| Regular | 41.00% | 35.26% | 46.74% |
| Compact | 40.00% | 33.44% | 46.56% |

The hub outer radius is `10.7%`, with the existing `2%` safety inset retained.

## 4. Dynamic Menu Validation

The Wheel component observer was exercised with 10, 50, 100, and 37 custom items in both regular and compact modes.

Result: PASS

- Label coordinates are calculated from the current sector count.
- No fixed menu count or food name is used.
- Left and right sector wrappers remain centered around the same radial distance.
- Label wrappers stay outside the hub safety area and inside the Wheel rim.

At very high item counts in the compact Combo Wheel, text remains physically small because the Wheel diameter is intentionally unchanged. This change fixes positioning and clipping without altering the product layout or hiding menu items.

## 5. WeChat DevTools Validation

Environment:

- WeChat DevTools Stable `v2.01.2510290`
- iPhone 15 Pro simulator
- Project path recorded as `<PROJECT_ROOT>`
- Validation date: 2026-08-07

| Check | Result | Notes |
| --- | --- | --- |
| Regular Wheel render | PASS | Labels form a symmetric outer reading ring and do not enter the hub. |
| Regular Wheel Spin | PASS | Motion completed and Result appeared normally. |
| Combo Wheel render | PASS | All three Wheels keep labels outside their hubs. |
| Combo Spin | PASS | Three Wheels completed and the Combo Result appeared normally. |
| Pointer | PASS | Fixed Pointer position was unchanged. |
| Result alignment | PASS | Selected result flow was unchanged. |
| Build | PASS | DevTools recompiled the component without WXML or JS errors. |

## 6. Static Checks

- `node --check miniprogram/components/wheel/wheel.js`: PASS
- Dynamic geometry checks for 10/50/100/37 items: PASS
- `git diff --check`: PASS

## 7. Final Decision

PASS - Wheel label positioning is ready for the v1.0.0.1 release follow-up. The Wheel animation architecture and business behavior were not changed.
