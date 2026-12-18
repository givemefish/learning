---
layout: "lesson"
part: 4
skill: "domain-modeling"
published_on: "2026-12-18"
title: "統一語言與語義完整性"
summary: "帳戶裡有十萬元，為什麼買不了五萬元的股票？從可用資金的計算，看領域模型如何改變程式碼與測試。"
permalink: "/ai/skills/mattpocock/domain-modeling/"
source: "https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/SKILL.md"
has_terms_in_body: true
terms:
  - en: "Domain Model"
    zh: "領域模型"
    meaning: "對特定問題領域中重要概念、關係、行為及約束所建立的選擇性抽象表示。"
    dev: "證券交易平台將客戶、交易帳戶、委託、成交、持倉與資金保留分別建模，並定義其關係及合法行為。"
    life: "規劃家庭收支時，將財務活動區分為收入、固定支出、可變支出、負債及儲蓄，而不是把所有金錢進出都視為同一類事情。"
  - en: "Ubiquitous Language"
    zh: "統一語言"
    meaning: "領域專家與開發團隊共同建立、以領域模型為基礎，並在特定語義範圍內持續使用及精煉的語言。"
    dev: "業務、測試人員、開發者及 AI 都明確區分 OrderAccepted（委託已受理）與 OrderFilled（委託已成交），而不以模糊的 Success 同時指稱兩者。"
    life: "家庭共同定義「功課寫完」是指作業完成、檢查錯誤並整理好明日用品，而不只是把習題填滿。"
  - en: "Bounded Context"
    zh: "限界上下文"
    meaning: "一套特定領域模型及其語言具有一致意義的明確適用範圍。"
    dev: "交易模組中的 Position 可能代表根據成交計算的交易持倉，而交割模組中的 Position 則代表已完成交割的證券餘額。兩者相關，但不能直接互換。"
    life: "在學校裡，「班級」是指學生編組。在書法補習班裡，「班級」則可能是依教師、時段或程度形成的學習團體。"
  - en: "Invariant"
    zh: "不變量"
    meaning: "在領域模型所有合法且可觀察的狀態中，必須持續成立的條件。"
    dev: "假設某現金交易帳戶不允許透支，則任何成功保留資金的操作，都必須確保可用資金不小於零。"
    life: "一場限定 30 人的書法課，在不允許超額錄取的規則下，已確認報名的人數不得超過 30 人。"
  - en: "Entity"
    zh: "實體"
    meaning: "主要透過身分識別及生命週期區分，而不是單純以目前屬性值決定是否相同的領域物件。"
    dev: "一筆委託即使經過修改價格、部分成交及取消剩餘數量，仍可能是同一個具有固定 OrderId 的業務實體。"
    life: "一本圖書館藏書，即使書況改變、借閱者不同，仍是具有特定館藏編號的同一本實體書。"
  - en: "Value Object"
    zh: "值物件"
    meaning: "以具有業務意義的屬性值決定相等性，而不需要獨立身分識別的領域物件，通常設計為不可變。"
    dev: "金額 Money(1000, \"HKD\")，可以依數值及幣別判斷相等，不必為每一個金額物件建立唯一 ID。"
    life: "兩張面額相同的一般餐券，如果沒有指定持有人、使用限制或獨立追蹤需求，在用餐價值上可以被視為等價。"
---

同一個詞，四種理解，足以讓一個原本很簡單的功能變得複雜。

業務人員說的「帳戶」、工程師理解的「帳戶」、資料庫中的 `Account`，以及 AI 根據上下文推測的 `Account`，可能分別代表四種不同的概念。

這種問題即使透過效能調校、架構重構或提高測試覆蓋率，也未必能夠解決。

**程式碼的混亂，有時只是人類思維混亂的具體呈現。**

## Domain Modeling 如何運作

Matt Pocock 將 `domain-modeling` 定位為持續建立與精煉領域模型的方法。從剛聽見的業務用語出發，找出歧義，拿具體的邊界情境驗證，再將修正後的定義同步到詞彙表、程式碼和測試。只要出現反例，就回頭修正。

