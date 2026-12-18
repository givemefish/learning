---
layout: "lesson"
part: 3
skill: "grill-with-docs"
published_on: "2026-12-17"
title: "讓設計決策成為組織記憶"
summary: "交易閘道逾時，為什麼不能直接重送？把當年的判斷寫進詞彙表、架構決策紀錄與回歸測試。"
permalink: "/ai/skills/mattpocock/grill-with-docs/"
source: "https://github.com/mattpocock/skills/blob/main/skills/engineering/grill-with-docs/SKILL.md"
has_terms_in_body: true
terms:
  - en: "Organizational Memory"
    zh: "組織記憶"
    meaning: "過去經驗經過保存和取用，仍能影響組織今天的決定。資料要找得到、看得懂，也要能用。"
    dev: "新人修改閘道連線時，能從測試找到 ADR，再查到重送限制的依據。"
    life: "家人把祖傳食譜的分量、火候和失敗時的補救方法寫下來，下一代才有辦法照做。"
  - en: "Tacit Knowledge"
    zh: "隱性知識"
    meaning: "人能透過經驗辨識與運用，卻難以一次完整說明的知識。"
    dev: "維運工程師看得出某種回應延遲通常發生在請求送達後，整理事件時間線才能讓別人學到這項判斷。"
    life: "書法老師一看就知道筆鋒散了，實際示範如何提筆調鋒，學生才明白手上該怎麼做。"
  - en: "Design Rationale"
    zh: "設計理據"
    meaning: "讓某項設計成立的目標、約束、替代方案與取捨，也包含將來可以推翻它的證據。"
    dev: "閘道只承諾可用編號查詢，沒有保證去重。因此在結果未知時採用核對。"
    life: "家庭選擇坪數較小的住處，是為了縮短通勤並方便接送。工作地點改變後可以重新評估。"
  - en: "Architecture Decision Record · ADR"
    zh: "架構決策紀錄"
    meaning: "針對一項有長期影響的決策，簡要保留背景、選擇、狀態和後果。"
    dev: "ADR-0007 記下為何逾時後不自動重送，以及未來重啟評估所需的契約證據。"
    life: "為孩子選校時記下通勤、課程與家庭作息的取捨，隔年才知道原來的考量是否還成立。"
  - en: "Knowledge Vaporization"
    zh: "知識蒸發"
    meaning: "設計成果留下來，但當初為何如此設計的知識逐漸流失。"
    dev: "程式碼只剩一段特例，當事人離職後，維護者把它當成多餘判斷刪掉。"
    life: "家規一直保留，後代已無人知道當初是為了避開哪一種實際危險。"
  - en: "Documentation Drift"
    zh: "文件漂移"
    meaning: "文字敘述和實際行為隨著變更逐漸分歧。"
    dev: "閘道更新為有條件去重，舊文件卻仍寫「永遠不能重送」，容易讓團隊錯過重新評估的時機。"
    life: "緊急聯絡名冊看起來很完整，真正撥打時才知道好幾個人已換了號碼。"
---

半年後，一位工程師整理共用的 HTTP 用戶端，替所有暫時性錯誤加上自動重試。程式碼短了，風格也一致。只有負責過上次事故的同事知道，下單那條路徑不能這樣改。

如果那位同事剛好休假，團隊還能在上線前攔下這次變更嗎？

## 一場訪談可以留下什麼

`/grill-with-docs` 同時啟用 `grilling` 和 `domain-modeling`。訪談配合既有程式碼進行，已釐清的專案用語整理進 `GLOSSARY.md`，對後續有影響的取捨則視需要寫成架構決策紀錄（ADR）。

與第一篇的差別，可以用下一次開發來看。這週釐清過「已受理」代表哪一步，下週換了一個人、一個模型、另一個對話，能否立刻找到相同答案？

Walsh 與 Ungson 討論的**組織記憶**，關心的是過去的資訊如何被取得、保存、再取用。套用到工程團隊，最常被忽略的環節是取用。文件放在某個共用資料夾裡，修改程式的人卻不知道該去翻它，效果相當有限。

## 案例：逾時後要不要重送

沿用上一篇的虛構交易閘道。假設 `ClientOrderId` 可供查詢，契約沒有承諾同一編號只受理一次，查詢資料也可能延遲。

1. 服務送出一筆委託，閘道已完成受理。
2. 回應在網路傳輸中遺失，呼叫端等到逾時。
3. 第一次查詢找不到這筆委託。
4. 用相同編號再次送出，閘道有可能受理第二筆。

最值得保留的是第三步。**查無資料，可能只是這筆資料還沒出現在查詢端。** 如果只記錄「逾時不重送」，日後有人加上一道查詢，自認已經排除重複的可能，原來的風險又會回來。

{% include gateway.html %}

## 三種紀錄，各留一件事

### 詞彙表保留定義

```markdown
# Order submission

- Accepted Order（已受理委託）有閘道確認受理的證據，尚不代表成交。
- Rejected Order（已拒絕委託）有明確拒絕的回覆或權威紀錄。
- Submission Unknown（送出結果未知）已嘗試送出，證據不足以判定受理或拒絕。
- Reconciliation（核對）比對外部紀錄與本地委託，查明實際結果。
```

