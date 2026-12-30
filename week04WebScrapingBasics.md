# 第 4 週：認識網頁結構，抓下第一頁

今天你會寫出第一個爬蟲，把網頁上 20 本書的書名、價格和評分變成資料表。

| 節次 | 內容 |
|---|---|
| 第一節 | 網頁如何運作、HTML 結構、爬蟲規範、抓下一頁資料 |
| 第二節 | 選擇器、處理找不到的資料、網址與詳細頁、常見的爬蟲困難 |

# 第一節：抓下第一頁

## 觀念 0：打開網頁時發生什麼事？

1. 瀏覽器向網站的伺服器送出**請求**：「請給我這一頁。」
2. 伺服器送回**回應**，裡面有狀態碼和 HTML。
3. 瀏覽器把 HTML 畫成你看到的畫面。

爬蟲做的是一樣的事，只是用 Python 代替瀏覽器，而且只取出需要的部分。

| 狀態碼 | 意思 | 該怎麼做 |
|---|---|---|
| 200 | 成功 | 繼續 |
| 403 | 網站拒絕 | 停止，不要想辦法繞過 |
| 404 | 找不到頁面 | 檢查網址 |
| 429 | 請求太多次 | 停下來，放慢速度 |
| 500 | 網站本身出錯 | 晚點再試 |

## 觀念 1：網頁是由標籤組成的

瀏覽器看到的畫面，背後是 HTML。例如一本書大概長這樣：

```html
<article class="product_pod">
  <p class="star-rating Three"></p>
  <h3><a title="Sophie's World">Sophie's World</a></h3>
  <p class="price_color">£15.94</p>
</article>
```

- `article`、`p`、`a` 是**標籤**，代表一塊內容。
- `class="price_color"` 是**類別**，像是貼在上面的名牌。
- 爬蟲就是依照標籤和名牌，找到要的內容。

標籤可以一層包一層。在上面的例子中，`a` 在 `h3` 裡面，`h3` 在 `article` 裡面，就像資料夾裡還有資料夾。

`title="Sophie's World"` 叫做**屬性**，是標籤附帶的資訊。網頁上太長的書名會被截短，完整書名就藏在這個屬性裡。

## 觀念 2：可以爬，不代表可以隨便爬

動手前先檢查：

1. **有沒有提供下載或 API？** 有的話優先使用，比爬網頁穩定。
2. **網站允許嗎？** 查看使用條款，以及網址後面加上 `/robots.txt` 的內容。
3. **有沒有個人資料？** 有就不要抓。
4. **會不會造成負擔？** 每抓一頁至少停 1 秒。
5. **需要登入嗎？** 需要登入才能看的內容，不要抓。

`robots.txt` 是網站寫給爬蟲看的說明，大概長這樣：

```text
User-agent: *
Disallow: /member/
```

意思是：所有爬蟲都不要抓 `/member/` 底下的頁面。

