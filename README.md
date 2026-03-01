# 房地產自動化系統

## 功能模組

### 1. 房源管理
```bash
node property.js add --address "台北市信義區" --type "house" --price 1880
node property.js list
node property.js stats
```

### 2. 客戶管理
```bash
node customer.js add --name "張三" --phone "+886912345678" --source "網站"
node customer.js list
node customer.js stats
```

### 3. 電話自動化
```bash
export VAPI_API_KEY=你的APIKey
export PHONE_NUMBER_ID=你的電話號碼ID

node phone.js call +886912345678
node phone.js batch
```

### 4. 行銷自動化
```bash
node marketing.js generate 賣房 地址=台北市
node marketing.js add --type 賣房
node marketing.js list
```

---

## 檔案結構

```
房地產自動化/
├── README.md
├── property.js       # 房源管理
├── customer.js       # 客戶管理
├── phone.js          # 電話自動化
├── marketing.js      # 行銷自動化
└── database/        # 資料庫目錄
    ├── properties.json
    ├── customers.json
    └── posts.json
```

---

## 待設定

1. Vapi API Key
2. Google Calendar API（可選）
3. FB/IG 整合（可選）
