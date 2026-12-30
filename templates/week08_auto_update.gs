/**
 * 第 8 週範本：自動抓 YouBike 資料，並定時執行
 * 請在第 7 週的 Apps Script 專案裡「新增指令碼檔案」，再貼上這份程式。
 * 第 7 週的程式要保留，這份會用到它。
 */

const BIKE_URL = "https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json";

// 下載全部站點；失敗時回傳 null
function fetchStations() {
  try {
    const response = UrlFetchApp.fetch(BIKE_URL, { muteHttpExceptions: true });
    if (response.getResponseCode() !== 200) {
      Logger.log("下載失敗，狀態碼：" + response.getResponseCode());
      return null;
    }
    return JSON.parse(response.getContentText());
  } catch (error) {
    Logger.log("下載失敗：" + error);
    return null;
  }
}

// 把所有站名列在「站點清單」工作表，方便複製
function listStations() {
  const stations = fetchStations();
  if (!stations) return;
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName("站點清單") || book.insertSheet("站點清單");
  const rows = [["行政區", "站名"]];
  for (const s of stations) {
    rows.push([s.sarea, s.sna]);
  }
  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, 2).setValues(rows);
  Logger.log("已列出 " + stations.length + " 站。");
}

// 更新「監控清單」B 欄的可借車輛；成功回傳 true
function updateBikes() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) {
    Logger.log("監控清單沒有資料。");
    return false;
  }
  const stations = fetchStations();
  if (!stations) return false;

  // 做一份對照表：站名 → 可借車輛
  const bikesByName = {};
  for (const s of stations) {
    if (s.act === "1") {
      bikesByName[s.sna] = Number(s.available_rent_bikes);
    }
  }

  const count = sheet.getLastRow() - 1;
  const names = sheet.getRange(2, 1, count, 1).getValues();
  const result = [];
  for (const row of names) {
    const name = row[0];
    if (name in bikesByName) {
      result.push([bikesByName[name]]);
    } else {
      if (name !== "") Logger.log("找不到或暫停營運：" + name);
      result.push([""]);
    }
  }
  sheet.getRange(2, 2, count, 1).setValues(result);
  Logger.log("可借車輛更新完成。");
  return true;
}

// 完整流程：先更新資料，成功後才檢查並通知
function runAll() {
  if (updateBikes()) {
    checkAndNotify();
  }
}

// 建立每小時執行一次的觸發條件（會先刪除舊的，避免重複）
function startAuto() {
  stopAuto();
  ScriptApp.newTrigger("runAll").timeBased().everyHours(1).create();
  Logger.log("已開始：每小時執行一次。");
}

// 停止自動執行
function stopAuto() {
  for (const trigger of ScriptApp.getProjectTriggers()) {
    if (trigger.getHandlerFunction() === "runAll") {
      ScriptApp.deleteTrigger(trigger);
    }
  }
  Logger.log("已停止自動執行。");
}