| 運作機制 | 工程目的 |
|---|---|
| 質疑與既有詞彙表衝突的用語 | 避免語義漂移 |
| 要求釐清模糊或多義的詞彙 | 消除概念歧義 |
| 提出具體情境與邊界案例 | 驗證領域模型 |
| 比對需求描述與既有程式碼 | 揭露模型矛盾 |
| 達成共識後立即更新詞彙表 | 保存有效的共同語言 |
| 選擇性建立 ADR | 保存重大設計決策 |

上一篇 `grill-with-docs` 討論如何保存知識。這裡再追問一步，**怎麼確保保存下來的知識有一致且精確的意義？**

在有多個語境的專案中，先讀 `GLOSSARY-MAP.md` 確認該看哪一份詞彙表。用語確定再寫下來，對未來有長期影響的決策另立 ADR。作者將過去 `ubiquitous-language` 的職責整合進這個 Skill。目前採用的詞彙表名稱是 `GLOSSARY.md`，舊專案中可能遇到 `CONTEXT.md`。

## 統一語言的適用範圍

Eric Evans 在《Domain-Driven Design》中提出 Ubiquitous Language（統一語言）。領域專家與軟體工程師共同建立一套以模型為基礎的語言，在對話、規格、程式和測試中持續使用。Martin Fowler 也指出，這套語言要隨著理解演進。

在交易模組中，今天剛成交的證券可能已計入交易持倉。在交割模組中，同一筆交易尚未改變已交割餘額。強迫兩邊都叫 `Position` 並共用同一個欄位，反而可能讓其中一邊算錯。先界定模型能回答什麼問題，再說明要跨越邊界時如何轉換。

### 從語法正確走向語義正確

我們可以將軟體正確性分成不同層次。

| 正確性層次 | 要回答的問題 |
|---|---|
| Syntactic Correctness（語法正確性） | 程式碼能否編譯？ |
| Behavioral Correctness（行為正確性） | 程式是否符合指定行為？ |
| Semantic Correctness（語義正確性） | 指定的行為是否符合業務事物的真實意義？ |

第三層尤其重要，因為前兩層即使完全成立，第三層仍然可能出錯。

下面這段方法就能看出問題。

```csharp
public decimal GetAvailableBalance(Account account)
{
    return account.Balance;
}
```

程式碼可以正常編譯，測試也可以全部通過。

但如果 `Balance` 代表帳面餘額，而 `AvailableBalance` 代表扣除凍結款項後的可用餘額，這段程式在業務上便可能完全錯誤。

需求把兩個概念混為一談，規格留下未定義的 `Balance`，實作直接讀取欄位，測試再沿用同一個假設。於是編譯成功，測試全過，客戶仍可能多用了一筆已被保留的錢。本文以「語義完整性」描述這個分析角度，並非 DDD 的單一正式指標。

{% include terms.html %}

## AI 最容易混用的六組詞

| 詞彙 A | 詞彙 B | 可能存在的業務差異 |
|---|---|---|
| Customer | User | 客戶與系統操作者 |
| Order | Trade | 委託與成交 |
| Balance | Available Balance | 帳面餘額與可用餘額 |
| Cancellation | Reversal | 取消尚未完成的操作與沖銷既有結果 |
| Accepted | Completed | 已受理與已完成 |
| Position | Holding | 特定情境下的交易持倉與實際持有量 |

寫散文時可以換用近義詞，工程契約卻要明白哪些詞能互換。以前一篇的 `SubmissionUnknown` 為例，定義確立之後，一個詞就能帶出整句約束。

> 委託已嘗試送出，但尚未取得足以確認受理或拒絕的可靠資訊，不能直接視為失敗。

可以把這種效果稱為「語義壓縮」。這是本文的說法。只有人與模型拿到同一份定義時，簡寫才有幫助。若提示詞只給出一個狀態名稱，AI 仍可能自行猜測是否該重送。

