# Learning ｜ 工程學習筆記

[閱讀網站](https://givemefish.github.io/learning/) · [系列文章](https://givemefish.github.io/learning/ai/skills/mattpocock/) · [術語索引](https://givemefish.github.io/learning/glossary/)

## AI → Skills → Matt Pocock

《由術入道》從 [Matt Pocock 的 Skills](https://github.com/mattpocock/skills) 出發，探討需求訪談、工程決策、領域設計、實作與驗證。以繁體中文編寫，案例以 C#、.NET 與 SQL Server 為主。這是一套獨立的學習筆記。前四篇為網頁整理版，範例和數字用於教學。

第一季規劃 27 篇。從 [第一篇](https://givemefish.github.io/learning/ai/skills/mattpocock/grill-me/) 開始讀，或到 [文章原始碼](ai/skills/mattpocock/) 參閱 Markdown。首頁可依日期排序、收藏文章，按 `/` 搜尋文章和中英文術語。收藏與顯示偏好只儲存在目前瀏覽器。

## 編輯與部署

網站使用 GitHub Pages 內建 Jekyll，發布來源為 `main` 分支根目錄。每篇筆記獨立存放，首頁、分類頁、文章排序、導覽、搜尋與術語索引會在建置時更新。[新增筆記的格式](CONTRIBUTING.md)

- `_data/season.yml` 記錄既定篇次與日期。
- `_layouts/` 與 `_includes/` 管理版型、術語和互動範例。
- `assets/` 包含 SVG、樣式與原生 JavaScript，無需前端套件或外部字型。
- 執行 `node --test tests/*.test.cjs` 可檢查互動案例。程式區塊為教學片段，沒有接入外部交易或金流服務。
