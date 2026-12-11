const SHEET_NAME = 'รายการจองโต๊ะ';
const EVENT_NAME = 'งานครบรอบ 50 ปี โรงเรียนส้มป่อยพิทยาคม';
const EVENT_DATE = '30 ธันวาคม 2569';
const PRICE = 1500;

// เรียก setupSystem() หนึ่งครั้งจาก Apps Script เพื่อสร้างชีตและข้อมูลตั้งต้น
function setupSystem() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  sh.clear();
  sh.getRange(1, 1, 1, 6).setValues([['โต๊ะ', 'สถานะ', 'รุ่นที่จอง', 'ชื่อผู้จอง', 'เบอร์โทรศัพท์', 'วันที่จอง']]);
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#dcebd5');
  const booked = new Set([
    'A2','A3',
    'B1','B2','B3',
    'C1',
    'E1','E2','E5','E6',
    'F1',
    'G1',
    'H1','H2','H5','H7','H8',
    'I5','I6','I7','I8',
    'J5','J8'
  ]);
  const rows = [];
  ['A','B'].forEach(r => { for (let n=1;n<=6;n++) rows.push([r+n, booked.has(r+n) ? 'จองแล้ว' : 'ว่าง', '', '', '', '']); });
  'CDEFGHIJK'.split('').forEach(r => { for (let n=1;n<=8;n++) rows.push([r+n, booked.has(r+n) ? 'จองแล้ว' : 'ว่าง', '', '', '', '']); });
  sh.getRange(2, 1, rows.length, 6).setValues(rows);
  sh.autoResizeColumns(1, 6);
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ADMIN_PIN')) props.setProperty('ADMIN_PIN', '123456');
  return 'ตั้งค่าระบบเรียบร้อย จำนวน ' + rows.length + ' โต๊ะ';
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle(EVENT_NAME + ' | ระบบจองโต๊ะจีน')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getSeats() {
  const sh = getSheet_();
  const values = sh.getDataRange().getValues();
  return {
    eventName: EVENT_NAME, eventDate: EVENT_DATE, price: PRICE,
    seats: values.slice(1).filter(r => r[0]).map(r => ({
      id: String(r[0]), status: String(r[1] || 'ว่าง'),
      generation: String(r[2] || '')
    }))
  };
}

function bookSeat(payload) {
  payload = payload || {};
  const id = clean_(payload.id, 5);
  const generation = clean_(payload.generation, 80);
  const name = clean_(payload.name, 100);
  const phone = clean_(payload.phone, 30);
  if (!id || !generation || !name || !phone) throw new Error('กรุณากรอกข้อมูลให้ครบทุกช่อง');
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = getSheet_();
    const row = findSeatRow_(sh, id);
    if (!row) throw new Error('ไม่พบหมายเลขโต๊ะนี้');
    if (sh.getRange(row, 2).getValue() === 'จองแล้ว') throw new Error('โต๊ะนี้มีผู้จองแล้ว กรุณาเลือกโต๊ะอื่น');
    sh.getRange(row, 2, 1, 5).setValues([['จองแล้ว', generation, name, phone, new Date()]]);
    return { success: true, message: 'ส่งข้อมูลจองโต๊ะ ' + id + ' เรียบร้อยแล้ว' };
  } finally {
    lock.releaseLock();
  }
}

function adminUpdate(payload) {
  payload = payload || {};
  const pin = String(payload.pin || '');
  const expected = PropertiesService.getScriptProperties().getProperty('ADMIN_PIN') || '123456';
  if (pin !== expected) throw new Error('รหัสผู้ดูแลไม่ถูกต้อง');
  const id = clean_(payload.id, 5);
  const status = payload.status === 'จองแล้ว' ? 'จองแล้ว' : 'ว่าง';
  const generation = clean_(payload.generation || '', 80);
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = getSheet_();
    const row = findSeatRow_(sh, id);
    if (!row) throw new Error('ไม่พบหมายเลขโต๊ะนี้');
    if (status === 'ว่าง') {
      sh.getRange(row, 2, 1, 5).setValues([['ว่าง', '', '', '', '']]);
    } else {
      sh.getRange(row, 2).setValue('จองแล้ว');
      sh.getRange(row, 3).setValue(generation);
    }
    return { success: true, message: 'บันทึกข้อมูลโต๊ะ ' + id + ' แล้ว' };
  } finally {
    lock.releaseLock();
  }
}

function changeAdminPin(oldPin, newPin) {
  const props = PropertiesService.getScriptProperties();
  if (String(oldPin) !== (props.getProperty('ADMIN_PIN') || '123456')) throw new Error('รหัสเดิมไม่ถูกต้อง');
  if (!/^[0-9]{6,12}$/.test(String(newPin))) throw new Error('รหัสใหม่ต้องเป็นตัวเลข 6-12 หลัก');
  props.setProperty('ADMIN_PIN', String(newPin));
  return 'เปลี่ยนรหัสผู้ดูแลแล้ว';
}

function getSheet_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sh) throw new Error('ยังไม่ได้ตั้งค่าระบบ กรุณาเรียก setupSystem() ก่อน');
  return sh;
}
function findSeatRow_(sh, id) {
  const vals = sh.getRange(2, 1, Math.max(sh.getLastRow()-1, 1), 1).getValues();
  for (let i=0; i<vals.length; i++) if (String(vals[i][0]) === id) return i+2;
  return null;
}
function clean_(v, max) {
  return String(v == null ? '' : v).trim().replace(/[<>]/g, '').slice(0, max);
}


// ก่อนเปิดใช้งานจริง: แก้ค่า PIN ด้านล่าง แล้วเลือกฟังก์ชันนี้กด Run หนึ่งครั้ง
function setAdminPinFromEditor() {
  PropertiesService.getScriptProperties().setProperty('ADMIN_PIN', 'แก้เป็นรหัสตัวเลขใหม่อย่างน้อย 6 หลัก');
}