## 案例：交易帳戶的可用資金

以下採用虛構的 C#、.NET 10、ASP.NET Core 與 SQL Server 教學模型。費用與資金規則僅供驗證模型，不代表任何實際券商的帳務、交割或風控規定。

### 建模之前

先看業務提出的需求。

> 客戶帳戶餘額不足時，不允許買進股票。

AI 可能產生以下設計。

```csharp
public class Account
{
    public Guid Id { get; set; }
    public decimal Balance { get; set; }
}

public bool CanBuy(Account account, decimal amount)
{
    return account.Balance >= amount;
}
```

問題在於 `Balance` 究竟代表什麼？

可能是帳面現金、已交割現金、可動用資金、扣除掛單凍結金額後的資金，甚至包含信用額度的購買力。

這些概念在某些業務情境中可能具有不同意義。

### 用情境確認詞義

AI 應先針對詞彙及業務情境進行確認。

| 提問 | 本案例假設的回答 |
|---|---|
| Balance 指哪一種餘額？ | 已交割現金 |
| 未成交買進委託是否占用資金？ | 是 |
| 未交割賣出款項能否使用？ | 本案例不允許 |
| 是否支援融資或信用額度？ | 第一階段不支援 |
| 資金檢核是否包含預估費用？ | 是 |
| 是否支援多幣別？ | 是，但不同幣別分開檢核 |

至此，我們才知道原先的 `Account.Balance` 不足以表達問題。

### 把業務概念寫進 GLOSSARY.md

```markdown
# Cash Trading Glossary

## Trading Account
用於執行證券交易的業務帳戶。
不等同於登入系統的使用者身分。

_Avoid_: Account（未限定用途時）

## Settled Cash
已完成交割的現金餘額。

_Avoid_: Balance

## Reserved Cash
已保留供尚未完成的買進委託使用，
目前不可重複動用的現金。

_Avoid_: Frozen Money

## Available Cash
在現金交易情境中，
扣除已保留資金後仍可動用的現金。

_Avoid_: Balance, Buying Power

## Cash Reservation
為特定交易需求保留一筆資金的業務行為。
```

這份詞彙表沒有提到 SQL 資料表、Redis 鍵或 API 路徑。它只描述業務概念與彼此關係。若資料庫欄位更名，這些定義仍然成立。

## 親手驗證模型

假設已有 100,000 港幣完成交割，另有 60,000 元正為其他買單保留。這時可用資金只有 40,000 元。買進 50,000 元並預留 200 元費用，需要 50,200 元，**缺少 10,200 元**。即便帳上還有 20,000 元未交割收入，本例也不能提前使用。

{% include cash.html %}

試著把保留金額調成 50,000，費用降到零。此時剛好足額。再把費用調高 50 元，結果就翻轉了。這個邊界能同時驗證「等於時允許」和「費用必須計入」兩項規則。

### 讓領域物件維持不變量

把幣別納入金額，把已交割和已保留分開命名。下例假設一個帳本只處理一種幣別，呼叫端已用相同幣別加總委託與預估費用。

```csharp
public sealed record Money(decimal Amount, string Currency);

public sealed class CashLedger
{
    public string Currency { get; }
    public decimal SettledCash { get; }
    public decimal ReservedCash { get; private set; }
    public decimal AvailableCash => SettledCash - ReservedCash;

    public CashLedger(string currency, decimal settled, decimal reserved)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(currency);
        if (settled < 0 || reserved < 0 || reserved > settled)
            throw new ArgumentException("Invalid cash balances");
        (Currency, SettledCash, ReservedCash) = (currency, settled, reserved);
    }

    public bool TryReserve(Money required)
    {
        if (required.Currency != Currency)
            throw new InvalidOperationException("Currency mismatch");
        if (required.Amount <= 0)
            throw new ArgumentOutOfRangeException(nameof(required));
        if (required.Amount > AvailableCash)
            return false;

        ReservedCash += required.Amount;
        return true;
    }
}
```

