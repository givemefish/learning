---
layout: "lesson"
part: 1
skill: "grill-me"
published_on: "2026-12-15"
title: "把需求的不確定性留在動手之前"
summary: "訂單已付款，按了取消就算完成嗎？從退款、重複請求與出貨競爭，找出會改變設計的問題。"
permalink: "/ai/skills/mattpocock/grill-me/"
source: "https://github.com/mattpocock/skills/blob/main/skills/productivity/grill-me/SKILL.md"
has_terms_in_body: true
terms:
  - en: "Requirements Elicitation"
    zh: "需求引導"
    meaning: "透過訪談、觀察與情境推演，找出利害關係人的目標和限制，包含對方以為大家早就知道的規則。"
    dev: "比起只問「要有取消鍵嗎」，多問一句「倉庫已交給物流，客服還能取消嗎」，就會碰到真正的分界。"
    life: "全家說要買大車。問清楚誰接送、停哪裡、是否要放輪椅，才知道後座、車高與開門空間各有多重要。"
  - en: "Essential Complexity"
    zh: "本質複雜度"
    meaning: "就算使用最理想的工具，為了正確解決問題，仍然必須面對的複雜性。"
    dev: "付款、出貨和退款發生在不同時間，必須決定哪一刻還能取消。換程式語言並不會讓規則消失。"
    life: "三個孩子年齡、理解力與興趣不同。同一個觀念要換不同說法，這是教學本身的一部分。"
  - en: "Accidental Complexity"
    zh: "偶然複雜度"
    meaning: "由目前採用的工具、流程或實作方式額外引入的負擔。"
    dev: "控制器、預存程序與背景作業各自維護一套取消規則，改一次需求就要同步三處。"
    life: "每天在家找鑰匙花五分鐘，固定在門口放一只盤子，就能省下這段時間。"
  - en: "Idempotency"
    zh: "冪等性"
    meaning: "在約定的範圍內，重複執行同一操作，預期效果和執行一次相同。各次回覆內容可以不同。"
    dev: "同一取消請求重送三次，只形成一筆有效退款。第一次回覆已受理，第二次可回覆處理中。"
    life: "冷氣連按三次「設為 26 度」，最後仍是 26 度。若每次按的是降一度，效果就不同。"
  - en: "Analysis Paralysis"
    zh: "分析癱瘓"
    meaning: "持續蒐集資訊或比較方案，卻沒有讓決策更接近完成，因而延誤必要的行動。"
    dev: "退款語義已定，團隊卻為幾個沒人要求的跨國情境延後驗證。"
    life: "買閱讀椅花了兩週比較規格，真正影響選擇的腰部支撐，試坐十分鐘就能判斷。"
---

「請在訂單頁加一個取消按鈕。」有經驗的工程師大概馬上就能寫出 API。比較難回答的，是客服隔天打來問的那句話。

> 客人畫面上已經顯示取消成功，為什麼錢還沒退回去？

按鈕背後至少有兩件事。一件是停止履約，另一件是把錢退回去。前者可能在本地資料庫完成，後者要等外部金流確認。如果畫面只剩下「成功」兩個字，客戶、客服與工程師很可能各自看見不同的承諾。

## 從一個模糊的想法開始

Matt Pocock 的 `/grill-me` 會啟動 `grilling`，分輪追問一個構想，逐步找出尚未決定的分支。它可以在沒有儲存庫時使用，這個入口本身不負責寫專案文件。每輪可以提出建議，最後仍由提出需求的人作決定。

本文把其中的工程思路概括成 **Front-loading Requirements Uncertainty**，也就是把釐清高風險需求的工作提前。這是本文的歸納。需求引導、設計空間探索和風險驅動開發，分別能解釋這場對話為何有用。

### 怎麼知道哪個問題值得先問？

先想兩個合理答案，再看哪一個設計必須跟著改。「按鈕放左邊或右邊」通常只動介面。「取消是否等退款完成才算成功」卻會改變狀態機、回應契約、資料儲存方式與客服話術。

AI 可以在幾分鐘內把後一種假設寫進程式、測試和文件。三者彼此吻合，仍可能一起偏離真正的需求。審查時先找出那些一旦改口就要動好幾個地方的假設，往往比逐行檢查來得有用。

## 案例：取消一筆已付款的訂單

以下為 C# 教學示例，省略授權、資料存取與外部金流實作。第一版若只做兩件事，就會留下麻煩。

```csharp
order.Status = OrderStatus.Cancelled;
await payments.RefundAsync(order.Id, ct);
```

假設金流已扣款但回應遺失，使用者再次點選取消。系統怎麼知道該不該再退款？請先和產品、客服及倉儲人員把規則問清楚。

