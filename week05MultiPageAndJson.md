# 第 5 週：抓多頁資料，認識 JSON

今天你會讓爬蟲自動翻頁，遇到錯誤也不會整個停掉，並學會讀取另一種常見的資料格式：JSON。

| 節次 | 內容 |
|---|---|
| 第一節 | 網址規律、函式、迴圈、錯誤處理與重試 |
| 第二節 | JSON 結構、開放資料、計算與排序、帶參數的 API |

# 第一節：自動翻頁

### 觀念：找出網址的規律

```text
第 1 頁：https://books.toscrape.com/catalogue/page-1.html
第 2 頁：https://books.toscrape.com/catalogue/page-2.html
第 3 頁：https://books.toscrape.com/catalogue/page-3.html
```

只有數字不同，所以可以用迴圈產生網址。

先只印出網址，確認規律正確，再真的去抓：

```python
for page in range(1, 4):
    print(f"https://books.toscrape.com/catalogue/page-{page}.html")
```

- `range(1, 4)` 會產生 1、2、3，**不包含 4**。
- `f"...{page}..."` 會把 `page` 的值放進文字裡。
- 縮排的那一行會重複執行。

### 1. 把「抓一頁」包成函式

```python
import time
import requests
from bs4 import BeautifulSoup
import pandas as pd
```

#### AI 操作 1：把上週的程式變成函式

**問 Gemini：**

```text
這是我抓第 1 頁的爬蟲：
（貼上第 4 週的程式）

請改成函式 get_page(page)：
- 網址的頁數由 page 決定
- timeout 設 10 秒，編碼用 utf-8
- 狀態碼不正常時，用 raise_for_status() 產生錯誤
- 每本書存成字典，欄位是：書名、價格、評分、頁數
- 回傳整頁的清單，不要轉成資料表

最後印出 len(get_page(1))。
```

```python
# 貼上 Gemini 給的程式（AI 操作 1）
```

**檢查：** 結果是 20。再試 `get_page(3)[0]`，和網站第 3 頁的第一本書核對。如果一直無法完成，可以先使用第 6 週講義中的版本。

把工作分成兩層會比較清楚：`get_page` 只負責一頁，外面的迴圈負責決定要抓哪幾頁。

### 2. 先認識 try 和 except

程式遇到錯誤時，預設會整個停掉。

```python
for text in ["50", "免費", "30"]:
    try:
        print("數字：", int(text))
    except ValueError:
        print("無法轉換：", text)
```

「免費」不能轉成數字，但程式沒有停，還是繼續處理了 30。

`except` 後面要寫清楚是哪一種錯誤。如果什麼錯都接住，連自己打錯字的錯誤也會被藏起來。

### 3. 抓三頁，並處理錯誤

```python
all_rows = []
for page in range(1, 4):
    try:
        rows = get_page(page)
        all_rows.extend(rows)
        print("第", page, "頁完成，共", len(rows), "本")
    except requests.RequestException as error:
        print("第", page, "頁失敗：", error)
    time.sleep(1)                    # 每頁停 1 秒，不要造成網站負擔

books = pd.DataFrame(all_rows)
print("總共：", len(books), "本")
```

- `try` 裡面放可能出錯的程式。
- `except` 說明出錯時要做什麼。這裡是印出訊息，再繼續下一頁。
- `append` 一次加入一個，`extend` 一次加入一整串。這裡每頁有 20 本，所以用 `extend`。
- `timeout=10` 代表最多等 10 秒，避免程式一直卡住。

### 4. 失敗時再試一次

網路偶爾會不穩，等一下再試通常就好了。

#### AI 操作 2：加上重試功能

**問 Gemini：**

```text
我有一個函式 get_page(page)，失敗時會產生 requests.RequestException。
請寫 get_page_retry(page, times=3)：
- 成功就立刻回傳結果
- 失敗就印出第幾次失敗，等 2 秒、4 秒再試，每次更久
- 全部失敗就回傳空清單
不要修改原本的 get_page。
最後測試第 2 頁，印出有幾本。
```

