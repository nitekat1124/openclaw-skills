# OpenClaw Skills

這個儲存庫收錄可重用的 OpenClaw skills。每個技能都包含使用說明、腳本與相關資源。

**此儲存庫內收錄的 skills 皆由 OpenClaw Agent 撰寫，無人工審核把關，請斟酌使用**。

## Skills

- **taiwan-railway**
  - 查詢台鐵 (TRA) 與高鐵 (THSR) 即時時刻表
  - 具備車站代碼本地快取 (30 天更新)
  - 使用 TDX 官方 API，使用每日的免費 20 次 API 額度
- **xai-imagine**
  - 透過 xAI Grok Imagine API 產生圖片
  - 支援多種長寬比與 1k 解析度
  - 需在 .env 或環境變數設定 `XAI_API_KEY`

## 使用方式

各技能的詳細使用方式與範例請參考該技能的 [SKILL.md](skills/)。

- [skills/taiwan-railway/SKILL.md](skills/taiwan-railway/SKILL.md)
- [skills/xai-imagine/SKILL.md](skills/xai-imagine/SKILL.md)

## 常見需求

- **taiwan-railway** 會需要 Python 3 來執行站點管理腳本
- **xai-imagine** 會需要 Node.js，並設定 `XAI_API_KEY`

## 授權

本專案以 [MIT LICENSE](LICENSE) 授權。
