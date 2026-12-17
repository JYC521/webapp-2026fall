# HouseMate Design System

## Product context
HouseMate（室友共居管家）is a web app for roommates who share a home. They record shared expenses as they happen, then pick several items to settle together later. Records are kept permanently. The UI language is Traditional Chinese (zh-Hant), and currency is whole New Taiwan dollars shown as `$1,234`.

Key pages: Groups list → group sheet with tabs 帳本 (ledger) / 結算紀錄 (settlement history) / 成員 (members) / 共居 (household chores, garbage-truck schedule) / 通知 (notifications, LINE push binding).

Ledger jobs-to-be-done:
1. See right away what I owe or am owed, and to whom (結餘).
2. Notice expenses that are due soon or payments I still owe (快到期與待付款).
3. Add, edit or delete a shared expense: payer, amount, date, optional due date, and an equal or custom split.
4. Select several unsettled items (未結項目) and settle them in one batch, with a confirmation dialog.

## Visual identity — "門牌藍、磁磚白、印章紅"
The one bold element is the blue-and-white Taiwanese door plate (門牌): the group name sits on a plate-blue panel with an inset white border. It also appears small as the HouseMate wordmark and large on the login page. Everything else stays quiet: one white sheet on a cool tile-grey page, sections separated by space and a single light rule.

### Color (light only)
| Token | Value | Use |
|---|---|---|
| tile | #edf0f1 | page background, inset forms, sub-ledger and settlement detail panels |
| sheet | #ffffff | main sheet, inputs |
| ink | #1a2230 | text |
| ink-soft | #556070 | secondary text, field labels |
| ink-faint | #6c7583 | meta text, dates, empty states |
| rule / rule-strong | #e3e7ea / #c9d0d6 | dividers / input borders |
| plate / plate-deep | #1c4e8e / #143b6d | door plate, primary buttons, active tab, links, focus ring / hover |
| seal / seal-wash | #b02a21 / #fbeeec | money I owe, overdue, errors, delete, unread count / its background |
| marker / marker-wash | #e8b10c / #fff7da | only the "快到期與待付款" block: something has a time pressure |

Owed-to-me amounts stay ink. Red means money leaving you or a problem; yellow means a deadline. No gradients.

### Typography
- One stack: "Overpass" (Latin and all figures, tabular numerals) + "Chiron GoRound TC" (Chinese), falling back to PingFang TC / Noto Sans TC. Overpass is based on Highway Gothic, a signage face, which suits the door-plate idea.
- Scale: fine 12.5 · label 13.5 · body 15 (line-height 1.6) · head 17 · plate title 30 · figure 32.
- Section titles are 17px 700 ink. Plate names have 0.08em tracking.
- No all-caps labels, no middle-dot meta strings; use Chinese punctuation (，：、).

### Shape and depth
- Page column 720px. Sheet radius 14, plate 12, inset panels 10–12, inputs/buttons 8.
- No shadows except the floating toast (plate-blue background).

### Components
- Primary button: plate background, white 600 text. Ghost: white with rule-strong border. Quiet: plate-colored underlined text link; danger variant in seal.
- Balance rows: a small tag (應收 plate-wash / 應付 seal-wash) + name + 32px figure.
- Group list: whole row is a link (stretched ::after), member count on the right.
- Tabs: 15px text, active tab plate-blue with a 3px underline; unread count is a seal pill.

### Motion
Only a short slide-in for the incoming-notification toast and the settlement chevron rotation. Respect prefers-reduced-motion.
