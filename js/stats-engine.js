/* =========================================================
   บ้านคิดส์เก่ง Tutor By Feen — Exam Statistics & Payment Slip Engine
   Records every topic/unit attempt (Individual + Overall Enrolled)
   Members-Only Access for Enrolled & Verified Students
   ========================================================= */

(function () {
  'use strict';

  const STATS_KEY = 'ks_exam_stats_v1';
  const PAYMENTS_KEY = 'ks_payment_records_v1';
  const STUDENT_KEY = 'ks_student_profile_v1';

  // Seed sample enrolled cohort records so Overall Stats are rich immediately
  const SEED_COHORT = [
    { id: 'seed-1', studentId: 'FEEN-1001', studentName: 'ด.ช.ต้นกล้า ใจดี', studentNickname: 'ต้นกล้า', grade: 1, subject: 'math', topic: 'คาบที่ 2: การบวกและการลบไม่เกิน 20', score: 5, total: 5, percent: 100, timestamp: '2026-12-10T09:15:00' },
    { id: 'seed-2', studentId: 'FEEN-1002', studentName: 'ด.ญ.ใบบัว สุขสันต์', studentNickname: 'ใบบัว', grade: 4, subject: 'science', topic: 'คาบที่ 2: ระบบสุริยะและข้างขึ้น-ข้างแรม', score: 4, total: 5, percent: 80, timestamp: '2026-12-11T10:30:00' },
    { id: 'seed-3', studentId: 'FEEN-1003', studentName: 'ด.ช.ภูผา รักเรียน', studentNickname: 'ภูผา', grade: 5, subject: 'english', topic: 'คาบที่ 1: Past Simple Tense & Comparatives', score: 5, total: 5, percent: 100, timestamp: '2026-12-11T14:20:00' },
    { id: 'seed-4', studentId: 'FEEN-1004', studentName: 'ด.ญ.น้ำใส ฉลาดล้ำ', studentNickname: 'น้ำใส', grade: 6, subject: 'thai', topic: 'คาบที่ 1: คำราชาศัพท์ ประโยค 3 ชนิด', score: 4, total: 5, percent: 80, timestamp: '2026-12-12T16:10:00' },
    { id: 'seed-5', studentId: 'FEEN-1005', studentName: 'ด.ช.ธันวา ก้าวหน้า', studentNickname: 'ธันวา', grade: 6, subject: 'social', topic: 'คาบที่ 1: สมัยรัตนโกสินทร์และอาเซียน', score: 5, total: 5, percent: 100, timestamp: '2026-12-12T17:05:00' }
  ];

  function getStudent() {
    try {
      const raw = localStorage.getItem(STUDENT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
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

  function recordAttempt({ grade, subject, topic, score, total }) {
    const student = getStudent();
    if (!student || !total) return; // Only record official stats for enrolled students
    const list = loadStats();
    const percent = Math.round((Number(score) / Number(total)) * 100);
    list.unshift({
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
      timestamp: new Date().toISOString()
    });
    saveStats(list);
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
    try {
      localStorage.setItem(PAYMENTS_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function isDuplicateSlip(fingerprint) {
    return loadPayments().some((p) => p.fingerprint === fingerprint);
  }

  window.KS_STATS = {
    loadStats,
    recordAttempt,
    loadPayments,
    savePayment,
    isDuplicateSlip
  };
})();