| 訪談問題 | 本例採用的規則 | 設計後果 |
|---|---|---|
| 誰能取消？ | 本人或獲授權的管理員 | 讀取狀態前先做資源授權 |
| 可以只取消其中一件嗎？ | 首版僅接受整單 | 拒絕部分取消，不悄悄取消整張 |
| 何時來不及？ | 已出貨即不可取消 | 出貨和取消要競爭同一個版本 |
| 未付款呢？ | 可立即完成 | 不建立退款作業 |
| 已付款呢？ | 可以申請，退款成功才結案 | 新增 RefundPending |
| 退款失敗或請求重送呢？ | 保留原退款作業，按結果重試或核對 | 固定退款識別碼，避免重複效果 |

{% include cancel.html %}

### 把共識放到狀態轉移

讓領域物件負責判斷，呼叫端先確認權限與整單限制。下面的 `Raise` 只在記憶體收集領域事件。儲存時須把事件與訂單變更寫進同一筆本地交易。

```csharp
public CancelResult RequestCancellation()
{
    switch (Status)
    {
        case OrderStatus.Shipped:
            return CancelResult.NotAllowed;

        case OrderStatus.Cancelled:
        case OrderStatus.RefundPending:
            return CancelResult.AlreadyRequested;

        case OrderStatus.PendingPayment:
            Status = OrderStatus.Cancelled;
            return CancelResult.Completed;

        case OrderStatus.Paid:
            Status = OrderStatus.RefundPending;
            Raise(new RefundRequested(Id, $"cancel:{Id}"));
            return CancelResult.Accepted;

        default:
            throw new InvalidOperationException("Unexpected order status");
    }
}
```

### 最容易漏掉的兩個時間差

**取消與出貨同時發生。** 兩個工作者都可能讀到 `Paid`。更新時用 `rowversion` 或帶原狀態的條件更新。第一筆合法轉移成功後，另一筆的更新筆數應為零。重新讀取再決定回覆，並確保出貨端在確認轉移成功後才放行。

**金流接受退款，服務卻在收到回應前中斷。** 可用 Transactional Outbox 將「需要退款」和訂單狀態一起提交，再由背景工作者執行。Outbox 仍可能重複投遞。金流若支援冪等鍵，沿用本次退款識別碼。若無法保證去重，先核對原交易，再決定能否重送。確認退款完成後才轉為 `Cancelled`。

## 讓測試回答客服的問題

| 情境 | 應觀察到的結果 |
|---|---|
| 未付款、尚未出貨 | 立即完成，退款事件 0 筆 |
| 已付款、尚未出貨 | 等待退款，退款事件 1 筆 |
| 已出貨 | 拒絕，狀態不變 |
| 退款尚未完成就重複申請 | 沿用原作業，事件總數仍為 1 |
| 取消與出貨同時執行 | 同一版本只允許一筆合法更新 |
| 金流暫時無法服務 | 留在等待退款，可安全復原 |
| 收到有效的完成通知兩次 | 只結案一次，不產生額外退款 |

測並行時，讓兩個連線先讀到同一版本再同時放行。只把同一個方法連續呼叫兩次，驗證到的是循序重複，沒有碰到競爭條件。

{% include terms.html %}

## 何時該停止追問

可以靠查程式確認的現況，先自行查證。涉及產品承諾的問題，找能決定的人。至於「哪種操作比較順手」，通常需要一個能試用的原型。把三類問題混在同一場訪談，很容易讓所有人都累。

遇到跨系統、牽涉不可逆外部效果，或契約一旦公開就難以更動的功能，值得多花時間。局部樣式調整、自動命名等低成本變更，直接試做通常更快。

### 可複製的訪談提示詞

```text
我想讓客戶在訂單頁自行取消訂單。先不要寫程式。
列出已知事實與尚未確認的假設。能查證的現況請先查證。
本輪只問不依賴其他未決答案、且答案會改變設計的問題。
每題給一個建議、代價，以及一個會讓建議失效的例子。
收到回答後重算下一輪。需要實測的問題移到原型清單。
結束時輸出狀態轉移、不可違反的規則、待驗證風險與驗收案例。
```

## 如何衡量效果

挑選風險與規模相近的變更，比較實作前發現的重大風險、需求誤解造成的重工時數、開發後修改的 API 契約數，以及漏掉業務規則的缺陷數。最後把訪談時間算回總交付時間，才知道這場討論是否划算。變更成本隨時程上升是值得檢驗的假設，沒有適用所有團隊的固定倍數。

**問得好不好，看答案能否改變設計。** 這次最重要的成果，也許只是把畫面上的「已取消」改成「已受理，退款處理中」。為了兌現這幾個字，後端才知道自己必須保證什麼。

## 延伸閱讀

- David Thomas、Andrew Hunt，[The Pragmatic Programmer](https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/)，從需求與回饋的角度看待設計。
- AWS Builders’ Library，[Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)，用請求識別碼處理重複呼叫。