```python
# 貼上 Gemini 給的程式（AI 操作 2）
```

**檢查：** 結果是 20。請指出：哪一行讓它成功後就不再重試？

**接著追問：**

```text
我要怎麼故意讓它失敗，來測試重試功能？請不要攻擊或大量請求網站。
```

- 成功時，`return` 會立刻離開函式，不會再試。
- 每次失敗後等更久，讓網站有時間恢復。
- 全部失敗就回傳空清單，後面的程式才不會出錯。

重試只適合暫時的問題。如果是 403 或 404，再試幾次結果也一樣，應該停下來找原因。

### 5. 檢查有沒有漏掉

```python
print(books["頁數"].value_counts().sort_index())
print("重複的書名：", books["書名"].duplicated().sum())
```

每頁應該都是 20 本。如果有一頁是 18，就要回頭查原因。

### 6. 存成 CSV

```python
books.to_csv("books.csv", index=False, encoding="utf-8-sig")
```

`utf-8-sig` 可以避免用 Excel 開啟時出現亂碼。

# 第二節：JSON 與開放資料

### 觀念：有 API 就不用爬網頁

JSON 是電腦之間交換資料的格式，看起來像這樣：

```json
[
  {"sna": "YouBike2.0_校門口", "sarea": "大安區", "available_rent_bikes": 18},
  {"sna": "YouBike2.0_圖書館", "sarea": "大安區", "available_rent_bikes": 3}
]
```

`[ ]` 是一串資料，`{ }` 是其中一筆，冒號左邊是欄位名稱，右邊是值。

### 7. 一層一層拿出資料

JSON 讀進 Python 後，就是第 1 週學過的清單和字典。

```python
import json

text = """
{
  "店名": "校園飲料店",
  "地址": {"縣市": "台北市", "行政區": "大安區"},
  "菜單": [
    {"品項": "奶茶", "單價": 50},
    {"品項": "紅茶", "單價": 30}
  ]
}
"""
shop = json.loads(text)
print(shop["店名"])
print(shop["地址"]["行政區"])
print(shop["菜單"][0]["品項"])
```

讀最後一行時，由左到右：打開「菜單」→ 拿第 1 個 → 看「品項」。

看到陌生的 JSON，先用這幾行弄清楚結構：

```python
print("最外層是：", type(shop))
print("有哪些名稱：", list(shop.keys()))
print("菜單有幾項：", len(shop["菜單"]))
```

#### AI 操作 3：請 AI 帶你走進 JSON

**問 Gemini：**

```text
這是一段 JSON：
（貼上上面的飲料店 JSON）

1. 請用樹狀圖畫出它的結構。
2. 我想拿到「紅茶的單價」，請一步一步說明路徑，先不要給程式。
3. 等我回答後，再告訴我對不對。
```

```python
# 自己寫，再請 Gemini 檢查（AI 操作 3）
```

**檢查：** 先自己寫出程式，執行後應該得到 30。

### 8. 讀取台北市 YouBike 即時資料

```python
url = "https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json"
response = requests.get(url, timeout=20)
response.raise_for_status()
data = response.json()

print("站點數：", len(data))
print("第一站：", data[0]["sna"])
```

### 9. 變成資料表

```python
bikes = pd.DataFrame(data)
bikes = bikes[["sna", "sarea", "Quantity", "available_rent_bikes", "available_return_bikes"]]
bikes.columns = ["站名", "行政區", "總車位", "可借", "可還"]
bikes.head()
```

