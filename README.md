# 排班系統（Shift Scheduler）

純前端排班系統：員工可自行排下個月班，老闆可看指定月份班表與統計。

## 功能對應需求

- **角色**：員工 / 老闆（Google 登入後，Firestore `users/{uid}.role` 決定）
- **排班限制（員工）**
  - 只能排 **下個月**（例如今天 2025/11，只能排 2025/12）
  - **週六/週日/國定假日（含補假等）不可排**，系統自動判斷並顯示節日名稱
  - 每天最多 **2 位** 員工
  - 每位員工每月 **至少 6 天、最多 15 天**
- **老闆（儀表板）**
  - 指定月份班表總覽（每天顯示有哪些人上班）
  - 每位員工：**該月總計**、**該年總計**
  - **該月上班天數排行榜**

## 技術

- React + TypeScript + Vite
- Firebase Authentication（Google）
- Firestore（排班與使用者資料）
- `date-holidays`：自動判斷台灣國定假日（並提供節日名稱）

## 本機啟動

1. 安裝依賴

```bash
npm install
```

2. 建立 Firebase 專案

- Firebase Console → 建立專案
- Authentication → Sign-in method → 啟用 **Google**
- Firestore Database → 建立（測試可先用 Production/或 Test mode 皆可，之後再套用規則）
- Project settings → Your apps → 建立 **Web App** → 拿到 Firebase config

3. 建立 `.env.local`

在專案根目錄建立 `.env.local`，內容可參考 `.env.example`：

```bash
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

4. 啟動

```bash
npm run dev
```

開啟 `http://127.0.0.1:5173/`

## Demo

- **員工登入**：Google 登入 → 自動建立 `users/{uid}`，預設 `role=employee`
- **切換成老闆**：Firebase Console → Firestore → `users/{uid}` → 把 `role` 改成 `boss` → 重新整理
- **排班**：到員工頁，點選日期即可排/取消（自動擋週末與國定假日）
- **老闆看班表與統計**：到老闆頁，選月份即可看班表/排行榜/統計

## Firestore 資料結構（目前）

- `users/{uid}`
  - `displayName`, `email`, `photoURL`, `role: "employee" | "boss"`
- `months/{YYYY-MM}`
  - `year`, `month`
  - `assignments`: `{ "YYYY-MM-DD": ["uid1","uid2"] }`
  - `createdAtMs`, `updatedAtMs`
- `months/{YYYY-MM}/locks/{uid}`
  - `uid`, `myCount`, `lockedAtMs`（員工按「完成本月排班（送出）」後的紀錄；目前不強制鎖定，仍可修改）

## 部署（Firebase Hosting）

1. 安裝 Firebase CLI

```bash
npm i -g firebase-tools
firebase login
```

2. 在專案根目錄初始化（互動式）

```bash
firebase init hosting
```

建議選項：

- public directory：`dist`
- single-page app：`Yes`

3. Build + Deploy

```bash
npm run build
firebase deploy
```

