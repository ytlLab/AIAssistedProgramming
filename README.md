# AI 協作程式語言

用 AI 協助寫程式，完成資料分析、網路爬蟲和自動化通知三個作品。

這是為高中生設計的 10 週課程，每週 2 小時，不需要程式基礎。學生負責提出需求、檢查結果和說明程式，AI 協助撰寫與除錯。

## 課程大綱

| 週 | 講義 | 開啟教材 | 作品 |
|---|---|---|---|
| 1 | [讀懂資料，請 AI 幫忙改程式](week01ReadingData.md) | [Colab](https://colab.research.google.com/github/ytlLab/AIProgramming/blob/main/notebooks/week01.ipynb) |  |
| 2 | [清理有錯誤的資料](week02CleaningData.md) | [Colab](https://colab.research.google.com/github/ytlLab/AIProgramming/blob/main/notebooks/week02.ipynb) |  |
| 3 | [用圖表回答問題](week03VisualizingData.md) | [Colab](https://colab.research.google.com/github/ytlLab/AIProgramming/blob/main/notebooks/week03.ipynb) | 作品 1：資料分析報告（25%） |
| 4 | [認識網頁結構，抓下第一頁](week04WebScrapingBasics.md) | [Colab](https://colab.research.google.com/github/ytlLab/AIProgramming/blob/main/notebooks/week04.ipynb) |  |
| 5 | [抓多頁資料，認識 JSON](week05MultiPageAndJson.md) | [Colab](https://colab.research.google.com/github/ytlLab/AIProgramming/blob/main/notebooks/week05.ipynb) |  |
| 6 | [整理抓到的資料](week06BuildingDataset.md) | [Colab](https://colab.research.google.com/github/ytlLab/AIProgramming/blob/main/notebooks/week06.ipynb) | 作品 2：爬蟲資料集（30%） |
| 7 | [做一個會寄信的通知系統](week07EmailNotification.md) | [任務單](week07TaskSheet.md)、[範本](templates/week07_notify_template.gs) |  |
| 8 | [自動抓資料、定時執行](week08ScheduledAutomation.md) | [範本](templates/week08_auto_update.gs) |  |
| 9 | [打造自己的通知系統](week09NotificationProject.md) |  | 作品 3：自動通知系統（45%） |
| 10 | [發表與現場修改](week10FinalPresentation.md) |  | 作品 3 發表 |

## 三個作品

1. **資料分析報告**：清理有錯誤的資料，用三張圖表回答一個問題。
2. **爬蟲資料集**：抓取多頁資料，清理、檢查並分析。
3. **自動通知系統**：定時檢查資料，符合條件就寄信，而且不重複寄送。

評分方式：功能 50%、測試 25%、說明 25%。

## 使用工具

| 工具 | 用途 | 週次 |
|---|---|---|
| Google Colab | 執行 Python | 1–6 |
| Google 試算表與 Apps Script | 自動化與寄信 | 7–10 |
| Gemini | 協助寫程式、除錯和討論 | 1–10 |

請使用學校的 Google 帳號。各項服務是否開放，由學校管理員設定。

## 怎麼開始

1. 點課程大綱中的「Colab」開啟筆記本。
2. 選「檔案」→「在雲端硬碟中儲存複本」，再開始修改。
3. 另開一個分頁使用 Gemini，並依照講義的「AI 操作」進行。
4. 第 7 週起，把範本貼到試算表的 Apps Script。

## 和 AI 合作的四個步驟

1. **說清楚**：我有什麼、想要什麼、有什麼限制。
2. **看一遍**：貼上前先看程式。
3. **執行**：有錯誤，就把完整訊息貼回去。
4. **檢查**：確認答案正確，再決定要不要追問。

## 使用時請注意

- 不要把姓名、學號、電話、成績或密碼貼給 AI，也不要上傳到 GitHub。
- 爬蟲前先查看網站規範，每抓一頁至少停 1 秒。
- 不再使用自動通知時，請執行 `stopAuto` 停止。

## 資料來源

- [Books to Scrape](https://books.toscrape.com/)：爬蟲練習網站，價格和評分為隨機產生。
- [YouBike2.0 臺北市公共自行車即時資訊](https://data.gov.tw/dataset/137993)：政府資料開放授權條款第 1 版。
- [Open-Meteo](https://open-meteo.com/)：天氣資料，CC BY 4.0，免費版限非商業用途。

## 檔案結構

```text
AIProgramming/
├── README.md
├── week01ReadingData.md … week10FinalPresentation.md
├── week07TaskSheet.md
├── notebooks/    第 1 到 6 週的 Colab 筆記本
└── templates/    第 7、8 週的 Apps Script 範本
```