欄位名稱要和資料完全相同，包括大小寫。欄位說明可以在[資料集頁面](https://data.gov.tw/dataset/137993)查到。

### 10. 哪些站快沒車了？

```python
few = bikes[bikes["可借"] <= 2]
print("可借 2 輛以下的站：", len(few))
few.groupby("行政區").size().sort_values(ascending=False)
```

### 11. 用比例比較才公平

一個站有 10 個車位，另一個有 80 個，都剩 5 輛，情況並不一樣。

#### AI 操作 4：計算比例並比較行政區

**問 Gemini：**

```text
我的資料表叫 bikes，欄位有：站名、行政區、總車位、可借、可還。
1. 新增「可借比例」＝可借 ÷ 總車位 × 100，四捨五入到小數一位。
2. 依行政區分組，先分別加總可借和總車位，再計算比例，存成 area。
3. 把 area 由低到高排列並顯示。
總車位可能是 0，請處理這種情況。
```

```python
# 貼上 Gemini 給的程式（AI 操作 4）
```

**檢查：** 挑一個站手算比例。再確認行政區是「先加總再相除」，不是把每站的比例直接平均。

**接著追問：**

```text
「先加總再相除」和「把每站比例平均」有什麼不同？請用兩個車站當例子。
```

> 這是「抓取當下」的情況。早上和傍晚的結果可能完全不同，所以報告一定要寫抓取時間。

### 12. 帶參數的 API

有些 API 要先說明想查什麼，例如地點和天數。這些條件叫做**參數**。

```python
params = {
    "latitude": 25.03,
    "longitude": 121.56,
    "hourly": "temperature_2m",
    "timezone": "Asia/Taipei",
    "forecast_days": 1
}
response = requests.get("https://api.open-meteo.com/v1/forecast", params=params, timeout=20)
response.raise_for_status()
weather = response.json()

temp = pd.DataFrame({
    "時間": weather["hourly"]["time"],
    "氣溫": weather["hourly"]["temperature_2m"]
})
print("今天最高溫：", temp["氣溫"].max())
temp.head()
```

- `requests` 會自動把參數接到網址後面，變成 `?latitude=25.03&longitude=121.56...`。
- 改變經緯度，就能查其他城市。
- 可以用的參數寫在 [Open-Meteo 說明文件](https://open-meteo.com/en/docs)。使用任何 API 前，都要先看說明。

#### AI 操作 5：看說明文件，改寫 API

**問 Gemini：**

```text
這是我的程式：（貼上天氣程式）
這是 API 說明文件中，關於降雨機率的內容：
（從說明文件複製 precipitation_probability 那一段）

請多抓每小時的降雨機率，加到資料表的「降雨機率」欄，
再用 plotly.express 畫出氣溫的折線圖。
只能使用我貼上的參數名稱，不要自己猜。
```

```python
# 貼上 Gemini 給的程式（AI 操作 5）
```

**檢查：** 資料表有 24 列、3 欄。AI 有時會編出不存在的參數，所以要附上官方說明，不要只靠它的記憶。

### 13. 三種取得資料的方式

| 方式 | 優點 | 缺點 |
|---|---|---|
| 下載 CSV | 最簡單 | 通常不是即時資料 |
| 使用 API | 格式固定，可以取得最新資料 | 要看懂說明，有時需要申請金鑰 |
| 爬網頁 | 沒有 API 時的選擇 | 網站改版就會壞，也要注意規範 |

選擇的順序是：先找下載檔，再找 API，最後才考慮爬網頁。

## 練習

1. 把抓取的範圍改成 1 到 5 頁，確認總共有 100 本。
2. 把範圍改成 49 到 52 頁。這個網站只有 50 頁，會發生什麼事？
3. 找出你家或學校附近的三個 YouBike 站，顯示可借車數。請自己寫提問，記得說明資料表和欄位名稱。

## 下課前檢查

- [ ] 我的爬蟲能抓多頁，而且每頁有停 1 秒
- [ ] 其中一頁失敗時，程式不會整個停掉
- [ ] 我能說出爬網頁和使用 API 的差別
- [ ] 我選好了三個 YouBike 站，第 8 週會用到
