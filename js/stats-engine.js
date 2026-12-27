/* =========================================================
   บ้านคิดส์เก่ง Tutor By Feen — Exam Statistics & Google Sheet Sync Engine
   Google Sheet ID: 1QtiNSh4Dvl0InIglaSmEZ-qsy4GL5yl5ZPqruy-IYSk
   ========================================================= */

(function () {
  'use strict';

  const STATS_KEY = 'ks_exam_stats_v1';
  const PAYMENTS_KEY = 'ks_payment_records_v1';
  const STUDENT_KEY = 'ks_student_profile_v1';
  const GSHEET_URL_KEY = 'ks_gsheet_webapp_url_v1';

  const GOOGLE_SHEET_ID = '1QtiNSh4Dvl0InIglaSmEZ-qsy4GL5yl5ZPqruy-IYSk';
  const GOOGLE_SHEET_LINK = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/edit`;

  const SEED_COHORT = [
    { id: 'seed-1', studentId: 'FEEN-1001', studentName: 'ด.ช.ต้นกล้า ใจดี', studentNickname: 'ต้นกล้า', grade: 1, subject: 'math', topic: 'คาบที่ 2: การบวกและการลบไม่เกิน 20', score: 5, total: 5, percent: 100, timestamp: '2026-12-10T09:15:00', synced: true },
    { id: 'seed-2', studentId: 'FEEN-1002', studentName: 'ด.ญ.ใบบัว สุขสันต์', studentNickname: 'ใบบัว', grade: 4, subject: 'science', topic: 'คาบที่ 2: ระบบสุริยะและข้างขึ้น-ข้างแรม', score: 4, total: 5, percent: 80, timestamp: '2026-12-11T10:30:00', synced: true },
    { id: 'seed-3', studentId: 'FEEN-1003', studentName: 'ด.ช.ภูผา รักเรียน', studentNickname: 'ภูผา', grade: 5, subject: 'english', topic: 'คาบที่ 1: Past Simple Tense & Comparatives', score: 5, total: 5, percent: 100, timestamp: '2026-12-11T14:20:00', synced: true },
    { id: 'seed-4', studentId: 'FEEN-1004', studentName: 'ด.ญ.น้ำใส ฉลาดล้ำ', studentNickname: 'น้ำใส', grade: 6, subject: 'thai', topic: 'คาบที่ 1: คำราชาศัพท์ ประโยค 3 ชนิด', score: 4, total: 5, percent: 80, timestamp: '2026-12-12T16:10:00', synced: true },
    { id: 'seed-5', studentId: 'FEEN-1005', studentName: 'ด.ช.ธันวา ก้าวหน้า', studentNickname: 'ธันวา', grade: 6, subject: 'social', topic: 'คาบที่ 1: สมัยรัตนโกสินทร์และอาเซียน', score: 5, total: 5, percent: 100, timestamp: '2026-12-12T17:05:00', synced: true }
  ];

  function getStudent() {
    try {
      const raw = localStorage.getItem(STUDENT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function getSheetWebAppUrl() {
    try {
      return (localStorage.getItem(GSHEET_URL_KEY) || '').trim();
    } catch (e) {
      return '';
    }
  }

  function setSheetWebAppUrl(url) {
    try {
      localStorage.setItem(GSHEET_URL_KEY, String(url || '').trim());
    } catch (e) {}
  }

  function loadStats() {
    try {
      const raw = localStorage.getItem(STATS_KEY);
      if (raw) return JSON.parse(raw);
      localStorage.setItem(STATS_KEY, JSON.stringify(SEED_COHORT));
      return [...SEED_COHORT];
    } catch (e) {
      return [...SEED_COHORT];
    }
  }

  function saveStats(list) {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  async function pushToGoogleSheet(records) {
    const url = getSheetWebAppUrl();
    if (!url || !records || !records.length) return { ok: false, reason: 'no_url' };
    try {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ sheetId: GOOGLE_SHEET_ID, records })
      });
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: String(e) };
    }
  }

  async function syncPendingToSheet() {
    const url = getSheetWebAppUrl();
    if (!url) return { ok: false, count: 0, message: 'กรุณาวาง Web App URL ของ Google Apps Script ก่อน' };
    const list = loadStats();
    const pending = list.filter((r) => !r.synced);
    if (!pending.length) return { ok: true, count: 0, message: 'ข้อมูลทั้งหมดซิงค์ขึ้น Google Sheet ครบแล้ว' };

    const res = await pushToGoogleSheet(pending);
    if (res.ok) {
      list.forEach((r) => { r.synced = true; });
      saveStats(list);
      return { ok: true, count: pending.length, message: `ส่งคะแนน ${pending.length} รายการขึ้น Google Sheet เรียบร้อยแล้ว!` };
    }
    return { ok: false, count: 0, message: 'ไม่สามารถเชื่อมต่อได้ กรุณาตรวจสอบ Web App URL หรืออินเทอร์เน็ต' };
  }

  async function fetchFromGoogleSheet() {
    const url = getSheetWebAppUrl();
    if (!url) return { ok: false, records: [], message: 'ยังไม่ได้ตั้งค่า Google Apps Script Web App URL' };
    try {
      const res = await fetch(url);
      const json = await res.json();
      if (json && json.ok && Array.isArray(json.records)) {
        const local = loadStats();
        const unsynced = local.filter((r) => !r.synced);
        const merged = [...unsynced, ...json.records];
        if (merged.length) saveStats(merged);
        return { ok: true, records: json.records, message: `ดึงคะแนนจาก Google Sheet สำเร็จ ${json.records.length} รายการ` };
      }
      return { ok: false, records: [], message: 'รูปแบบข้อมูลจาก Google Sheet ไม่ถูกต้อง' };
    } catch (e) {
      return { ok: false, records: [], message: 'ดึงข้อมูลไม่สำเร็จ กรุณาตรวจสอบสิทธิ์ Deploy = Anyone' };
    }
  }

  function recordAttempt({ grade, subject, topic, score, total }) {
    const student = getStudent();
    if (!student || !total) return;
    const list = loadStats();
    const percent = Math.round((Number(score) / Number(total)) * 100);
    const entry = {
      id: 'att-' + Date.now() + '-' + Math.floor(Math.random() * 999),
      studentId: student.id,
      studentName: student.fullName,
      studentNickname: student.nickname,
      grade: Number(grade || student.grade || 1),
      subject: subject || 'math',
      topic: topic || 'แบบทดสอบรวมบทเรียน',
      score: Number(score),
      total: Number(total),
      percent,
      timestamp: new Date().toISOString(),
      synced: false
    };
    list.unshift(entry);
    saveStats(list);

    // Auto-sync to Google Sheet in background if Web App URL is configured
    if (getSheetWebAppUrl()) {
      pushToGoogleSheet([entry]).then((res) => {
        if (res.ok) {
          const latest = loadStats();
          const item = latest.find((x) => x.id === entry.id);
          if (item) {
            item.synced = true;
            saveStats(latest);
          }
        }
      });
    }
  }

  function loadPayments() {
    try {
      const raw = localStorage.getItem(PAYMENTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function savePayment(rec) {
    const list = loadPayments();
    list.unshift(rec);
    try { localStorage.setItem(PAYMENTS_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function isDuplicateSlip(fingerprint) {
    return loadPayments().some((p) => p.fingerprint === fingerprint);
  }

  window.KS_STATS = {
    GOOGLE_SHEET_ID,
    GOOGLE_SHEET_LINK,
    getSheetWebAppUrl,
    setSheetWebAppUrl,
    loadStats,
    recordAttempt,
    syncPendingToSheet,
    fetchFromGoogleSheet,
    pushToGoogleSheet,
    loadPayments,
    savePayment,
    isDuplicateSlip
  };
})();
