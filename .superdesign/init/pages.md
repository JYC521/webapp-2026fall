# Pages (dependency trees, local imports only; api.js/format.js/useGroupInbox.js are logic)

## /g/:groupId (Ledger) — key page
Entry: frontend/src/pages/Ledger.jsx
- frontend/src/App.jsx (shell)
- frontend/src/components/GroupLayout.jsx (sheet header + nav)
  - frontend/src/hooks/useGroupInbox.js (logic)
- frontend/src/components/ExpenseForm.jsx
  - frontend/src/lib/format.js
- frontend/src/components/ConfirmDialog.jsx
- frontend/src/lib/format.js
- frontend/src/index.css

## / (Groups)
Entry: frontend/src/pages/Groups.jsx
- frontend/src/App.jsx
- frontend/src/components/LineBindingCard.jsx
  - frontend/src/lib/format.js
- frontend/src/index.css

## /g/:groupId/history
Entry: frontend/src/pages/History.jsx
- frontend/src/App.jsx, frontend/src/components/GroupLayout.jsx
- frontend/src/components/ConfirmDialog.jsx
- frontend/src/lib/format.js

## /g/:groupId/members
Entry: frontend/src/pages/Members.jsx
- frontend/src/App.jsx, frontend/src/components/GroupLayout.jsx
- frontend/src/components/ConfirmDialog.jsx

## /g/:groupId/household
Entry: frontend/src/pages/Household.jsx
- frontend/src/App.jsx, frontend/src/components/GroupLayout.jsx
- frontend/src/components/ConfirmDialog.jsx
- frontend/src/lib/format.js

## /g/:groupId/notifications
Entry: frontend/src/pages/Notifications.jsx
- frontend/src/App.jsx, frontend/src/components/GroupLayout.jsx
- frontend/src/components/LineBindingCard.jsx
- frontend/src/lib/format.js

## Login (logged out)
Entry: frontend/src/pages/Login.jsx
- frontend/src/index.css

## /join/:token
Entry: frontend/src/pages/Join.jsx
