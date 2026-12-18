# 新增第一季筆記

每篇只新增一份 Markdown 至 `ai/skills/mattpocock/NN-skill.md`。NN 使用兩位數，skill 沿用 [_data/season.yml](_data/season.yml) 的識別名稱。標題和摘要用繁體中文，摘要適合在手機顯示。中英文術語填在 YAML front matter，頁面會自動產生術語表、文章連結和搜尋項目。可參考 [第一篇](ai/skills/mattpocock/01-grill-me.md)。

```yaml
---
layout: lesson
part: 5
skill: to-spec
published_on: "2026-12-19"
title: "文章標題"
summary: "一到兩句，說明本篇要解決的工程問題。"
permalink: /ai/skills/mattpocock/to-spec/
source: "已查證的官方原始碼 HTTPS 連結"
terms:
  - en: "English Term"
    zh: "繁體中文"
    meaning: "定義及白話說明"
    dev: "工程情境"
    life: "日常情境"
---
```

- 每篇依內容選 3 至 6 個術語。所有文字值請正確引號轉義。`part` 用不加前導零的整數，`published_on` 為加引號的日期。`source` 填入核對過的官方網址，無法確認可省略，正文說明版本差異。
- 首頁與文章大標由模板產生，正文直接從導言開始。`##` 會形成頁內目錄，使用 fenced code blocks、標準 Markdown 表格及可點開的 HTTPS 來源。
- 術語解析預設接在正文後。如需調整顯示位置，於 front matter 增加 `has_terms_in_body: true`，再於正文獨立一行寫入 `{% include terms.html %}`，前後留空行。
- 明確標示教學範例、延伸推論與實測結果的區別。只收錄可公開的內容，避免帳號、客戶、公司、私有程式碼、內部連結或對話記錄。不要把對話介面專用標籤、來源代碼或未檢查的 HTML 貼進文章。
- 每個篇次、skill 與網址各自唯一。檔案已存在時先檢查差異，避免覆蓋他人修改。提交後確認 Pages 建置狀態與文章頁。