### ADR 保留理由和適用條件

```markdown
# ADR-0007　送出結果未知時，先核對再決定後續動作

狀態　採用
範圍　未保證請求去重的交易閘道

背景
閘道可能先受理再失去回應。查詢有延遲，客戶委託編號不保證去重。

決定
送出逾時時記錄 SubmissionUnknown，保留既有資金，排入核對。
沒有明確拒絕證據時，不得自動重新送出委託。
超出核對時限或外部證據衝突，交由人工處理。

代價
需要持久化送出紀錄、核對工作與告警。客戶可能需要等待。

曾評估的方案
直接重送有重複受理的風險。直接判定失敗則可能過早釋放資金。

重審條件
取得可驗證的去重契約，確認識別碼作用域、保存期限、
不同內容共用編號的行為，以及是否涵蓋所有重送路徑。
```

將來條件改變，可以用新決策取代舊決策，雙向連結。保留舊紀錄，才能了解歷史資料中的未知狀態是怎麼來的。

### 測試保留可執行的約束

下面是簡化的 C# 流程。假設本地已持久化本次送出的識別碼，且只允許一個工作者取得送出權。示例採用 `TimeoutException` 表達介接層確認的送出逾時。實作時要分清逾時、上游取消和請求尚未送出的失敗。

```csharp
// 修改前：一旦逾時便再次提交，同一委託可能被受理兩次。
try { return await gateway.SubmitAsync(order, ct); }
catch (TimeoutException) { return await gateway.SubmitAsync(order, ct); }
```

```csharp
// 修改後：由本地交易記錄未知狀態和待核對工作。
try
{
    return await gateway.SubmitAsync(order, sendToken);
}
catch (TimeoutException)
{
    await store.MarkUnknownAndQueueReconciliationAsync(
        order.Id, recoveryToken);
    return SubmissionResult.Unknown;
}
```

復原作業要有自己的時限。沿用剛逾時的權杖，可能連保存未知狀態也一併取消。若程序在送出後、寫入前崩潰，重新啟動時仍須掃描懸而未決的送出紀錄並核對。

```csharp
[Fact]
public async Task GatewayTimeout_DoesNotResubmit()
{
    gateway.Setup(g => g.SubmitAsync(order, It.IsAny<CancellationToken>()))
           .ThrowsAsync(new TimeoutException());

    var result = await sut.SubmitAsync(order, CancellationToken.None);

    Assert.Equal(SubmissionResult.Unknown, result);
    gateway.Verify(g => g.SubmitAsync(order,
        It.IsAny<CancellationToken>()), Times.Once);
    store.Verify(s => s.MarkUnknownAndQueueReconciliationAsync(
        order.Id, It.IsAny<CancellationToken>()), Times.Once);
}
```

這是示意的 xUnit 與 Moq 測試片段。它只能證明應用服務呼叫閘道介面一次。若底層 HTTP 處理常式會做自動重試，測試仍然可能通過。再加一個整合測試，讓假閘道收到請求後故意不回應，直接計數實際送達的請求，才能補上這個缺口。

{% include terms.html %}

## 哪些決定值得記錄

先找出未來最可能被一名認真、善意的維護者改壞的地方。如果一段實作看似違背通用做法，背後又有難以從程式碼看出的約束，就值得留下理由。可以直接從測試或方法命名理解的細節，不必每件都寫成 ADR。

詞彙確立時立即更新。規則變動時，讓程式碼、測試和文件進同一份變更。涉及多個限界上下文時，先查該模型所屬的詞彙表，別讓同名詞跨模組悄悄換了意思。

### 可複製的訪談提示詞

```text
先讀詞彙表、關聯 ADR、送出流程、HTTP 重試設定與測試。
就「逾時、查無資料、明確拒絕」分別說明有哪些證據、能做哪些事。
列出目前實作和現有決策的衝突，未知處先問，不要替閘道補上保證。
達成共識後，分別給我詞彙定義、帶重審條件的 ADR，以及阻止錯誤重送的測試。
說明新成員會從哪一個檔案找到這項決定。
```

## 如何檢驗記憶有沒有用

找一位沒參加過會議的工程師，交給他「替所有逾時加上自動重試」的變更需求。記錄他花多久找到例外、能否說明理由、知道何時可重新評估。也可讓不同的 AI 工作階段進行同一個練習。

長期可追蹤重要決策的理由可查得比例、新人理解架構的時間、AI 重複詢問已決事項的次數、文件矛盾數，以及因遺漏歷史背景而重犯的缺陷與事故。文件數量本身很難回答這些問題。

**一項決策的考驗，是當初做決定的人不在場時，下一個人還能不能做出有根據的判斷。**

## 延伸閱讀

- Walsh、Ungson，[Organizational Memory](https://doi.org/10.5465/amr.1991.4278992)，1991。
- Jansen、Bosch，[Software Architecture as a Set of Architectural Design Decisions](https://doi.org/10.1109/WICSA.2005.61)，2005。
- Michael Nygard，[Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)，2011。
- Michael Polanyi，《The Tacit Dimension》，談人所能掌握與能用語言說出的知識之間的距離。
