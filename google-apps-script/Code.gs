/**
 * บ้านคิดส์เก่ง Tutor By Feen — Google Apps Script สำหรับเก็บคะแนนหน่วยการเรียน
 * Google Sheet ID: 1QtiNSh4Dvl0InIglaSmEZ-qsy4GL5yl5ZPqruy-IYSk
 *
 * วิธีติดตั้ง (ทำครั้งเดียว 1 นาที):
 * 1. เปิด Google Sheet: https://docs.google.com/spreadsheets/d/1QtiNSh4Dvl0InIglaSmEZ-qsy4GL5yl5ZPqruy-IYSk/edit
 * 2. เมนูด้านบนเลือก "ส่วนขยาย (Extensions)" -> "Apps Script"
 * 3. ลบโค้ดเดิมแล้ววางโค้ดไฟล์นี้ทั้งหมดลงไป กดบันทึก (Save)
 * 4. กด "ทำให้ใช้งานได้ (Deploy)" -> "การทำให้ใช้งานได้รายการใหม่ (New deployment)"
 *    - ประเภท (Type): เว็บแอป (Web app)
 *    - ดำเนินการในฐานะ (Execute as): ฉัน (Me)
 *    - ผู้ที่มีสิทธิ์เข้าถึง (Who has access): ทุกคน (Anyone)
 * 5. กด Deploy แล้วคัดลอก Web App URL (https://script.google.com/macros/s/.../exec)
 *    ไปวางในหน้าหลังบ้านของเว็บ (admin.html -> แท็บ "📗 Google Sheet")
 */

const SHEET_ID = '1QtiNSh4Dvl0InIglaSmEZ-qsy4GL5yl5ZPqruy-IYSk';
const SHEET_NAME = 'UnitScores';

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow([
      'Timestamp',
      'StudentID',
      'StudentName',
      'Nickname',
      'Grade',
      'Subject',
      'UnitTopic',
      'Score',
      'Total',
      'Percent'
    ]);
  }
  return sheet;
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const sheet = getOrCreateSheet_();
    const rows = Array.isArray(data.records) ? data.records : [data];

    rows.forEach(function (r) {
      sheet.appendRow([
        r.timestamp || new Date().toISOString(),
        r.studentId || 'GUEST',
        r.studentName || 'ผู้เข้าเรียนทั่วไป',
        r.studentNickname || '-',
        r.grade || '',
        r.subject || '',
        r.topic || '',
        Number(r.score || 0),
        Number(r.total || 0),
        Number(r.percent || 0)
      ]);
    });

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, saved: rows.length }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  try {
    const sheet = getOrCreateSheet_();
    const values = sheet.getDataRange().getValues();
    if (values.length <= 1) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, records: [] }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const records = values.slice(1).map(function (row, idx) {
      return {
        id: 'gs-' + (idx + 1),
        timestamp: row[0],
        studentId: String(row[1] || ''),
        studentName: String(row[2] || ''),
        studentNickname: String(row[3] || ''),
        grade: Number(row[4] || 1),
        subject: String(row[5] || 'math'),
        topic: String(row[6] || ''),
        score: Number(row[7] || 0),
        total: Number(row[8] || 0),
        percent: Number(row[9] || 0),
        synced: true
      };
    }).reverse();

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, records: records }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
