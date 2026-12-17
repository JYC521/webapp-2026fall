# Extractable components

## Layout Components

## AppMasthead
- Source: `frontend/src/App.jsx` (the .masthead div)
- Category: layout
- Description: Top bar with serif text wordmark "HouseMate" and current username + 登出 link
- Extractable props: username (string, default: "sean")
- Hardcoded: wordmark text (no image logo exists), 登出 label, CSS

## GroupSheetHeader
- Source: `frontend/src/components/GroupLayout.jsx` (back link + header.sheet-head)
- Category: layout
- Description: 返回群組列表 link, group name h1, member roster, tab nav 帳本/結算紀錄/成員/共居/通知
- Extractable props: activeTab (string, default: "ledger"), groupName (string), roster (string), unreadCount (number, default: 0)
- Hardcoded: tab labels, CSS

## Basic Components
- ConfirmDialog — `frontend/src/components/ConfirmDialog.jsx` — native dialog modal (title, body, 取消/確認)
- Ledger row (.row with .row-main + .figure) — `frontend/src/pages/Ledger.jsx` — reused across Ledger/History/Members
- Buttons: solid `button`, `button.ghost`, `.quiet` text link — `frontend/src/index.css`
