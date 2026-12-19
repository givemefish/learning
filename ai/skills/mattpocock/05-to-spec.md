---
layout: lesson
part: 5
skill: to-spec
published_on: "2026-12-19"
title: "To Spec：可驗證規格與工程契約"
summary: "將已確認的需求轉化為跨 Agent 可驗收的工程契約。"
permalink: /ai/skills/mattpocock/to-spec/
source: "https://github.com/mattpocock/skills/blob/main/skills/engineering/to-spec/SKILL.md"
has_terms_in_body: true
terms:
  - en: "Specification"
    zh: "規格"
    meaning: "對預期行為、限制及適用條件的明確描述；說清楚什麼才算做對。"
    dev: "登入 API 定義成功、拒絕及依賴服務失效的回應。"
    life: "訂製書櫃前確認尺寸、承重與交貨條件。"
  - en: "Design by Contract"
    zh: "契約式設計"
    meaning: "以先決條件、後置條件及不變量描述軟體元件的責任；不是單純的文件格式。"
    dev: "成功建立工作階段後，回傳的 token 必須對應已授權身分。"
    life: "借書者須持有效借閱證，館方借出後須更新借閱紀錄。"
  - en: "Acceptance Criteria"
    zh: "驗收條件"
    meaning: "判斷需求是否滿足的可觀察條件；將抽象目標變成可檢查結果。"
    dev: "停用帳號登入回傳 401 且不簽發 token。"
    life: "驗收書櫃時確認尺寸誤差不超過約定值。"
  - en: "Test Seam"
    zh: "測試接縫"
    meaning: "可在不改變該處程式碼的情況下改變其行為的接點；用於控制依賴或觀察行為。"
    dev: "以測試宿主替換外部身分服務，透過 HTTP 驗證登入結果。"
    life: "用已知重量的砝碼代替未知重量物品檢查秤重結果；這只是控制輸入的類比。"
  - en: "Requirements Traceability"
    zh: "需求可追溯性"
    meaning: "建立需求與來源、實作及驗證證據間的可查核關聯。"
    dev: "REQ-03 對應核准決策、Issue 與整合測試。"
    life: "裝修合約的每項要求對應報價單與驗收紀錄。"
---

規格的價值不在於寫得多詳細，而在於能否讓不同的人與 AI 對同一項交付物作出一致的驗收判斷。

## 一、原始用途與機制

2026-12-19 查核 AI Hero 官方目錄及原始 SKILL.md，to-spec 仍存在；原名 to-prd，於 v1.1 改名。本系列依固定順序列為第 5 篇。它在需求已達成共識、工作跨越多個 Agent 工作階段時使用。先閱讀程式庫、詞彙表與 ADR，提出高層測試接縫並確認，再將既有決策整理為單一 Issue，標記 ready-for-agent。原始模板包括問題、解法、使用者故事、實作決策、測試決策、範圍外事項與補充。原作者不要求重新訪談，也不鼓勵將易過時的路徑與程式碼塞入規格（精確表達原型決策的片段例外）。

## 二、核心概念：Verifiable Specification（可驗證規格）

規格應定義允許的行為集合，而不是預先寫好每一行實作。契約式設計（Design by Contract）以先決條件、後置條件與不變量描述元件責任；Bertrand Meyer 的經典文章提供理論背景。此處是本文的延伸：將契約思想應用於跨 Agent 的需求交接，不表示原始 Skill 使用形式化驗證。

需求探索回答做什麼，領域建模回答名詞代表什麼，規格則回答如何判斷做對了。自然語言規格不等於數學形式規格；OpenAPI 可驗證資料形狀，卻不能單獨證明授權規則。AI 能快速生成實作和測試，但若兩者共享錯誤假設，全部測試通過也不能證明需求正確。因此應先由人確認驗收條件，再讓 Agent 實作。

## 三、專業術語解析

{% include terms.html %}

## 四、實務案例：登入 API

以下是虛構的 .NET 10 / ASP.NET Core 教學案例，未編譯或執行，不代表實際系統。

原始需求：「提供客戶及服務人員登入，成功回傳 token，失敗回傳錯誤。」缺少帳號狀態、角色來源、依賴失效與授權邊界。若直接實作，Agent 可能信任請求中的 role，造成權限提升。

假設以下決策均已獲確認：

