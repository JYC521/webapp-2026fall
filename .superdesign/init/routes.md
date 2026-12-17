# Routes (react-router-dom, config in App.jsx)

| Path | Component | Layout |
|---|---|---|
| (logged out, any) | `frontend/src/pages/Login.jsx` | none (.entry-page) |
| `/` | `frontend/src/pages/Groups.jsx` | App shell |
| `/join/:token` | `frontend/src/pages/Join.jsx` | App shell |
| `/g/:groupId` (index) | `frontend/src/pages/Ledger.jsx` — 帳本: payment reminders, 結餘 balances, 未結項目 unsettled expenses with checkboxes, add/edit form, settle selected | App shell + GroupLayout |
| `/g/:groupId/history` | `frontend/src/pages/History.jsx` — 結算紀錄 settlement history (collapsible details) | App shell + GroupLayout |
| `/g/:groupId/members` | `frontend/src/pages/Members.jsx` — 成員 | App shell + GroupLayout |
| `/g/:groupId/household` | `frontend/src/pages/Household.jsx` — 共居 chores/truck schedule | App shell + GroupLayout |
| `/g/:groupId/notifications` | `frontend/src/pages/Notifications.jsx` — 通知 + LINE binding | App shell + GroupLayout |
| `*` | redirect to `/` | |

Router config: see `frontend/src/App.jsx` in layouts.md (full source).