今天用的 [Books to Scrape](https://books.toscrape.com/) 是專門給人練習爬蟲的網站，書價和評分都是隨機產生的。

### AI 操作 1：讀懂 robots.txt

**問 Gemini：**

```text
這是一個網站的 robots.txt：
User-agent: *
Disallow: /member/
Crawl-delay: 5

請用高中生看得懂的方式，說明爬蟲可以做什麼、不可以做什麼。
另外，有哪些事情是 robots.txt 沒有告訴我，我還要去哪裡確認？
```

**檢查：** 有沒有提到要看使用條款和個人資料？AI 說可以，不代表網站真的允許，最後要自己查看原始頁面。

## 跟著做

### 1. 先用眼睛看

打開網站，在一本書的價格上按右鍵，選「檢查」。找到 `price_color` 了嗎？

### 2. 下載網頁

```python
import requests
from bs4 import BeautifulSoup
import pandas as pd

url = "https://books.toscrape.com/catalogue/page-1.html"
response = requests.get(url, timeout=10)
response.encoding = "utf-8"
print("狀態碼：", response.status_code)
```

`200` 代表成功，`404` 代表找不到頁面。

### 3. 找到所有的書

```python
soup = BeautifulSoup(response.text, "html.parser")
books = soup.select("article.product_pod")
print("找到幾本書：", len(books))
```

`select("article.product_pod")` 的意思是：找出標籤是 `article`、名牌是 `product_pod` 的所有區塊。

### 4. 先拆解一本

#### AI 操作 2：請 AI 讀 HTML

在「檢查」畫面找到一本書的 `article`，按右鍵 →「複製」→「複製元素」。

**問 Gemini：**

```text
我用 Python 的 requests 和 BeautifulSoup 練習爬蟲。
這是網頁中一本書的 HTML：
（貼上複製的 HTML）

我想抓完整書名、價格和星星評分。
請告訴我各要用什麼選擇器，並指出你是從 HTML 的哪裡看出來的。
先不要寫完整程式。
```

**檢查：** 和下面的程式比較，選擇器一樣嗎？寫法不同沒關係，能找到相同內容就可以。


```python
book = books[0]
print("書名：", book.select_one("h3 a")["title"])
print("價格：", book.select_one("p.price_color").text)
print("評分：", book.select_one("p.star-rating")["class"][1])
```

先確認一本是對的，再處理全部。這樣出錯時比較好找原因。

### 5. 處理全部

#### AI 操作 3：從一本變成二十本

**問 Gemini：**

```text
我已經能抓一本書，程式是：
（貼上步驟 4 的程式）

books 是全部 20 本書的清單。
請用 for 迴圈抓全部的書，每本書存成字典，
最後變成 pandas 資料表 df，欄位是：書名、價格、評分。
請加上中文註解。
```

```python
# 貼上 Gemini 給的程式（AI 操作 3）
```

**檢查：** `df` 要有 20 列。挑第 5 本，和網頁核對書名、價格。

**接著追問：**

```text
請用「準備空清單、逐本取出、放進清單、變成資料表」四個步驟，
指出每一步是程式的哪一行。
```

# 第二節：寫出更穩定的爬蟲

## 6. 選擇器：告訴程式要找什麼

用一小段 HTML 來練習，不需要連線。

```python
sample = """
<div id="shop">
  <h2>飲料店</h2>
  <p class="item">奶茶 <span class="price">50</span></p>
  <p class="item">紅茶 <span class="price">30</span></p>
  <a href="/menu">完整菜單</a>
</div>
"""
s = BeautifulSoup(sample, "html.parser")

print(s.select_one("h2").text)
print(s.select_one(".price").text)
print([p.text for p in s.select(".price")])
print(s.select_one("#shop a")["href"])
```

| 寫法 | 意思 |
|---|---|
| `h2` | 標籤是 h2 |
| `.price` | 類別是 price（前面有一點） |
| `#shop` | 編號是 shop（前面有井字號） |
| `p.item` | 標籤是 p，而且類別是 item |
| `#shop a` | shop **裡面**的 a（中間有空格） |

- `select_one()` 只拿第一個；`select()` 拿全部，結果是清單。
- `.text` 拿文字；`["href"]` 拿屬性。

有沒有空格差很多：`p.item` 是同一個標籤，`p .item` 則是「p 裡面的 item」。

## 7. 找不到時怎麼辦？

`select_one()` 找不到時會得到 `None`，也就是「什麼都沒有」。對 `None` 使用 `.text` 就會出錯：

```text
AttributeError: 'NoneType' object has no attribute 'text'
```

### AI 操作 4：請 AI 除錯，再寫成函式

**問 Gemini：**

```text
我執行 books[0].select_one("p.price").text，出現：
AttributeError: 'NoneType' object has no attribute 'text'

這是一本書的 HTML：（貼上 HTML）

1. 請說明原因。
2. 請寫一個函式 get_text(block, selector)：
   找得到就回傳去掉前後空白的文字，找不到就回傳空字串。
3. 用 books[0] 測試 "p.price_color" 和 "p.discount"。
```

```python
# 貼上 Gemini 給的程式（AI 操作 4）
```

**檢查：** 第一個測試有價格，第二個是空白，而且程式沒有停掉。

`strip()` 會去掉前後的空白和換行。這樣缺少一個欄位時，程式會留下空白，不會整個停掉。

但如果**每一筆**都是空白，問題多半是選擇器寫錯，或網站改版了。

## 8. 相對網址與完整網址

網頁裡的連結常常只寫一半：

```python
from urllib.parse import urljoin

link = books[0].select_one("h3 a")["href"]
full_link = urljoin(url, link)
print("網頁中的寫法：", link)
print("完整網址：", full_link)
```

`urljoin` 會根據目前頁面的網址，把缺少的部分補上。

## 9. 進入詳細頁

列表頁沒有書的分類，要進入每本書的頁面才看得到。流程是：**列表頁 → 取得連結 → 詳細頁 → 取出資料。**

### AI 操作 5：進入詳細頁抓分類

**問 Gemini：**

```text
full_link 是一本書的詳細頁網址。
請用 requests 和 BeautifulSoup 下載這一頁，編碼用 utf-8，timeout 設 10 秒。
頁面上方的路徑在 ul.breadcrumb 裡，像是 Home / Books / 分類 / 書名。
請印出這本書的分類。只抓這一本，不要用迴圈。
```

```python
# 貼上 Gemini 給的程式（AI 操作 5）
```

**檢查：** 到網站打開同一本書，核對分類。如果印出 `Books`，代表拿錯位置，把結果告訴 Gemini 請它修正。

**接著追問：**

```text
如果 20 本都要抓分類，總共會多送出幾次請求？要怎麼避免造成網站負擔？
```

20 本書就要多送出 20 次請求。所以抓詳細頁以前，先問自己：真的需要這個欄位嗎？

## 10. 有些網頁為什麼抓不到？

| 情況 | 你會看到 | 做法 |
|---|---|---|
| 內容由 JavaScript 載入 | 畫面上有資料，抓下來卻沒有 | 找看看有沒有公開的 API |
| 需要登入 | 抓到的是登入頁 | 不要抓 |
| 網站拒絕爬蟲 | 403 或驗證畫面 | 停止，改找開放資料 |
| 網站改版 | 選擇器全部找不到 | 重新檢查 HTML |

判斷第一種情況很簡單：在 `response.text` 裡搜尋畫面上的文字。

```python
print("找得到嗎：", "price_color" in response.text)
```

## 練習

1. 請 Gemini 修改你的程式，多抓一欄「庫存狀態」，去掉前後的空白。記得附上 HTML。
2. 把網址的 `page-1` 改成 `page-3`，結果有什麼不同？
3. 把 `price_color` 故意改成 `price`，看看出現什麼錯誤，並請 Gemini 解釋。

第 3 題的錯誤很重要。以後網站改版時，你會看到一樣的訊息。

## 下課前檢查

- [ ] 我的資料表有 20 列，而且有庫存狀態
- [ ] 我能說出爬蟲前要檢查的三件事
- [ ] 我看過 `NoneType` 錯誤，也知道它代表「找不到」