| ID | 條件 | 可觀察結果 |
|---|---|---|
| R1 | 有效憑證且帳號啟用 | HTTP 200，簽發對應身分的 token |
| R2 | 憑證錯誤、帳號不存在或停用 | HTTP 401，相同公開錯誤格式，不簽發 token |
| R3 | 身分服務不可用 | HTTP 503，不簽發 token |
| R4 | 呼叫者提交額外 role 欄位 | 不採用該欄位，角色僅取自可信身分來源 |
| R5 | 超過已核准的限流政策 | HTTP 429，不簽發 token |

本期範圍不含註冊、密碼重設、跨租戶委派及 refresh token；限流門檻、token 壽命與簽章政策若未確認，列為阻塞事項，不自行補值。R2 相同錯誤格式並不能單獨防止時間側通道。

實作前後對照（概念片段）：

```csharp
// Before: 不可信的角色來源
return issuer.Issue(request.UserName, request.Role);

// After: 僅使用可信身分驗證結果
var identity = await authenticator.VerifyAsync(
    request.UserName, request.Password, ct);
if (identity is null || !identity.IsActive)
    return Results.Unauthorized();
return Results.Ok(issuer.Issue(identity.Id, identity.Roles));
```

此片段只展示 R2、R4 的核心差異，未實作完整限流、503 映射、憑證保護、稽核或 token 驗證。

以 HTTP 為主要驗收邊界，使用 WebApplicationFactory 替換身分服務依賴；測試真實路由、序列化及中介軟體，而非逐一 mock Controller 內部方法。測試接縫是替換身分服務的接點，HTTP 則是觀察行為的介面，兩者不完全相同。

```csharp
[Fact]
public async Task DisabledAccount_ReturnsUnauthorized()
{
    // fixture 預先設定停用帳號與正確憑證
    var response = await client.PostAsJsonAsync(
        "/login", new { userName = "demo", password = "test-only" });
    Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    Assert.DoesNotContain("accessToken",
        await response.Content.ReadAsStringAsync());
}
```

此測試依賴未列出的 fixture；正式測試還應解析結構化回應並驗證未簽發 token。R4 應檢查已驗證 token 的角色與受保護 API 的授權結果，而非只檢查 HTTP 200。另需真實身分服務契約測試，避免替身與正式依賴行為不一致。

## 五、導入建議、成本與限制

跨工作階段、多人協作、公開 API、高風險業務適合建立版本化規格；簡單且可逆的小修改可直接使用 Issue 與測試。過細規格會限制合理實作並增加維護成本，過粗則把決策轉嫁給 Agent。原始 Skill 偏好少量高層測試接縫，但不應為追求單一接縫而犧牲資料庫並行、外部服務或安全測試。規格不是驗證工具，也不能修正錯誤的業務決策。ready-for-agent 不等於正式安全核准；重大未決事項應阻止進入實作。

## 六、可複製提示詞（本文延伸）

```text
依已確認的對話、GLOSSARY、ADR 與現有程式碼整理規格。
每項重要需求給予 ID，列出前提、可觀察結果與反例。
區分已核准決策、現況與待確認事項，不得自行補值。
列出範圍外事項及測試接縫，先確認接縫。
保留需求來源與驗收測試的追溯關係。
重大未決事項列為阻塞，不標記 ready-for-agent。
不要在規格中綁死非必要實作細節。
```

## 七、成效衡量

追蹤已確認需求具驗收條件的比例、因規格歧義造成的返工時數、跨 Agent 重複詢問次數及上線後需求偏差。例：20 項需求有 16 項具備驗收條件，覆蓋率為 80%；這只是計算示例，不是實測。高風險需求應逐項檢查，不以整體比例掩蓋缺口。

## 八、延伸閱讀與結論

- [AI Hero 官方說明](https://www.aihero.dev/skills-to-spec)
- [原始 SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/engineering/to-spec/SKILL.md)
- [v1.1 改名紀錄](https://www.aihero.dev/skills/skills-changelog-v1-1-wayfinder-to-spec-to-tickets-grilling-improvements)
- [Bertrand Meyer, Applying Design by Contract (1992)](https://doi.org/10.1109/2.161279)
- [Martin Fowler, Legacy Seam](https://martinfowler.com/bliki/LegacySeam.html)
- [ASP.NET Core 整合測試](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests)

核心結論：規格不是讓 AI 知道要寫多少程式碼，而是讓人類與 AI 知道什麼證據足以證明工作完成。

下一篇：2026-12-20，to-tickets。
