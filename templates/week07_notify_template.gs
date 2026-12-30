/**
 * 第 7 週範本：YouBike 車輛不足通知
 * 第一次使用：貼上全部程式 → 儲存 → 選擇 setupSheet → 執行
 *
 * @OnlyCurrentDoc
 * （上面這行讓程式只要求存取「目前這份試算表」，請不要刪除）
 */

// ==================== 1. 設定區 ====================
const SHEET_NAME = "監控清單";
const TEST_MODE = true;   // true：只預覽，不寄信；false：真的寄信給自己
const MAX_MAILS = 5;      // 每次執行最多寄幾封，避免寫錯時一直寄

// ==================== 2. 學生修改區 ====================

// 什麼情況要通知？要通知就回傳 true，不用通知就回傳 false
function shouldNotify(bikes, limit) {
  return bikes < limit;
}

// 信件主旨
function makeSubject(name, bikes, limit) {
  return "【車輛不足】" + name;
}

// 信件內容（\n 代表換行）
function makeBody(name, bikes, limit) {
  return name + " 目前只剩 " + bikes + " 輛車。\n" +
         "你設定的通知門檻是 " + limit + " 輛。";
}

// ==================== 3. 系統區（這週先不要改） ====================

// 主程式：逐列檢查，需要時通知
function checkAndNotify() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) {
    Logger.log("找不到「" + SHEET_NAME + "」工作表，請先執行 setupSheet。");
    return;
  }
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    Logger.log("目前沒有資料。");
    return;
  }

  // A 站名、B 可借車輛、C 通知門檻、D 通知狀態
  const rows = sheet.getRange(2, 1, lastRow - 1, 4).getValues();
  let count = 0;

  for (let i = 0; i < rows.length; i++) {
    const name = rows[i][0];
    const bikes = rows[i][1];
    const limit = rows[i][2];
    const oldStatus = rows[i][3];
    if (name === "" && bikes === "" && limit === "") continue; // 跳過空白列

    let newStatus = "正常";

    if (name === "" || !isValidNumber(bikes) || !isValidNumber(limit)) {
      newStatus = "資料有誤";
    } else if (shouldNotify(bikes, limit)) {
      if (oldStatus === "已通知") {
        newStatus = "已通知";              // 通知過了，不重複寄
      } else if (count >= MAX_MAILS) {
        newStatus = "等待通知";            // 超過上限，下次再寄
      } else {
        const subject = makeSubject(name, bikes, limit);
        const body = makeBody(name, bikes, limit);
        if (TEST_MODE) {
          Logger.log("【預覽，沒有寄出】\n主旨：" + subject + "\n內容：" + body);
          newStatus = "測試：會通知";
        } else {
          sendToMe(subject, body);
          Logger.log("已寄出：" + subject);
          newStatus = "已通知";
        }
        count++;
      }
    }

    // 每列處理完就立刻記錄，後面就算出錯，也不會重複寄前面的信
    sheet.getRange(i + 2, 4).setValue(newStatus);
  }
  Logger.log("檢查完成，本次" + (TEST_MODE ? "預覽 " : "寄出 ") + count + " 封。");
}

// 數字必須是 0 以上；空白和文字都算有誤
function isValidNumber(value) {
  return typeof value === "number" && value >= 0;
}

// 只寄給執行程式的人自己
function sendToMe(subject, body) {
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), subject, body);
}

// 建立練習資料；工作表已存在時不會覆蓋
function setupSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (book.getSheetByName(SHEET_NAME)) {
    Logger.log("「" + SHEET_NAME + "」已經存在，沒有變更任何資料。");
    return;
  }
  const data = [
    ["站名", "可借車輛", "通知門檻", "通知狀態"],
    ["校門口站", 2, 5, ""],
    ["圖書館站", 12, 5, ""],
    ["捷運站", 5, 5, ""],
    ["體育館站", 0, 3, ""],
    ["公園站", "", 5, ""],
    ["夜市站", 8, 5, ""]
  ];
  const sheet = book.insertSheet(SHEET_NAME);
  sheet.getRange(1, 1, data.length, 4).setValues(data);
  sheet.getRange(1, 1, 1, 4).setFontWeight("bold");
  sheet.setFrozenRows(1);
  Logger.log("練習資料建立完成。");
}

// 清空通知狀態，讓你可以重新測試
function resetStatus() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return;
  sheet.getRange(2, 4, sheet.getLastRow() - 1, 1).clearContent();
  Logger.log("通知狀態已清空。");
}