`Money(100, "HKD")` 的等價性由金額與幣別判定。反過來說，委託 A001 從 100 元改價到 105 元，在允許原單改價的模型裡，仍然是同一筆委託。這也說明實體與值物件各自解決什麼問題。

## 兩筆委託同時到達

只剩 40,000 元，兩個應用程式執行個體各收到 30,000 元的委託。各自載入的物件都能通過檢查。物件方法在記憶體內維持的條件，還需要資料庫在寫入時再次保護。

```sql
UPDATE dbo.CashLedger
SET ReservedCash = ReservedCash + @RequiredCash
WHERE TradingAccountId = @TradingAccountId
  AND Currency = @Currency
  AND @RequiredCash > 0
  AND SettledCash - ReservedCash >= @RequiredCash;

SELECT @@ROWCOUNT AS RowsReserved;
```

假設帳戶與幣別組合唯一，金額使用固定精度。必須以實際更新筆數判定是否成功。零筆也可能代表帳戶或幣別不存在，不能一律翻譯成「餘額不足」。若另建保留明細，明細和帳本更新要在同一筆交易內完成，並用唯一業務識別碼避免同一請求重複保留。也可採用樂觀並行控制，遇到版本衝突時重新載入與判斷。

### 讓測試說出精確的業務規則

```csharp
[Fact]
public void ExistingReservationsReduceAvailableCash()
{
    var ledger = new CashLedger("HKD", 100_000m, 60_000m);
    Assert.Equal(40_000m, ledger.AvailableCash);
    Assert.False(ledger.TryReserve(new Money(50_200m, "HKD")));
    Assert.Equal(60_000m, ledger.ReservedCash);
    Assert.Throws<InvalidOperationException>(
        () => ledger.TryReserve(new Money(1m, "USD")));
    Assert.True(ledger.TryReserve(new Money(40_000m, "HKD")));
    Assert.Equal(0m, ledger.AvailableCash);
}
```

另用兩條獨立資料庫連線重現兩筆 30,000 元同時抵達的情境。應驗證只有一筆保留成功，最後保留額為 90,000，可用額為 10,000。以上皆是示意程式與測試規格，沒有在真實交易環境執行。

## 如何導入與衡量

先從 `Account`、`Balance`、`Status`、`Success` 這些會讓人停下來確認的字開始。把名詞、動作與狀態分開，例如交易帳戶、保留資金、已受理。用具體例子寫詞彙表，讓測試沿用業務語言，再將不能破壞的規則集中管理。只有在不同範圍的模型確實分歧時，才需要進一步劃分邊界。

```text
先閱讀 GLOSSARY.md、需求、相關 ADR、程式碼、SQL 結構、預存程序和測試。
列出同名異義、異名同義，以及沒有標出範圍的名詞。
為每個疑點設計一個具體反例，寫出兩種解釋各自會導致的結果。
請我確認業務規則之後，提出詞彙表、命名、測試與一致性控制的最小修改。
指出哪些不變量需要在資料庫寫入時再次保護。
```

本文自訂的 **SDR（語義缺陷占比）**，用因領域概念或業務語義誤解而造成的缺陷數，除以已確認缺陷總數。假設從 30% 降至 12.5%，相差 17.5 個百分點。這是示意數字，並非實測成效。應同時比較絕對件數、嚴重性、功能複雜度及交付時間，總缺陷數很小時比例尤其容易波動。

**若一筆現金能不能用，還得看工程師怎麼理解「餘額」，再多單元測試也補不了這個空白。** 先讓業務、工程師與測試人員對同一個例子算出相同結果，才知道程式該保護什麼。

## 延伸閱讀

- Eric Evans，《Domain-Driven Design: Tackling Complexity in the Heart of Software》。
- Martin Fowler，[Ubiquitous Language](https://martinfowler.com/bliki/UbiquitousLanguage.html) 與 [Bounded Context](https://martinfowler.com/bliki/BoundedContext.html)。
- Microsoft Learn，[領域模型層中的驗證](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/domain-model-layer-validations)。
