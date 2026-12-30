# 第 6 週：整理抓到的資料（作品 2）

今天你會清理自己抓下來的資料、做出分析，並完成第二個作品：爬蟲資料集。

## 觀念：抓下來的都是文字

`£51.77` 和 `Three` 對人來說看得懂，對電腦來說只是文字。要先轉成數字才能計算。

## 跟著做

### 1. 抓取資料

這是上週的爬蟲。請至少抓 5 頁。

```python
import time
import requests
from bs4 import BeautifulSoup
import pandas as pd
import plotly.express as px

def get_page(page):
    url = f"https://books.toscrape.com/catalogue/page-{page}.html"
    response = requests.get(url, timeout=10)
    response.raise_for_status()
    response.encoding = "utf-8"
    soup = BeautifulSoup(response.text, "html.parser")
    rows = []
    for book in soup.select("article.product_pod"):
        rows.append({
            "書名": book.select_one("h3 a")["title"],
            "價格": book.select_one("p.price_color").text,
            "評分": book.select_one("p.star-rating")["class"][1],
            "頁數": page
        })
    return rows

all_rows = []
for page in range(1, 6):
    try:
        all_rows.extend(get_page(page))
    except requests.RequestException as error:
        print("第", page, "頁失敗：", error)
    time.sleep(1)

raw = pd.DataFrame(all_rows)
raw.to_csv("books_raw.csv", index=False, encoding="utf-8-sig")
print("抓到", len(raw), "本")
```

先把原始資料存起來。之後清理做錯，就不必重新抓一次。

### 2. 把文字變成數字

#### AI 操作 1：先問做法，再請 AI 寫

**問 Gemini：**

```text
我有爬蟲抓下來的資料表 raw，欄位有：書名、價格、評分、頁數。
價格像「£51.77」，評分是英文 One 到 Five，兩個都是文字。

請複製成 books，再把價格轉成小數、評分轉成 1 到 5 的整數。
最後列出轉換失敗的筆數。不要刪除任何一列。
```

```python
# 貼上 Gemini 給的程式（AI 操作 1）
```

**檢查：** 列數和 `raw` 相同，轉換失敗是 0 筆。挑一筆，核對 `raw` 和 `books` 的內容。

評分的轉換通常會用到對照表和 `.map()`，它會把 `Three` 換成 `3`。

### 3. 檢查資料品質

```python
print("缺漏：")
print(books.isna().sum())
print("重複的書名：", books["書名"].duplicated().sum())
print("價格範圍：", books["價格"].min(), "到", books["價格"].max())
print("每頁幾本：")
print(books["頁數"].value_counts().sort_index())
```

如果某一頁不是 20 本，代表抓取過程有遺漏。

#### AI 操作 2：請 AI 想出更多檢查

**問 Gemini：**

```text
我的資料表 books 有書名、價格（英鎊）、評分（1 到 5）、頁數，每頁應該有 20 本。
我已經檢查了缺漏、重複、價格範圍和每頁數量。
還有哪些可能的問題我沒檢查到？請列出三項，並各給一小段檢查程式。
```

```python
# 貼上 Gemini 給的程式（AI 操作 2）
```

**檢查：** 執行這三項檢查，記錄結果。有沒有哪一項其實不適合這份資料？

### 4. 分析

```python
by_star = books.groupby("評分", as_index=False)["價格"].mean().round(2)
fig = px.bar(by_star, x="評分", y="價格", title="不同評分的平均價格（英鎊）")
fig.show()
```

> 這個網站的價格和評分是隨機產生的，所以圖中的高低沒有真正的意義。報告中請寫清楚這一點。這正是分析資料時要問的：**資料從哪裡來？可信嗎？**

#### AI 操作 3：自己決定第二張圖

**問 Gemini：**

```text
我的資料表叫 books，欄位有書名、價格、評分、頁數。
我想看：（寫下你的問題，例如價格大多集中在哪個範圍）
請建議一種適合的圖表並說明理由，再用 plotly.express 畫出來。
這些資料是隨機產生的，請不要幫我解釋原因或下結論。
```

```python
# 貼上 Gemini 給的程式（AI 操作 3）
```

**檢查：** 圖表真的回答了你的問題嗎？數字要能和資料表對得上。

### 5. 存成最後的資料集

```python
books.to_csv("books_clean.csv", index=False, encoding="utf-8-sig")
```

## 同學互相找錯（15 分鐘）

交換 Colab 連結，檢查對方的作品：

1. 重新執行全部程式，會不會出錯？
2. 隨便挑一本書，到網站上核對書名和價格。
3. 每頁之間有沒有停 1 秒？

把找到的問題寫給對方，請對方修正。

### AI 操作 4：請 AI 檢查程式

**問 Gemini：**

```text
這是我的爬蟲作業程式：（貼上全部程式）
請擔任程式檢查員，依重要程度列出最多五個問題，包含：
會不會出錯、有沒有對網站造成負擔、資料可能哪裡不正確。
請指出是哪一行。先不要改寫程式。
```

**檢查：** 逐項判斷是否同意。至少修正一項，也可以寫下你不採用某項建議的理由。

## 作品 2：爬蟲資料集（占學期成績 30%）

**基本要求**

- [ ] 至少抓 5 頁，並有錯誤處理和停頓
- [ ] 價格和評分都轉成數字
- [ ] 存下原始和清理後兩個 CSV 檔
- [ ] 至少兩張圖，並附上說明
- [ ] 寫出資料來源、抓取日期、資料的限制
- [ ] 抽查 3 筆資料，和網站內容核對
- [ ] 附上 AI 檢查程式的結果，寫出採用和不採用的建議各一項

**進階任務**

- 使用 YouBike 開放資料，比較各行政區的可借比例。
- 改抓另一個練習網站 [Quotes to Scrape](https://quotes.toscrape.com/) 的名言和作者，統計誰的名言最多。
- 想抓其他網站時，先把第 4 週的五項檢查寫下來給老師看。

**評分方式**

| 項目 | 比重 | 看什麼 |
|---|---|---|
| 功能 | 50% | 能抓多頁、清理並存檔 |
| 測試 | 25% | 有資料檢查、抽查紀錄，並處理同學找到的問題 |
| 說明 | 25% | 能說明一個選擇器或一段程式，並寫出資料限制 |

**繳交：** Colab 連結和兩個 CSV 檔。
