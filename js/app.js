/* =========================================================
   บ้านคิดส์เก่ง Tutor By Feen — Core Application
   All-in-One Top Customizer • Feen Mascot • Per-Lesson & Worksheet Games
   ========================================================= */

(function () {
  'use strict';

  const DATA = window.MATH_DATA;
  const I18N = window.KS_I18N;
  const MASCOTS = window.KS_MASCOTS;
  const ILLUS = window.KS_SUBJECT_ILLUS || {};
  const SFX = window.KS_AUDIO || {
    isEnabled: () => false,
    setEnabled: () => {},
    playSchoolBell: () => {},
    playCorrect: () => {},
    playWrong: () => {},
    playTick: () => {},
    playTimeUp: () => {},
    playFanfare: () => {},
    playPageTurn: () => {},
    playSparkle: () => {},
    stopSpeech: () => {},
    teachUnit: () => {}
  };
  if (!DATA || !I18N || !MASCOTS) return;

  const SUBJ_PHOTOS = {
    math: 'assets/3d-math.jpg',
    science: 'assets/3d-science.jpg',
    social: 'assets/3d-social.jpg',
    english: 'assets/3d-english.jpg',
    thai: 'assets/3d-thai.jpg'
  };

  const PREFS_KEY = 'ks_prefs_feen_v2';
  const STUDENT_KEY = 'ks_student_profile_v1';
  const ROSTER_KEY = 'ks_att_roster_v1';
  const ATT_REC_KEY = 'ks_att_records_v1';

  const DEFAULT_PREFS = {
    theme: 'light',
    lang: 'th',
    fontScale: 1,
    palette: 'feen',
    template: 'playful'
  };

  const PALETTES = [
    { id: 'feen', color: '#8b5cf6', label: 'ม่วงพาสเทลฟีน' },
    { id: 'candy', color: '#ec4899', label: 'แคนดี้พาสเทล' },
    { id: 'sky', color: '#2563eb', label: 'ฟ้าสดใส' },
    { id: 'mint', color: '#059669', label: 'เขียวมินต์' },
    { id: 'sunset', color: '#ea580c', label: 'ส้มซันไชน์' },
    { id: 'berry', color: '#db2777', label: 'ชมพูเบอร์รี' },
    { id: 'ocean', color: '#0284c7', label: 'โอเชียนบลู' }
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* =========================================================
     1. Preferences (Day/Night, TH/EN, Font, 7 Palettes, 4 Templates)
     ========================================================= */
  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : { ...DEFAULT_PREFS };
    } catch (e) {
      return { ...DEFAULT_PREFS };
    }
  }

  let prefs = loadPrefs();

  function savePrefs(next) {
    prefs = { ...prefs, ...next };
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {}
    applyPrefs();
  }

  function applyPrefs() {
    const root = document.documentElement;
    root.dataset.theme = prefs.theme;
    root.dataset.palette = prefs.palette;
    root.dataset.template = prefs.template;
    root.lang = prefs.lang;
    root.style.setProperty('--font-scale', String(prefs.fontScale));
  }

  function t(key) {
    const dict = I18N[prefs.lang] || I18N.th;
    return dict[key] || I18N.th[key] || key;
  }

  /* =========================================================
     2. Student Enrollment Profile & Access Gate
     ========================================================= */
  function getStudent() {
    try {
      const raw = localStorage.getItem(STUDENT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveStudent(profile) {
    try { localStorage.setItem(STUDENT_KEY, JSON.stringify(profile)); } catch (e) {}
  }

  function clearStudent() {
    try { localStorage.removeItem(STUDENT_KEY); } catch (e) {}
  }

  function renderEnrollmentModal() {
    let modal = document.getElementById('ks-enroll-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ks-enroll-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    const student = getStudent();
    const selectedAvatar = student && MASCOTS[student.avatar] ? student.avatar : 'feen';
    const selectedSubjects = student ? student.subjects : DATA.subjects.map((s) => s.id);

    modal.innerHTML = `
      <div class="modal-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px;">
          <h3 style="margin:0;">🎓 ${escapeHtml(t('enrollModalTitle'))}</h3>
          <button type="button" class="util-btn" id="close-enroll-modal">✕</button>
        </div>

        ${
          student
            ? `<div class="student-card-banner">
                <div style="display:flex; align-items:center; gap:12px;">
                  <div>${MASCOTS[selectedAvatar]?.html || MASCOTS.feen.html}</div>
                  <div>
                    <small style="opacity:0.9;">ID: ${escapeHtml(student.id)}</small>
                    <h3>${escapeHtml(student.fullName)} (${escapeHtml(student.nickname)})</h3>
                    <p style="font-size:0.86rem;">ป.${student.grade} • ${escapeHtml(student.phone)}</p>
                  </div>
                </div>
                <button type="button" class="btn btn-secondary btn-sm" id="logout-student-btn">${prefs.lang === 'en' ? 'Sign Out' : 'ออกจากระบบ'}</button>
              </div>`
            : ''
        }

        <form id="ks-enroll-form">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div class="form-group">
              <label>${escapeHtml(t('enrollFullName'))} *</label>
              <input type="text" class="form-control" name="fullName" required value="${escapeHtml(student?.fullName || '')}" placeholder="เช่น ด.ญ.มะลิ ใจดี">
            </div>
            <div class="form-group">
              <label>${escapeHtml(t('enrollNickname'))} *</label>
              <input type="text" class="form-control" name="nickname" required value="${escapeHtml(student?.nickname || '')}" placeholder="เช่น น้องมะลิ">
            </div>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div class="form-group">
              <label>${escapeHtml(t('enrollGrade'))}</label>
              <select class="form-control" name="grade">
                ${[1, 2, 3, 4, 5, 6]
                  .map((g) => `<option value="${g}" ${Number(student?.grade || 1) === g ? 'selected' : ''}>ประถมศึกษาปีที่ ${g} (Grade ${g})</option>`)
                  .join('')}
              </select>
            </div>
            <div class="form-group">
              <label>${escapeHtml(t('enrollPhone'))} *</label>
              <input type="tel" class="form-control" name="phone" required value="${escapeHtml(student?.phone || '')}" placeholder="08x-xxx-xxxx">
            </div>
          </div>

          <div class="form-group">
            <label>${escapeHtml(t('enrollAvatar'))}</label>
            <input type="hidden" name="avatar" value="${escapeHtml(selectedAvatar)}">
            <div class="avatar-picker">
              ${Object.entries(MASCOTS)
                .map(
                  ([key, m]) => `
                  <button type="button" class="avatar-choice ${selectedAvatar === key ? 'selected' : ''}" data-avatar="${key}">
                    ${m.html}
                    <span>${escapeHtml(prefs.lang === 'en' ? m.nameEn : m.nameTh)}</span>
                  </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="form-group">
            <label>${escapeHtml(t('enrollSubjects'))}</label>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              ${DATA.subjects
                .map(
                  (s) => `
                  <label style="display:inline-flex; align-items:center; gap:5px; padding:5px 10px; border:1.5px solid var(--border-color); border-radius:999px; font-weight:500; cursor:pointer;">
                    <input type="checkbox" name="subjects" value="${s.id}" ${selectedSubjects.includes(s.id) ? 'checked' : ''}>
                    <span>${s.icon} ${escapeHtml(prefs.lang === 'en' ? s.nameEn : s.nameTh)}</span>
                  </label>`
                )
                .join('')}
            </div>
          </div>

          <div class="payment-box">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:10px;">
              <strong style="font-family:var(--font-heading); color:var(--primary);">💳 ขั้นตอนชำระค่าสมัครเรียน (199.00 บาท) &amp; ส่งสลิป</strong>
              <span class="badge badge-accent">PromptPay xxx-xxx-2331</span>
            </div>
            <div class="payment-grid">
              <div class="payment-qr-frame">
                <img src="assets/payment-qr.jpg" alt="QR Code ชำระเงิน 199 บาท">
                <small style="display:block; margin-top:4px; font-weight:700; color:#18223d;">สแกนจ่าย 199.00 ฿</small>
              </div>
              <div>
                <div class="form-group" style="margin-bottom:8px;">
                  <label>แนบรูปสลิปการโอนเงิน *</label>
                  <input type="file" class="form-control" id="slip-file-input" accept="image/*" style="padding:6px;">
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                  <div class="form-group" style="margin-bottom:8px;">
                    <label>ยอดที่โอน (บาท) *</label>
                    <input type="number" step="0.01" class="form-control" id="slip-amount" value="199.00" placeholder="199.00">
                  </div>
                  <div class="form-group" style="margin-bottom:8px;">
                    <label>เวลาโอน (เช่น 13:15) *</label>
                    <input type="time" class="form-control" id="slip-time" value="${new Date().toTimeString().slice(0, 5)}">
                  </div>
                </div>
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-audio btn-sm" id="verify-slip-btn">🔍 ตรวจสอบสลิปการโอนเงิน</button>
                  <span id="slip-verify-status" style="font-size:0.82rem; font-weight:700;"></span>
                </div>
                <div id="slip-preview-slot"></div>
              </div>
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:space-between; margin-top:16px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" id="fill-demo-btn">✨ ${escapeHtml(t('enrollDemo'))}</button>
              <button type="button" class="btn btn-cartoon-game btn-sm" id="guest-enter-btn">🚀 เข้าเรียนเลยโดยไม่ต้องลงชื่อ</button>
            </div>
            <button type="submit" class="btn btn-primary btn-sm" id="enroll-submit-btn" ${student ? '' : 'disabled style="opacity:0.55; cursor:not-allowed;"'}>${escapeHtml(t('enrollSubmit'))}</button>
          </div>
        </form>
      </div>
    `;

    modal.querySelector('#close-enroll-modal').addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

    modal.querySelector('#logout-student-btn')?.addEventListener('click', () => {
      clearStudent();
      modal.classList.remove('open');
      rerenderAll();
    });

    modal.querySelectorAll('.avatar-choice').forEach((btn) => {
      btn.addEventListener('click', () => {
        modal.querySelectorAll('.avatar-choice').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        modal.querySelector('input[name="avatar"]').value = btn.dataset.avatar;
      });
    });

    modal.querySelector('#fill-demo-btn').addEventListener('click', () => {
      const form = modal.querySelector('#ks-enroll-form');
      form.fullName.value = 'ด.ญ.มะลิ รักเรียน';
      form.nickname.value = 'น้องมะลิ';
      form.grade.value = '4';
      form.phone.value = '089-123-4567';
    });

    modal.querySelector('#guest-enter-btn')?.addEventListener('click', () => {
      const form = modal.querySelector('#ks-enroll-form');
      const g = form?.grade?.value || '1';
      modal.classList.remove('open');
      SFX.playSchoolBell();
      window.location.href = `p${g}.html`;
    });

    let slipVerified = Boolean(student);
    let slipDataUrl = '';
    let slipFingerprint = '';

    const slipFileInput = modal.querySelector('#slip-file-input');
    const slipPreviewSlot = modal.querySelector('#slip-preview-slot');
    const slipStatusEl = modal.querySelector('#slip-verify-status');
    const submitBtn = modal.querySelector('#enroll-submit-btn');

    if (student && slipStatusEl) {
      slipStatusEl.style.color = 'var(--success)';
      slipStatusEl.textContent = '✅ ชำระเงินและยืนยันสิทธิ์สมาชิกแล้ว';
    }

    slipFileInput?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      slipVerified = false;
      if (submitBtn) { submitBtn.disabled = true; submitBtn.style.opacity = '0.55'; submitBtn.style.cursor = 'not-allowed'; }
      if (!file) { slipPreviewSlot.innerHTML = ''; slipStatusEl.textContent = ''; return; }
      slipFingerprint = `${file.name}_${file.size}_${file.lastModified}`;
      const reader = new FileReader();
      reader.onload = () => {
        slipDataUrl = String(reader.result || '');
        slipPreviewSlot.innerHTML = `<img src="${slipDataUrl}" alt="ตัวอย่างสลิป" class="slip-preview-img">`;
        slipStatusEl.style.color = 'var(--warning)';
        slipStatusEl.textContent = '⏳ กรุณากดปุ่ม “ตรวจสอบสลิปการโอนเงิน”';
      };
      reader.readAsDataURL(file);
    });

    modal.querySelector('#verify-slip-btn')?.addEventListener('click', () => {
      const file = slipFileInput?.files && slipFileInput.files[0];
      const amt = Number(modal.querySelector('#slip-amount')?.value || 0);
      const tm = (modal.querySelector('#slip-time')?.value || '').trim();

      if (!file || !file.type.startsWith('image/')) {
        SFX.playWrong();
        slipStatusEl.style.color = 'var(--danger)';
        slipStatusEl.textContent = '❌ กรุณาแนบไฟล์รูปสลิปการโอนเงินก่อน';
        return;
      }
      if (file.size < 2000) {
        SFX.playWrong();
        slipStatusEl.style.color = 'var(--danger)';
        slipStatusEl.textContent = '❌ ไฟล์รูปสลิปเล็กเกินไป กรุณาแนบสลิปจริง';
        return;
      }
      if (Math.abs(amt - 199) > 0.01) {
        SFX.playWrong();
        slipStatusEl.style.color = 'var(--danger)';
        slipStatusEl.textContent = '❌ ยอดโอนต้องตรงกับ 199.00 บาท';
        return;
      }
      if (!tm) {
        SFX.playWrong();
        slipStatusEl.style.color = 'var(--danger)';
        slipStatusEl.textContent = '❌ กรุณาระบุเวลาโอนเงินตามสลิป';
        return;
      }
      if (window.KS_STATS && window.KS_STATS.isDuplicateSlip(slipFingerprint)) {
        SFX.playWrong();
        slipStatusEl.style.color = 'var(--danger)';
        slipStatusEl.textContent = '❌ สลิปนี้ถูกใช้งานไปแล้ว กรุณาใช้สลิปใหม่';
        return;
      }

      slipVerified = true;
      SFX.playCorrect();
      slipStatusEl.style.color = 'var(--success)';
      slipStatusEl.textContent = '✅ ตรวจสอบสลิปผ่านแล้ว (199.00 ฿) — อนุญาตให้สมัครเรียนได้ทันที!';
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.style.opacity = '1';
        submitBtn.style.cursor = 'pointer';
      }
    });

    modal.querySelector('#ks-enroll-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!slipVerified) {
        SFX.playWrong();
        if (slipStatusEl) {
          slipStatusEl.style.color = 'var(--danger)';
          slipStatusEl.textContent = '❌ กรุณาแนบและตรวจสอบสลิปโอนเงิน 199.00 บาท ก่อนสมัครเรียน';
        }
        return;
      }
      const fd = new FormData(e.target);
      const subjects = fd.getAll('subjects');
      const existing = getStudent();
      const studentId = existing?.id || `FEEN-${Math.floor(1000 + Math.random() * 8999)}`;
      const profile = {
        id: studentId,
        fullName: String(fd.get('fullName') || '').trim(),
        nickname: String(fd.get('nickname') || '').trim(),
        grade: Number(fd.get('grade') || 1),
        phone: String(fd.get('phone') || '').trim(),
        avatar: String(fd.get('avatar') || 'feen'),
        subjects: subjects.length ? subjects : DATA.subjects.map((s) => s.id),
        paid: true,
        paidAmount: 199,
        enrolledAt: existing?.enrolledAt || new Date().toISOString()
      };
      saveStudent(profile);
      if (slipDataUrl && window.KS_STATS) {
        window.KS_STATS.savePayment({
          id: 'PAY-' + Date.now(),
          studentId,
          studentName: profile.fullName,
          nickname: profile.nickname,
          grade: profile.grade,
          amount: 199,
          transferTime: modal.querySelector('#slip-time')?.value || '',
          fingerprint: slipFingerprint,
          slipThumb: slipDataUrl.slice(0, 120000),
          verifiedAt: new Date().toISOString()
        });
      }
      SFX.playFanfare();
      modal.classList.remove('open');
      rerenderAll();
    });
  }

  function openEnrollmentModal() {
    renderEnrollmentModal();
    document.getElementById('ks-enroll-modal')?.classList.add('open');
  }

  function openQrPosterModal() {
    let modal = document.getElementById('ks-qr-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ks-qr-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    const siteUrl = 'https://dailyqueen.github.io/Tutor/';
    modal.innerHTML = `
      <div class="modal-box" style="text-align:center; max-width:440px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <strong style="font-family:var(--font-heading);">📱 QR Code เข้าสู่เว็บไซต์</strong>
          <button type="button" class="util-btn no-print" id="close-qr-modal">✕</button>
        </div>
        <img src="assets/feen-avatar.jpg" alt="พี่ฟีน" style="width:68px; height:68px; border-radius:50%; border:3px solid var(--primary); object-fit:cover; margin-bottom:6px;">
        <h3 style="margin-bottom:4px;">บ้านคิดส์เก่ง Tutor By Feen</h3>
        <p style="font-size:0.88rem; margin-bottom:14px;">สแกน QR Code เพื่อเข้าเรียน ป.1–ป.6 ครบ 5 วิชา เกม สไลด์สอน และใบงานได้ทันที!</p>
        <div style="background:#fff; padding:16px; border-radius:20px; border:3px dashed var(--primary); display:inline-block; margin-bottom:12px;">
          <img src="assets/website-qr.png" alt="QR Code บ้านคิดส์เก่ง Tutor By Feen" style="width:220px; height:220px; display:block;">
        </div>
        <div style="font-size:0.84rem; font-weight:700; color:var(--primary); word-break:break-all; margin-bottom:16px;">${siteUrl}</div>
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;" class="no-print">
          <button type="button" class="btn btn-primary btn-sm" onclick="window.print()">🖨️ พิมพ์ป้าย QR ติดห้องเรียน</button>
          <a href="assets/website-qr.png" download="KidsSmart-By-Feen-QR.png" class="btn btn-secondary btn-sm">📥 ดาวน์โหลดรูป QR</a>
        </div>
      </div>
    `;

    modal.classList.add('open');
    modal.querySelector('#close-qr-modal').addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
  }

  /* =========================================================
     3. Lesson & Worksheet Mini-Game Modal (เล่นเกมประจำคาบ/ใบงาน)
     ========================================================= */
  function openMiniGameModal(title, questions, isMathSpeed, gradeLevel) {
    let modal = document.getElementById('ks-minigame-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ks-minigame-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px;">
          <div style="display:flex; align-items:center; gap:10px;">
            <img src="assets/feen-avatar.jpg" alt="Feen" style="width:42px; height:42px; border-radius:50%; border:2px solid var(--primary); object-fit:cover;">
            <h3 style="margin:0; font-size:1.05rem;">🎮 ${escapeHtml(title)}</h3>
          </div>
          <button type="button" class="util-btn" id="close-minigame">✕</button>
        </div>
        <div id="minigame-body"></div>
      </div>
    `;

    modal.classList.add('open');
    const closeFn = () => modal.classList.remove('open');
    modal.querySelector('#close-minigame').addEventListener('click', closeFn);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeFn(); });

    const body = modal.querySelector('#minigame-body');
    if (isMathSpeed) {
      let step = 0;
      let score = 0;
      const total = 5;
      const maxNum = Math.min(20, 6 + (gradeLevel || 1) * 3);

      function nextCalc() {
        if (step >= total) {
          body.innerHTML = `
            <div style="text-align:center; padding:12px 0;">
              <img src="assets/feen-mascot.jpg" alt="Feen" style="width:110px; height:140px; object-fit:cover; border-radius:16px; border:3px solid var(--primary); margin-bottom:10px;">
              <h3>🎉 เก่งมากเลย! เก็บได้ ${score}/${total} ดาว ⭐</h3>
              <button type="button" class="btn btn-primary btn-sm" id="mg-replay">เล่นอีกครั้ง</button>
            </div>
          `;
          body.querySelector('#mg-replay').addEventListener('click', () => { step = 0; score = 0; nextCalc(); });
          return;
        }
        const a = Math.floor(Math.random() * maxNum) + 2;
        const b = Math.floor(Math.random() * Math.min(10, maxNum)) + 2;
        const useMul = (gradeLevel || 1) >= 2 && Math.random() > 0.45;
        const ans = useMul ? a * b : a + b;
        const opts = new Set([ans]);
        while (opts.size < 4) opts.add(Math.max(1, ans + Math.floor(Math.random() * 9) - 4));
        const shuffled = [...opts].sort(() => Math.random() - 0.5);

        body.innerHTML = `
          <div style="text-align:center; margin-bottom:12px;">
            <span class="badge badge-primary">ด่านที่ ${step + 1} / ${total} • ⭐ ${score} ดาว</span>
            <div style="font-size:2.1rem; font-family:var(--font-heading); font-weight:700; margin:14px 0;">
              ${a} ${useMul ? '×' : '+'} ${b} = ?
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              ${shuffled.map((v) => `<button type="button" class="btn btn-secondary" style="font-size:1.2rem;" data-v="${v}">${v}</button>`).join('')}
            </div>
          </div>
        `;
        body.querySelectorAll('[data-v]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (Number(btn.dataset.v) === ans) {
              score++;
              SFX.playCorrect();
            } else {
              SFX.playWrong();
            }
            step++;
            if (step >= total) {
              SFX.playFanfare();
              if (window.KS_STATS) {
                window.KS_STATS.recordAttempt({ grade: gradeLevel || 1, subject: 'math', topic: title, score, total });
              }
            }
            nextCalc();
          });
        });
      }
      nextCalc();
    } else {
      mountQuiz(body, questions, { grade: gradeLevel || 1, subject: questions[0]?.subject || 'math', topic: title });
    }
  }

  /* =========================================================
     4. All-in-One Visible Top Customizer Bar & Header
     ========================================================= */
  function renderLayout() {
    const page = document.body.dataset.page || '';
    const gradeId = Number(document.body.dataset.grade || 0);
    const student = getStudent();

    const headerEl = document.getElementById('site-header');
    if (headerEl) {
      const gradeLinks = DATA.grades
        .map(
          (g) =>
            `<a href="${g.slug}" class="${gradeId === g.id ? 'active' : ''}">
              <span>${prefs.lang === 'en' ? g.shortEn : 'ชั้น ' + g.shortName}</span>
              <small style="color:var(--text-muted)">5 วิชา</small>
            </a>`
        )
        .join('');

      headerEl.innerHTML = `
        <div class="utility-bar">
          <div class="container utility-wrap">
            <div class="utility-group">
              <button type="button" class="util-btn" id="quick-theme-btn">
                ${prefs.theme === 'dark' ? escapeHtml(t('btnDay')) : escapeHtml(t('btnNight'))}
              </button>
              <button type="button" class="util-btn" id="quick-lang-btn">
                🌐 ${prefs.lang === 'th' ? 'EN' : 'TH'}
              </button>
              <button type="button" class="util-btn ${SFX.isEnabled() ? 'active' : ''}" id="quick-sound-btn" title="เปิด/ปิดเสียงประกอบการสอนและเอฟเฟค">
                ${SFX.isEnabled() ? '🔊 เสียง: เปิด' : '🔇 ปิดเสียง'}
              </button>
              <button type="button" class="util-btn ${window.KS_CHATBOT && window.KS_CHATBOT.isHidden() ? '' : 'active'}" id="quick-chat-toggle-btn" title="ซ่อน/แสดงแชทบอทพี่ฟีนตอนเรียน">
                ${window.KS_CHATBOT && window.KS_CHATBOT.isHidden() ? '💬 แชทบอท: ซ่อน' : '💬 แชทบอท: แสดง'}
              </button>
              <span class="utility-divider"></span>
              <button type="button" class="util-btn ${prefs.fontScale === 0.9 ? 'active' : ''}" data-font="0.9">A-</button>
              <button type="button" class="util-btn ${prefs.fontScale === 1 ? 'active' : ''}" data-font="1">A</button>
              <button type="button" class="util-btn ${prefs.fontScale === 1.15 ? 'active' : ''}" data-font="1.15">A+</button>
              <button type="button" class="util-btn ${prefs.fontScale === 1.3 ? 'active' : ''}" data-font="1.3">A++</button>
              <span class="utility-divider"></span>
              <div class="top-swatch-group" title="เลือกสีธีมเว็บไซต์">
                ${PALETTES.map(
                  (p) => `<button type="button" class="top-swatch ${prefs.palette === p.id ? 'active' : ''}" style="background:${p.color}" title="${p.label}" data-palette="${p.id}"></button>`
                ).join('')}
              </div>
              <span class="utility-divider"></span>
              <button type="button" class="util-btn ${prefs.template === 'playful' ? 'active' : ''}" data-tpl="playful">${escapeHtml(t('tplPlayful'))}</button>
              <button type="button" class="util-btn ${prefs.template === 'vibrant' ? 'active' : ''}" data-tpl="vibrant">${escapeHtml(t('tplVibrant'))}</button>
              <button type="button" class="util-btn ${prefs.template === 'modern' ? 'active' : ''}" data-tpl="modern">${escapeHtml(t('tplModern'))}</button>
              <button type="button" class="util-btn ${prefs.template === 'classic' ? 'active' : ''}" data-tpl="classic">${escapeHtml(t('tplClassic'))}</button>
            </div>
            <div class="utility-group">
              <button type="button" class="util-btn" id="open-qr-btn" title="แสดง QR Code สำหรับสแกนเข้าเว็บ">📱 QR แชร์เว็บ</button>
              <a href="p1.html" class="util-btn" style="background:var(--success-soft); color:var(--success); border-color:var(--success);">🚀 เข้าเรียนเลย (ไม่ลงชื่อ)</a>
              <button type="button" class="util-btn active" id="open-enroll-btn">
                ${student ? `🎓 ${escapeHtml(student.nickname)} (ป.${student.grade})` : `📝 ${escapeHtml(t('btnRegister'))} (ไม่บังคับ)`}
              </button>
            </div>
          </div>
        </div>

        <div class="container nav-wrap">
          <a href="index.html" class="brand">
            <span class="brand-icon"><img src="assets/feen-avatar.jpg" alt="Feen"></span>
            <span>
              ${escapeHtml(t('brandName'))}
              <span class="brand-sub">${escapeHtml(t('brandSub'))}</span>
            </span>
          </a>
          <button class="nav-toggle" id="nav-toggle" aria-label="Menu">☰</button>
          <ul class="nav-links" id="nav-links">
            <li><a href="index.html" class="${page === 'home' ? 'active' : ''}">${escapeHtml(t('navHome'))}</a></li>
            <li class="nav-dropdown">
              <a href="index.html#grades" class="${page === 'grade' ? 'active' : ''}">${escapeHtml(t('navGrades'))} ▾</a>
              <div class="nav-dropdown-menu">${gradeLinks}</div>
            </li>
            <li><a href="games.html" class="${page === 'games' ? 'active' : ''}">🎮 ${escapeHtml(t('navGames'))}</a></li>
            <li><a href="worksheets.html" class="${page === 'worksheets' ? 'active' : ''}">📄 ${escapeHtml(t('navWorksheets'))}</a></li>
            <li><a href="quiz.html" class="${page === 'quiz' ? 'active' : ''}">✅ ${escapeHtml(t('navQuiz'))}</a></li>
            <li><a href="stats.html" class="${page === 'stats' ? 'active' : ''}">📊 สถิติผลสอบ</a></li>
            <li><a href="formulas.html" class="${page === 'formulas' ? 'active' : ''}">📚 ${escapeHtml(t('navFormulas'))}</a></li>
            <li><a href="attendance.html" class="${page === 'attendance' ? 'active' : ''}">📋 ${escapeHtml(t('navAttendance'))}</a></li>
          </ul>
        </div>
      `;

      document.getElementById('nav-toggle')?.addEventListener('click', () => {
        document.getElementById('nav-links')?.classList.toggle('open');
      });
      document.getElementById('quick-theme-btn')?.addEventListener('click', () => {
        savePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' });
        rerenderAll();
      });
      document.getElementById('quick-lang-btn')?.addEventListener('click', () => {
        savePrefs({ lang: prefs.lang === 'th' ? 'en' : 'th' });
        rerenderAll();
      });
      document.getElementById('quick-sound-btn')?.addEventListener('click', () => {
        const next = !SFX.isEnabled();
        SFX.setEnabled(next);
        if (next) SFX.playSparkle();
        renderLayout();
      });
      document.getElementById('quick-chat-toggle-btn')?.addEventListener('click', () => {
        if (window.KS_CHATBOT) window.KS_CHATBOT.toggle();
      });
      headerEl.querySelectorAll('[data-font]').forEach((b) =>
        b.addEventListener('click', () => { savePrefs({ fontScale: Number(b.dataset.font) }); renderLayout(); })
      );
      headerEl.querySelectorAll('[data-palette]').forEach((b) =>
        b.addEventListener('click', () => { savePrefs({ palette: b.dataset.palette }); renderLayout(); })
      );
      headerEl.querySelectorAll('[data-tpl]').forEach((b) =>
        b.addEventListener('click', () => { savePrefs({ template: b.dataset.tpl }); renderLayout(); })
      );
      document.getElementById('open-enroll-btn')?.addEventListener('click', openEnrollmentModal);
      document.getElementById('open-qr-btn')?.addEventListener('click', openQrPosterModal);
    }

    const footerEl = document.getElementById('site-footer');
    if (footerEl) {
      footerEl.innerHTML = `
        <div class="container">
          <div class="footer-grid">
            <div>
              <h4>✨ ${escapeHtml(t('footerTitle'))}</h4>
              <p>${escapeHtml(t('footerDesc'))}</p>
            </div>
            <div>
              <h4>${escapeHtml(t('navGrades'))}</h4>
              <ul class="footer-links">
                ${DATA.grades.map((g) => `<li><a href="${g.slug}">${escapeHtml(prefs.lang === 'en' ? g.titleEn : g.title)}</a></li>`).join('')}
              </ul>
            </div>
            <div>
              <h4>เมนูการใช้งาน</h4>
              <ul class="footer-links">
                <li><a href="games.html">🎮 ${escapeHtml(t('navGames'))}</a></li>
                <li><a href="worksheets.html">📄 ${escapeHtml(t('navWorksheets'))}</a></li>
                <li><a href="quiz.html">✅ ${escapeHtml(t('navQuiz'))}</a></li>
                <li><a href="stats.html">📊 สถิติผลสอบ (สมาชิก)</a></li>
                <li><a href="formulas.html">📚 ${escapeHtml(t('navFormulas'))}</a></li>
                <li><a href="attendance.html">📋 ${escapeHtml(t('navAttendance'))}</a></li>
              </ul>
            </div>
            <div>
              <h4>📱 สแกนเข้าสู่เว็บไซต์</h4>
              <div class="footer-qr-card">
                <img src="assets/website-qr.png" alt="QR Code สแกนเข้าเว็บ บ้านคิดส์เก่ง Tutor By Feen">
                <small>สแกนด้วยมือถือ/แท็บเล็ตเพื่อเข้าเรียนทันที</small>
                <button type="button" class="util-btn" id="footer-qr-zoom" style="margin-top:6px; width:100%; justify-content:center;">🔍 ขยาย / พิมพ์ QR</button>
              </div>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} บ้านคิดส์เก่ง Tutor By Feen (ป.1–ป.6)</span>
            <span>ครบ 5 วิชาหลัก • สไลด์สอนทุกคาบ • เกม • ใบงานพิมพ์ได้ • ออฟไลน์ 100%</span>
          </div>
        </div>
      `;
      document.getElementById('footer-qr-zoom')?.addEventListener('click', openQrPosterModal);
    }
  }

  function renderLockGate(container) {
    container.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="panel" style="max-width:640px; margin:20px auto; text-align:center; padding:34px 24px;">
            <img src="assets/feen-mascot.jpg" alt="พี่ฟีน" style="width:140px; height:180px; object-fit:cover; border-radius:22px; border:3px solid var(--primary); margin-bottom:14px;">
            <h2>🔒 ${escapeHtml(t('lockNoticeTitle'))}</h2>
            <p>${escapeHtml(t('lockNoticeSub'))}</p>
            <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:18px;">
              <button type="button" class="btn btn-primary" id="gate-enroll-btn">📝 ${escapeHtml(t('heroCtaEnroll'))}</button>
              <a href="index.html" class="btn btn-secondary">${escapeHtml(t('navHome'))}</a>
            </div>
          </div>
        </div>
      </section>
    `;
    container.querySelector('#gate-enroll-btn')?.addEventListener('click', openEnrollmentModal);
  }

  /* =========================================================
     5. Homepage Renderer (Featuring Feen & Subject Illustrations)
     ========================================================= */
  function initHomePage() {
    const root = document.getElementById('home-root');
    if (!root) return;
    const student = getStudent();
    const mascotMsg = student
      ? t('mascotWelcomeUser').replace('{name}', student.nickname).replace('{grade}', `ป.${student.grade}`)
      : t('mascotWelcome');

    root.innerHTML = `
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <span class="badge badge-primary">${escapeHtml(t('heroBadge'))}</span>
            <h1>${escapeHtml(t('heroTitle'))}</h1>
            <p class="hero-lead">${escapeHtml(t('heroLead'))}</p>
            <div class="hero-actions">
              <a href="p${student ? student.grade : 1}.html" class="btn btn-primary" id="hero-start-class">🔔 เข้าห้องเรียนได้เลย (ไม่ต้องสมัคร)</a>
              <a href="games.html" class="btn btn-cartoon-game">🎮 ${escapeHtml(t('heroCtaGames'))}</a>
              <button type="button" class="btn btn-audio" id="hero-bell-demo">🔊 ฟังเสียงครูฟีนต้อนรับ</button>
            </div>
            <div class="hero-stats">
              <div class="stat-box"><div class="stat-value">5 วิชา</div><div class="stat-label">คณิต วิทย์ สังคม อังกฤษ ไทย</div></div>
              <div class="stat-box"><div class="stat-value">ป.1–ป.6</div><div class="stat-label">ตรงหลักสูตร สพฐ.</div></div>
              <div class="stat-box"><div class="stat-value">เกมทุกคาบ</div><div class="stat-label">เล่นสนุก + ใบงานพิมพ์ได้</div></div>
              <div class="stat-box"><div class="stat-value">ออฟไลน์</div><div class="stat-label">เช็คชื่อห้องเรียนจริง</div></div>
            </div>
          </div>

          <div class="mascot-stage">
            <div class="classroom-banner-photo">
              <img src="assets/classroom-hero.jpg" alt="ห้องเรียนจำลองเสมือนจริง บ้านคิดส์เก่ง By Feen">
            </div>
            <div class="mascot-bubble">${escapeHtml(mascotMsg)}</div>
            <div class="feen-hero-showcase">
              <div class="feen-portrait-card">
                <img src="assets/feen-mascot.jpg" alt="ฟีน มาสคอตประจำเว็บ">
              </div>
              <div>
                <span class="badge badge-accent" style="margin-bottom:6px;">✨ มาสคอตประจำสถาบัน</span>
                <h3 style="margin-bottom:6px;">พี่ฟีน (By Feen)</h3>
                <p style="font-size:0.88rem; margin-bottom:12px;">พร้อมพาเด็กๆ ตะลุยบทเรียนสนุกๆ มีเกมให้เล่นประจำทุกคาบและใบงานพิมพ์ได้!</p>
                <div class="quick-grade-pills">
                  ${DATA.grades.map((g) => `<a href="${g.slug}" class="grade-pill">${g.shortName}<span>5 วิชา</span></a>`).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div>
              <h2>${escapeHtml(t('secSubjectsTitle'))}</h2>
              <p>${escapeHtml(t('secSubjectsSub'))}</p>
            </div>
            <a href="games.html" class="btn btn-cartoon-game btn-sm">🎮 เล่นเกมทั้ง 5 วิชา →</a>
          </div>
          <div class="subject-grid">
            ${DATA.subjects
              .map(
                (s) => `
                <article class="subject-card" style="--subj-color:${s.color}; --subj-soft:${s.soft};">
                  <div class="subj-illus"><img src="${SUBJ_PHOTOS[s.id]}" alt="${escapeHtml(s.nameTh)}" loading="lazy"></div>
                  <h3 style="font-size:1.03rem;">${s.icon} ${escapeHtml(prefs.lang === 'en' ? s.nameEn : s.nameTh)}</h3>
                  <p style="font-size:0.84rem; margin-bottom:10px;">${escapeHtml(prefs.lang === 'en' ? s.descEn : s.descTh)}</p>
                  <a href="games.html" class="util-btn">🎮 เล่นเกมวิชานี้</a>
                </article>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <section class="section" id="grades">
        <div class="container">
          <div class="section-header">
            <div>
              <h2>${escapeHtml(t('secGradesTitle'))}</h2>
              <p>${escapeHtml(t('secGradesSub'))}</p>
            </div>
            <div class="search-bar">
              <span>🔍</span>
              <input type="search" id="topic-search" placeholder="${escapeHtml(t('searchPlaceholder'))}">
            </div>
          </div>
          <div class="grade-grid" id="grade-grid"></div>
        </div>
      </section>
    `;

    document.getElementById('hero-bell-demo')?.addEventListener('click', () => {
      SFX.playSchoolBell();
      setTimeout(() => {
        SFX.speakLesson('สวัสดีจ้าเด็กๆ ยินดีต้อนรับสู่สถาบันกวดวิชาบ้านคิดส์เก่ง บายฟีน เข้าเรียนได้ทันทีทั้ง 5 วิชา ป.1 ถึง ป.6 เลยนะคะ!', 'th-TH');
      }, 950);
    });
    const gridEl = document.getElementById('grade-grid');
    const searchInput = document.getElementById('topic-search');

    function renderCards(keyword) {
      const q = (keyword || '').trim().toLowerCase();
      const filtered = DATA.grades.filter((g) => {
        if (!q) return true;
        const extraUnits = Object.values(g.extraSubjects || {}).flat().map((u) => u.title).join(' ');
        const mathUnits = [...g.semesters[1], ...g.semesters[2]].map((u) => u.title).join(' ');
        return `${g.shortName} ${g.title} ${g.summary} ${g.highlights.join(' ')} ${mathUnits} ${extraUnits}`.toLowerCase().includes(q);
      });

      const gradeCovers = [
        'assets/classroom-hero.jpg',
        'assets/subj-math.jpg',
        'assets/subj-science.jpg',
        'assets/subj-social.jpg',
        'assets/subj-english.jpg',
        'assets/subj-thai.jpg'
      ];

      gridEl.innerHTML = filtered
        .map(
          (g) => `
          <article class="grade-card" style="--card-accent:${g.color}; --card-soft:${g.softColor};">
            <div class="grade-card-cover">
              <img src="${gradeCovers[(g.id - 1) % gradeCovers.length]}" alt="หน้าปกบทเรียน ${escapeHtml(g.shortName)}" loading="lazy">
              <span class="grade-card-cover-badge">📽️ มีสไลด์สอนครบ 5 วิชา</span>
            </div>
            <div class="grade-card-top">
              <span class="grade-badge">${escapeHtml(prefs.lang === 'en' ? g.shortEn : g.shortName)}</span>
              <span style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(g.hours)}</span>
            </div>
            <h3>${escapeHtml(prefs.lang === 'en' ? g.titleEn : g.title)}</h3>
            <p style="font-size:0.9rem;">${escapeHtml(g.summary)}</p>
            <div class="topic-chips">
              ${g.highlights.map((h) => `<span class="topic-chip">${escapeHtml(h)}</span>`).join('')}
            </div>
            <div class="grade-card-footer">
              <span style="font-size:0.82rem; color:var(--text-muted);">🎮 เกมทุกคาบ • 📄 ใบงาน</span>
              <a href="${g.slug}" class="btn btn-primary btn-sm">${escapeHtml(t('enterClass'))}</a>
            </div>
          </article>`
        )
        .join('');
    }

    renderCards('');
    searchInput?.addEventListener('input', (e) => renderCards(e.target.value));
  }

  /* =========================================================
     6. Reusable Quiz Engine
     ========================================================= */
  function mountQuiz(container, questions, options = {}) {
    if (!container || !questions || !questions.length) return;
    let index = 0;
    let score = 0;
    let answered = false;

    function renderQuestion() {
      const item = questions[index];
      const pct = Math.round((index / questions.length) * 100);
      const labels = ['ก', 'ข', 'ค', 'ง'];
      const subj = DATA.subjects.find((s) => s.id === item.subject);

      container.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:10px; font-size:0.88rem; color:var(--text-muted);">
          <span>ข้อที่ ${index + 1}/${questions.length} ${subj ? `• ${subj.icon} ${subj.nameTh}` : ''}</span>
          <span>⭐ คะแนน: <strong>${score}</strong></span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="quiz-question">${escapeHtml(item.q)}</div>
        <div class="quiz-options">
          ${item.options
            .map(
              (opt, i) => `
              <button type="button" class="quiz-option" data-idx="${i}">
                <strong>${labels[i]}.</strong> <span>${escapeHtml(opt)}</span>
              </button>`
            )
            .join('')}
        </div>
        <div id="quiz-feedback-slot"></div>
        <div id="quiz-next-slot" style="display:flex; justify-content:flex-end;"></div>
      `;

      answered = false;
      container.querySelectorAll('.quiz-option').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const chosen = Number(btn.dataset.idx);
          const isCorrect = chosen === item.answer;
          if (isCorrect) {
            score++;
            SFX.playCorrect();
          } else {
            SFX.playWrong();
          }

          container.querySelectorAll('.quiz-option').forEach((b, i) => {
            b.disabled = true;
            if (i === item.answer) b.classList.add('correct');
            else if (i === chosen && !isCorrect) b.classList.add('wrong');
          });

          container.querySelector('#quiz-feedback-slot').innerHTML = `
            <div class="quiz-feedback ${isCorrect ? 'correct' : 'wrong'}">
              <strong>${isCorrect ? '🎉 พี่ฟีนปรบมือให้! ถูกต้องจ้า' : '💡 เกือบถูกแล้ว ลองดูเฉลยนะ:'}</strong> ${escapeHtml(item.explain)}
            </div>
          `;

          const isLast = index === questions.length - 1;
          container.querySelector('#quiz-next-slot').innerHTML = `
            <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn">
              ${isLast ? 'ดูสรุปผลคะแนน' : 'ข้อถัดไป →'}
            </button>
          `;
          container.querySelector('#quiz-next-btn').addEventListener('click', () => {
            if (isLast) renderSummary();
            else { index++; renderQuestion(); }
          });
        });
      });
    }

    function renderSummary() {
      const percent = Math.round((score / questions.length) * 100);
      SFX.playFanfare();
      if (window.KS_STATS) {
        window.KS_STATS.recordAttempt({
          grade: options.grade || Number(document.body.dataset.grade || 1),
          subject: options.subject || questions[0]?.subject || 'math',
          topic: options.topic || 'แบบทดสอบรวม 5 วิชา',
          score,
          total: questions.length
        });
      }
      if (options.storageKey) {
        try {
          const prev = Number(localStorage.getItem(options.storageKey) || 0);
          if (percent > prev) localStorage.setItem(options.storageKey, String(percent));
          if (typeof options.onComplete === 'function') options.onComplete(percent);
        } catch (e) {}
      }
      container.innerHTML = `
        <div style="text-align:center; padding:12px 0;">
          <div class="score-circle">${score}/${questions.length}</div>
          <h3>ได้คะแนน ${percent}% ${percent >= 80 ? '🌟 ยอดเยี่ยมมาก!' : '💪 สู้ต่อไปนะ!'}</h3>
          <button type="button" class="btn btn-primary btn-sm" id="quiz-retry-btn">ทำใหม่อีกครั้ง</button>
        </div>
      `;
      container.querySelector('#quiz-retry-btn').addEventListener('click', () => { index = 0; score = 0; renderQuestion(); });
    }

    renderQuestion();
  }

  /* =========================================================
     7. Grade Detail Page (With Per-Lesson Mini-Game Buttons!)
     ========================================================= */
  function initGradePage() {
    const root = document.getElementById('grade-page-root');
    if (!root) return;

    const gradeId = Number(document.body.dataset.grade || 1);
    const grade = DATA.grades.find((g) => g.id === gradeId);
    if (!grade) return;

    let activeSubject = 'math';

    root.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <div class="breadcrumb"><a href="index.html">${escapeHtml(t('navHome'))}</a> / <strong>${escapeHtml(grade.shortName)}</strong></div>
          <div class="banner-visual-grid">
            <div>
              <span class="badge" style="background:${grade.softColor}; color:${grade.color}; margin-bottom:6px;">${escapeHtml(grade.code)}</span>
              <h1>${escapeHtml(prefs.lang === 'en' ? grade.titleEn : grade.title)}</h1>
              <p style="margin:0 0 14px; max-width:680px;">${escapeHtml(grade.summary)}</p>
              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
                <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">${escapeHtml(t('printBtn'))}</button>
                <a href="worksheets.html" class="btn btn-primary btn-sm">📄 ใบงาน ${escapeHtml(grade.shortName)}</a>
                <a href="games.html" class="btn btn-cartoon-game btn-sm">🎮 เล่นเกม ${escapeHtml(grade.shortName)}</a>
              </div>
              <div class="grade-switcher">
                ${DATA.grades.map((g) => `<a href="${g.slug}" class="grade-switch-btn ${g.id === grade.id ? 'active' : ''}">${g.shortName}</a>`).join('')}
              </div>
            </div>
            <div class="banner-visual-card">
              <div class="banner-visual-photo">
                <img src="assets/study-kids.jpg" alt="บรรยากาศการเรียน ${escapeHtml(grade.shortName)}">
                <span class="classroom-banner-tag">✨ ห้องเรียนสนุก ${escapeHtml(grade.shortName)}</span>
              </div>
              <div class="banner-visual-mascot">
                <img src="assets/feen-mascot.jpg" alt="พี่ฟีน">
                <span>พี่ฟีนติวสนุก! 💜</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <h2>เลือกวิชาที่ต้องการเรียน (${escapeHtml(grade.shortName)})</h2>
              <p>ทุกคาบเรียนมีปุ่มเล่นเกมทบทวนและใบงานให้ฝึกทำทันที!</p>
            </div>
            <div class="tabs" id="subject-tabs">
              ${DATA.subjects
                .map((s) => `<button type="button" class="tab-btn ${s.id === activeSubject ? 'active' : ''}" data-subj="${s.id}">${s.icon} ${escapeHtml(prefs.lang === 'en' ? s.nameEn : s.nameTh)}</button>`)
                .join('')}
            </div>
          </div>
          <div id="units-container" class="unit-list"></div>
        </div>
      </section>

      <section class="section section-alt no-print">
        <div class="container">
          <div class="section-header">
            <div>
              <h2>แบบฝึกหัดทบทวน 5 วิชา (${escapeHtml(grade.shortName)})</h2>
              <p>ทดสอบความรู้ครบทุกวิชาพร้อมพี่ฟีนช่วยตรวจและเฉลยละเอียด</p>
            </div>
          </div>
          <div class="quiz-card" id="grade-quiz-box"></div>
        </div>
      </section>
    `;

    const unitsContainer = document.getElementById('units-container');
    function renderUnits(subjId) {
      const units =
        subjId === 'math'
          ? [...grade.semesters[1], ...grade.semesters[2]]
          : (grade.extraSubjects && grade.extraSubjects[subjId]) || [];

      const coverPhoto = SUBJ_PHOTOS[subjId] || 'assets/classroom-hero.jpg';
      const subjObj = DATA.subjects.find((x) => x.id === subjId);

      unitsContainer.innerHTML = units
        .map(
          (u, idx) => `
          <div class="unit-item ${idx === 0 ? 'open' : ''}">
            <button type="button" class="unit-header">
              <div class="unit-title-group">
                <img src="${coverPhoto}" alt="หน้าปกคาบที่ ${u.unit}" class="unit-cover-thumb">
                <span class="unit-num">${u.unit}</span>
                <div>
                  <div class="unit-title">คาบที่ ${u.unit}: ${escapeHtml(u.title)}</div>
                  <div class="unit-meta">สาระ${escapeHtml(u.strand)} • ${u.hours} ชั่วโมง</div>
                </div>
              </div>
              <span>▾</span>
            </button>
            <div class="unit-body">
              <div class="unit-cover-hero">
                <img src="${coverPhoto}" alt="ภาพหน้าปก ${escapeHtml(u.title)}">
                <div class="unit-cover-overlay">
                  <div>
                    <span class="badge badge-accent" style="margin-bottom:4px;">${subjObj ? subjObj.icon + ' ' + escapeHtml(subjObj.nameTh) : ''} • ${escapeHtml(grade.shortName)}</span>
                    <h4>คาบที่ ${u.unit}: ${escapeHtml(u.title)}</h4>
                  </div>
                  <img src="assets/feen-avatar.jpg" alt="ครูฟีน" class="unit-cover-feen">
                </div>
              </div>
              <div class="unit-body-grid">
                <div>
                  <h4>จุดประสงค์การเรียนรู้</h4>
                  <ul>${u.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>
                </div>
                <div>
                  <div class="example-box">
                    <div class="lesson-buddy-box">
                      <div class="lesson-buddy-avatar">
                        ${subjId === 'math' ? MASCOTS.bear.html : subjId === 'science' ? MASCOTS.cat.html : MASCOTS.feen.html}
                      </div>
                      <div>
                        <strong>✨ ตัวอย่างเข้าใจง่ายจาก${subjId === 'math' ? 'น้องหมีคณิต 🐻' : subjId === 'science' ? 'น้องเหมียววิทย์ 🐱' : 'พี่ฟีน 💜'}</strong>
                        <div>${escapeHtml(u.example)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="unit-slide-preview no-print open-unit-slides" data-idx="${idx}" data-subj="${subjId}">
                <img src="${(grade.id <= 3 || subjId === 'english' || subjId === 'thai') ? 'assets/feen-mascot.jpg' : (SUBJ_PHOTOS[subjId] || 'assets/classroom-hero.jpg')}" alt="สไลด์ประกอบการสอน">
                <div style="flex:1;">
                  <div style="font-family:var(--font-heading); font-weight:700; color:var(--primary);">
                    📽️ สไลด์ประกอบการสอน คาบที่ ${u.unit} (5 สไลด์โต้ตอบ)
                  </div>
                  <div style="font-size:0.84rem; color:var(--text-secondary);">
                    ${(grade.id <= 3 || subjId === 'english' || subjId === 'thai') ? '🎨 แนะนำโหมดการ์ตูนสนุก (สลับเป็นสไลด์เสมือนจริงได้)' : '🏫 แนะนำโหมดสไลด์ห้องเรียนเสมือนจริง (สลับเป็นการ์ตูนสนุกได้)'} • มีเสียงครูฟีนอ่านสไลด์และคำถามชวนคิด
                  </div>
                </div>
                <span class="badge badge-primary">เปิดสไลด์ →</span>
              </div>
              <div class="unit-action-bar no-print">
                <button type="button" class="btn btn-primary btn-sm open-unit-slides" data-idx="${idx}" data-subj="${subjId}">📽️ เปิดสไลด์สอนคาบนี้</button>
                <button type="button" class="btn btn-audio btn-sm play-unit-teach" data-idx="${idx}" data-subj="${subjId}">🔊 ฟังคุณครูฟีนสอน</button>
                <button type="button" class="btn btn-secondary btn-sm stop-unit-teach">⏹️ หยุดเสียง</button>
                <button type="button" class="btn btn-cartoon-game btn-sm play-unit-game" data-title="${escapeHtml(u.title)}" data-subj="${subjId}">🎮 เล่นเกมประจำคาบนี้</button>
                <a href="worksheets.html" class="btn btn-secondary btn-sm">📄 ทำใบงานประจำคาบ</a>
              </div>
            </div>
          </div>`
        )
        .join('');

      unitsContainer.querySelectorAll('.unit-header').forEach((btn) => {
        btn.addEventListener('click', () => {
          btn.parentElement.classList.toggle('open');
          SFX.playPageTurn();
        });
      });

      unitsContainer.querySelectorAll('.open-unit-slides').forEach((el) => {
        el.addEventListener('click', () => {
          const u = units[Number(el.dataset.idx)];
          const sId = el.dataset.subj;
          const sObj = DATA.subjects.find((x) => x.id === sId);
          if (u && window.KS_SLIDES) {
            window.KS_SLIDES.openLessonSlides({
              unit: u,
              grade,
              subjectObj: sObj,
              onPlayGame: () => {
                if (sId === 'math') {
                  openMiniGameModal(`เกมคิดเลขไว: ${u.title}`, null, true, grade.id);
                } else {
                  const subjQs = DATA.grades.flatMap((g) => g.quiz).filter((q) => q.subject === sId);
                  openMiniGameModal(`เกมทบทวนคาบ: ${u.title}`, subjQs.slice(0, 5), false, grade.id);
                }
              }
            });
          }
        });
      });

      unitsContainer.querySelectorAll('.play-unit-teach').forEach((btn) => {
        btn.addEventListener('click', () => {
          const u = units[Number(btn.dataset.idx)];
          const sObj = DATA.subjects.find((x) => x.id === btn.dataset.subj);
          if (u) SFX.teachUnit(u, grade.shortName, sObj ? sObj.nameTh : '');
        });
      });

      unitsContainer.querySelectorAll('.stop-unit-teach').forEach((btn) => {
        btn.addEventListener('click', () => SFX.stopSpeech());
      });

      unitsContainer.querySelectorAll('.play-unit-game').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sId = btn.dataset.subj;
          const unitTitle = btn.dataset.title;
          if (sId === 'math') {
            openMiniGameModal(`เกมคิดเลขไว: ${unitTitle}`, null, true, grade.id);
          } else {
            const subjQs = DATA.grades.flatMap((g) => g.quiz).filter((q) => q.subject === sId);
            openMiniGameModal(`เกมทบทวนคาบ: ${unitTitle}`, subjQs.slice(0, 5), false, grade.id);
          }
        });
      });
    }

    renderUnits(activeSubject);
    root.querySelectorAll('#subject-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSubject = btn.dataset.subj;
        root.querySelectorAll('#subject-tabs .tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderUnits(activeSubject);
      });
    });

    mountQuiz(document.getElementById('grade-quiz-box'), grade.quiz, {
      storageKey: `math_best_p${grade.id}`,
      grade: grade.id,
      subject: 'math',
      topic: `แบบฝึกหัดท้ายบท 5 วิชา (${grade.shortName})`
    });
  }

  /* =========================================================
     8. 5-Subject Mini-Games Hub (games.html)
     ========================================================= */
  function initGamesPage() {
    const root = document.getElementById('games-root');
    if (!root) return;

    root.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <div class="banner-visual-grid">
            <div>
              <span class="badge badge-accent" style="margin-bottom:8px;">🎮 Learning Arcade By Feen</span>
              <h1>🎮 ลานเกมการเรียนรู้ 5 วิชาหลัก By Feen</h1>
              <p style="margin:0;">เลือกเล่นเกมให้ตรงกับวิชาที่เรียน มีเสียงจับเวลา เสียงตอบถูก/ผิด และเพลงฉลอง สะสมดาวฝึกสมองแบบสนุกสุดๆ!</p>
            </div>
            <div class="banner-visual-card">
              <div class="banner-visual-photo">
                <img src="assets/games-banner.jpg" alt="ลานเกมการเรียนรู้สนุกๆ">
                <span class="classroom-banner-tag">⭐ 5 เกมครบ 5 วิชา</span>
              </div>
              <div class="banner-visual-mascot">
                <img src="assets/feen-mascot.jpg" alt="พี่ฟีน">
                <span>มาเก็บดาวกัน! 🌟</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="tabs" id="game-tabs" style="margin-bottom:20px;">
            <button type="button" class="tab-btn active" data-game="math">🧮 คณิต: คิดเลขไว 30 วิ</button>
            <button type="button" class="tab-btn" data-game="english">🔤 อังกฤษ: จับคู่คำศัพท์</button>
            <button type="button" class="tab-btn" data-game="science">🔬 วิทย์: พิชิตดวงดาว</button>
            <button type="button" class="tab-btn" data-game="thai">📖 ไทย: เซียนภาษาไทย</button>
            <button type="button" class="tab-btn" data-game="social">🌍 สังคม: ตะลุยแดนไทย</button>
          </div>
          <div id="game-stage" class="panel"></div>
        </div>
      </section>
    `;

    const stage = document.getElementById('game-stage');
    let timerHandle = null;
    function stopTimer() { if (timerHandle) { clearInterval(timerHandle); timerHandle = null; } }

    function loadSpeedMath() {
      stopTimer();
      let timeLeft = 30, score = 0, currentAns = 0;

      function nextProblem() {
        const a = Math.floor(Math.random() * 12) + 2;
        const b = Math.floor(Math.random() * 10) + 2;
        const op = Math.random() > 0.4 ? '+' : '×';
        currentAns = op === '+' ? a + b : a * b;
        const choices = new Set([currentAns]);
        while (choices.size < 4) choices.add(Math.max(1, currentAns + Math.floor(Math.random() * 11) - 5));
        const shuffled = [...choices].sort(() => Math.random() - 0.5);

        const area = document.getElementById('speed-area');
        if (!area) return;
        area.innerHTML = `
          <div style="font-size:2.4rem; font-family:var(--font-heading); font-weight:700; text-align:center; margin:16px 0;">
            ${a} ${op} ${b} = ?
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; max-width:420px; margin:0 auto;">
            ${shuffled.map((c) => `<button type="button" class="btn btn-secondary" style="font-size:1.25rem;" data-val="${c}">${c}</button>`).join('')}
          </div>
        `;
        area.querySelectorAll('[data-val]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (Number(btn.dataset.val) === currentAns) {
              score += 10;
              SFX.playCorrect();
            } else {
              score = Math.max(0, score - 5);
              SFX.playWrong();
            }
            document.getElementById('speed-score').textContent = String(score);
            nextProblem();
          });
        });
      }

      stage.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <h3 style="margin:0;">🧮 เกมคิดเลขไว (Math Speed Star)</h3>
          <div style="display:flex; gap:12px;">
            <span class="badge badge-accent">⏱️ เวลา: <strong id="speed-time">30</strong> วิ</span>
            <span class="badge badge-success">⭐ คะแนน: <strong id="speed-score">0</strong></span>
          </div>
        </div>
        <div id="speed-area" style="text-align:center; padding:16px 0;">
          <div style="width:90px; height:90px; margin:0 auto 10px;">${ILLUS.math}</div>
          <p>ตอบให้ไวที่สุดภายใน 30 วินาที! ตอบถูก +10 คะแนน</p>
          <button type="button" class="btn btn-cartoon-game" id="start-speed-btn">🚀 เริ่มจับเวลาเลย!</button>
        </div>
      `;

      document.getElementById('start-speed-btn').addEventListener('click', () => {
        SFX.playSchoolBell();
        timeLeft = 30; score = 0;
        document.getElementById('speed-score').textContent = '0';
        nextProblem();
        timerHandle = setInterval(() => {
          timeLeft--;
          const tEl = document.getElementById('speed-time');
          if (tEl) tEl.textContent = String(timeLeft);
          if (timeLeft > 0) SFX.playTick(timeLeft <= 5);
          if (timeLeft <= 0) {
            stopTimer();
            SFX.playTimeUp();
            document.getElementById('speed-area').innerHTML = `
              <h3>⏰ หมดเวลา! คุณทำได้ ${score} คะแนน 🎉</h3>
              <button type="button" class="btn btn-primary" id="replay-speed">เล่นอีกครั้ง</button>
            `;
            document.getElementById('replay-speed').addEventListener('click', loadSpeedMath);
          }
        }, 1000);
      });
    }

    function loadMemoryGame() {
      stopTimer();
      const pairs = DATA.vocabPairs.slice(0, 6);
      const deck = pairs.flatMap((p, idx) => [{ pairId: idx, text: p.en }, { pairId: idx, text: p.th }]).sort(() => Math.random() - 0.5);
      let flipped = [], matched = 0, moves = 0;

      stage.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <h3 style="margin:0;">🔤 เกมจับคู่คำศัพท์อังกฤษ-ไทย</h3>
          <div>
            <span class="badge badge-primary">จำนวนครั้ง: <strong id="mem-moves">0</strong></span>
            <button type="button" class="btn btn-secondary btn-sm" id="mem-reset">สับไพ่ใหม่</button>
          </div>
        </div>
        <div class="memory-grid">
          ${deck.map((c, i) => `<button type="button" class="memory-card" data-idx="${i}">❓</button>`).join('')}
        </div>
      `;

      document.getElementById('mem-reset').addEventListener('click', loadMemoryGame);
      stage.querySelectorAll('.memory-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.idx);
          if (btn.classList.contains('flipped') || btn.classList.contains('matched') || flipped.length === 2) return;
          btn.classList.add('flipped');
          btn.textContent = deck[i].text;
          SFX.playPageTurn();
          flipped.push({ i, btn });

          if (flipped.length === 2) {
            moves++;
            document.getElementById('mem-moves').textContent = String(moves);
            const [a, b] = flipped;
            if (deck[a.i].pairId === deck[b.i].pairId) {
              a.btn.classList.add('matched'); b.btn.classList.add('matched');
              SFX.playCorrect();
              flipped = []; matched++;
              if (matched === pairs.length) {
                SFX.playFanfare();
                setTimeout(() => alert(`เก่งมาก! พี่ฟีนให้ 5 ดาวเลย จับคู่ครบใน ${moves} ครั้ง 🎉`), 200);
              }
            } else {
              SFX.playWrong();
              setTimeout(() => {
                a.btn.classList.remove('flipped'); b.btn.classList.remove('flipped');
                a.btn.textContent = '❓'; b.btn.textContent = '❓';
                flipped = [];
              }, 650);
            }
          }
        });
      });
    }

    function loadSubjectQuizGame(subjId, title) {
      stopTimer();
      const qs = DATA.grades.flatMap((g) => g.quiz).filter((q) => q.subject === subjId);
      stage.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px; margin-bottom:14px;">
          <div style="width:54px; height:54px;">${ILLUS[subjId] || ''}</div>
          <h3 style="margin:0;">${escapeHtml(title)}</h3>
        </div>
        <div id="subj-game-box"></div>
      `;
      mountQuiz(document.getElementById('subj-game-box'), qs);
    }

    loadSpeedMath();
    root.querySelectorAll('#game-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('#game-tabs .tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const g = btn.dataset.game;
        if (g === 'math') loadSpeedMath();
        else if (g === 'english') loadMemoryGame();
        else if (g === 'science') loadSubjectQuizGame('science', '🔬 เกมนักวิทย์พิชิตดวงดาว');
        else if (g === 'thai') loadSubjectQuizGame('thai', '📖 เกมเซียนภาษาไทย');
        else loadSubjectQuizGame('social', '🌍 เกมตะลุยประวัติศาสตร์-ภูมิศาสตร์ไทย');
      });
    });
  }

  /* =========================================================
     9. Printable Worksheets Page (With Per-Worksheet Mini-Game!)
     ========================================================= */
  function initWorksheetsPage() {
    const root = document.getElementById('worksheets-root');
    if (!root) return;

    let filterGrade = 'all';
    let showAnswers = false;

    root.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <div class="banner-visual-grid">
            <div>
              <h1>📄 ${escapeHtml(t('navWorksheets'))} ป.1–ป.6 (พร้อมเกมทบทวนทุกใบงาน)</h1>
              <p style="margin:0 0 14px;">พิมพ์เป็นใบงาน A4 พร้อม QR Code สแกนกลับเข้าเว็บ หรือกดปุ่ม “เล่นเกมทบทวนใบงานนี้” เพื่อทดสอบความเข้าใจทันที!</p>
              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px;">
                <button type="button" class="btn btn-secondary btn-sm" id="toggle-ans-btn">👁️ แสดงเฉลย</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="window.print()">${escapeHtml(t('printBtn'))}</button>
              </div>
              <div class="filter-pills" id="ws-grade-filter">
                <button type="button" class="filter-pill active" data-g="all">ทุกระดับชั้น</button>
                ${[1, 2, 3, 4, 5, 6].map((g) => `<button type="button" class="filter-pill" data-g="${g}">ป.${g}</button>`).join('')}
              </div>
            </div>
            <div class="banner-visual-card">
              <div class="banner-visual-photo">
                <img src="assets/study-kids.jpg" alt="คลังใบงานพิมพ์ได้">
                <span class="classroom-banner-tag">🖨️ พิมพ์ A4 พร้อมเฉลย</span>
              </div>
              <div class="banner-visual-mascot">
                <img src="assets/feen-mascot.jpg" alt="พี่ฟีน">
                <span>ฝึกทำเก่งขึ้นแน่!</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="container" id="ws-list"></div>
      </section>
    `;

    const listEl = document.getElementById('ws-list');
    function renderWs() {
      const items = DATA.worksheets.filter((w) => filterGrade === 'all' || String(w.grade) === filterGrade);
      listEl.className = showAnswers ? 'container show-answers' : 'container';
      listEl.innerHTML = items
        .map((w) => {
          const s = DATA.subjects.find((x) => x.id === w.subject);
          return `
            <article class="worksheet-paper">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                <span class="badge badge-primary">ป.${w.grade} • ${s ? s.icon + ' ' + s.nameTh : ''}</span>
                <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-cartoon-game btn-sm no-print play-ws-game" data-ws="${w.id}">🎮 เล่นเกมทบทวนใบงานนี้</button>
                  <div class="ws-qr-mini">
                    <img src="assets/website-qr.png" alt="QR Code ตรวจเฉลย">
                    <div style="font-size:0.72rem; line-height:1.3;"><strong>สแกนเข้าเว็บ</strong><br>ดูสไลด์ &amp; เล่นเกม</div>
                  </div>
                </div>
              </div>
              <h3>${escapeHtml(w.title)}</h3>
              <p style="font-size:0.9rem;">${escapeHtml(w.subtitle)}</p>
              ${w.items
                .map(
                  (it) => `
                  <div class="worksheet-q">
                    <div><strong>${escapeHtml(it.q)}</strong></div>
                    <div class="worksheet-answer">✅ เฉลย: ${escapeHtml(it.a)}</div>
                  </div>`
                )
                .join('')}
            </article>`;
        })
        .join('');

      listEl.querySelectorAll('.play-ws-game').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ws = DATA.worksheets.find((x) => x.id === btn.dataset.ws);
          if (!ws) return;
          if (ws.subject === 'math') {
            openMiniGameModal(`เกมทบทวน: ${ws.title}`, null, true, ws.grade);
          } else {
            const subjQs = DATA.grades.flatMap((g) => g.quiz).filter((q) => q.subject === ws.subject);
            openMiniGameModal(`เกมทบทวน: ${ws.title}`, subjQs.slice(0, 5), false, ws.grade);
          }
        });
      });
    }

    renderWs();
    root.querySelectorAll('#ws-grade-filter .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterGrade = btn.dataset.g;
        root.querySelectorAll('#ws-grade-filter .filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderWs();
      });
    });

    const ansBtn = document.getElementById('toggle-ans-btn');
    ansBtn.addEventListener('click', () => {
      showAnswers = !showAnswers;
      ansBtn.textContent = showAnswers ? '🙈 ซ่อนเฉลย' : '👁️ แสดงเฉลย';
      renderWs();
    });
  }

  /* =========================================================
     10. Offline Classroom Attendance System (attendance.html)
     ========================================================= */
  function initAttendancePage() {
    const root = document.getElementById('attendance-root');
    if (!root) return;

    const DEFAULT_ROSTER = [
      { id: 'ST-01', name: 'ด.ช.ต้นกล้า ใจดี', grade: 1, phone: '081-111-2222' },
      { id: 'ST-02', name: 'ด.ญ.ใบบัว สุขสันต์', grade: 1, phone: '081-333-4444' },
      { id: 'ST-03', name: 'ด.ช.ภูผา รักเรียน', grade: 4, phone: '089-555-6666' },
      { id: 'ST-04', name: 'ด.ญ.น้ำใส ฉลาดล้ำ', grade: 4, phone: '086-777-8888' },
      { id: 'ST-05', name: 'ด.ช.ธันวา ก้าวหน้า', grade: 6, phone: '082-999-0000' }
    ];

    function loadRoster() { try { const r = localStorage.getItem(ROSTER_KEY); return r ? JSON.parse(r) : DEFAULT_ROSTER; } catch (e) { return DEFAULT_ROSTER; } }
    function saveRoster(list) { try { localStorage.setItem(ROSTER_KEY, JSON.stringify(list)); } catch (e) {} }
    function loadRecords() { try { const r = localStorage.getItem(ATT_REC_KEY); return r ? JSON.parse(r) : {}; } catch (e) { return {}; } }
    function saveRecords(recs) { try { localStorage.setItem(ATT_REC_KEY, JSON.stringify(recs)); } catch (e) {} }

    let selectedDate = new Date().toISOString().slice(0, 10);
    let selectedSession = 'morning';
    let selectedGrade = 'all';

    root.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <span class="badge badge-success" style="margin-bottom:8px;">💾 Offline LocalStorage Ready</span>
          <h1>📋 ${escapeHtml(t('attTitle'))}</h1>
          <p style="margin:0; max-width:780px;">${escapeHtml(t('attSub'))}</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="panel no-print" style="margin-bottom:20px;">
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:12px; align-items:end;">
              <div class="form-group" style="margin:0;"><label>วันที่เรียน</label><input type="date" class="form-control" id="att-date" value="${selectedDate}"></div>
              <div class="form-group" style="margin:0;"><label>รอบเรียนในห้อง</label><select class="form-control" id="att-session"><option value="morning">รอบเช้า (09:00–12:00)</option><option value="afternoon">รอบบ่าย (13:00–16:00)</option><option value="evening">รอบเย็น (16:30–18:30)</option></select></div>
              <div class="form-group" style="margin:0;"><label>กรองระดับชั้น</label><select class="form-control" id="att-grade"><option value="all">ทุกระดับชั้น</option>${[1,2,3,4,5,6].map((g)=>`<option value="${g}">ป.${g}</option>`).join('')}</select></div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;"><button type="button" class="btn btn-primary btn-sm" id="att-export-btn">${escapeHtml(t('attExportCsv'))}</button><button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">${escapeHtml(t('printBtn'))}</button></div>
            </div>
            <hr style="border:none; border-top:1px solid var(--border-color); margin:16px 0;">
            <form id="att-add-form" style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
              <input type="text" class="form-control" name="name" placeholder="ชื่อ-นามสกุล นักเรียนใหม่" required style="flex:2; min-width:180px;">
              <select class="form-control" name="grade" style="width:110px;">${[1,2,3,4,5,6].map((g)=>`<option value="${g}">ป.${g}</option>`).join('')}</select>
              <input type="tel" class="form-control" name="phone" placeholder="เบอร์ผู้ปกครอง" style="flex:1; min-width:140px;">
              <button type="submit" class="btn btn-success btn-sm">${escapeHtml(t('attAddStudent'))}</button>
              <button type="button" class="btn btn-secondary btn-sm" id="att-import-reg">🎓 ${escapeHtml(t('attImportRegistered'))}</button>
            </form>
          </div>
          <div id="att-summary" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(140px, 1fr)); gap:12px; margin-bottom:18px;"></div>
          <div class="table-wrap">
            <table class="att-table">
              <thead><tr><th>รหัส</th><th>ชื่อ-นามสกุล</th><th>ชั้น</th><th>สถานะการเข้าเรียน</th><th>หมายเหตุ</th><th class="no-print">ลบ</th></tr></thead>
              <tbody id="att-tbody"></tbody>
            </table>
          </div>
        </div>
      </section>
    `;

    function getRecordKey() { return `${selectedDate}__${selectedSession}`; }

    function renderTable() {
      const roster = loadRoster();
      const dayRec = loadRecords()[getRecordKey()] || {};
      const visible = roster.filter((st) => selectedGrade === 'all' || String(st.grade) === selectedGrade);
      let cPresent = 0, cLate = 0, cLeave = 0, cAbsent = 0;
      visible.forEach((st) => {
        const s = dayRec[st.id]?.status || 'present';
        if (s === 'present') cPresent++; else if (s === 'late') cLate++; else if (s === 'leave') cLeave++; else if (s === 'absent') cAbsent++;
      });

      document.getElementById('att-summary').innerHTML = `
        <div class="stat-box"><div class="stat-label">ทั้งหมด</div><div class="stat-value">${visible.length} คน</div></div>
        <div class="stat-box"><div class="stat-label">${escapeHtml(t('attPresent'))}</div><div class="stat-value" style="color:var(--success)">${cPresent}</div></div>
        <div class="stat-box"><div class="stat-label">${escapeHtml(t('attLate'))}</div><div class="stat-value" style="color:var(--warning)">${cLate}</div></div>
        <div class="stat-box"><div class="stat-label">${escapeHtml(t('attLeave'))}</div><div class="stat-value" style="color:var(--primary)">${cLeave}</div></div>
        <div class="stat-box"><div class="stat-label">${escapeHtml(t('attAbsent'))}</div><div class="stat-value" style="color:var(--danger)">${cAbsent}</div></div>
      `;

      const tbody = document.getElementById('att-tbody');
      tbody.innerHTML = visible.map((st) => {
        const rec = dayRec[st.id] || { status: 'present', note: '' };
        return `
          <tr>
            <td><strong>${escapeHtml(st.id)}</strong></td>
            <td>${escapeHtml(st.name)}<br><small style="color:var(--text-muted)">${escapeHtml(st.phone || '')}</small></td>
            <td><span class="badge badge-primary">ป.${st.grade}</span></td>
            <td>
              <div class="status-group">
                <button type="button" class="status-btn ${rec.status === 'present' ? 'active-present' : ''}" data-st="${st.id}" data-val="present">✔ ${escapeHtml(t('attPresent'))}</button>
                <button type="button" class="status-btn ${rec.status === 'late' ? 'active-late' : ''}" data-st="${st.id}" data-val="late">⏰ ${escapeHtml(t('attLate'))}</button>
                <button type="button" class="status-btn ${rec.status === 'leave' ? 'active-leave' : ''}" data-st="${st.id}" data-val="leave">📝 ${escapeHtml(t('attLeave'))}</button>
                <button type="button" class="status-btn ${rec.status === 'absent' ? 'active-absent' : ''}" data-st="${st.id}" data-val="absent">✖ ${escapeHtml(t('attAbsent'))}</button>
              </div>
            </td>
            <td><input type="text" class="form-control att-note" data-st="${st.id}" value="${escapeHtml(rec.note || '')}" placeholder="หมายเหตุ..." style="padding:6px 10px;"></td>
            <td class="no-print"><button type="button" class="util-btn att-del" data-st="${st.id}">🗑️</button></td>
          </tr>`;
      }).join('');

      tbody.querySelectorAll('.status-btn').forEach((btn) => btn.addEventListener('click', () => {
        const recs = loadRecords(); const key = getRecordKey();
        if (!recs[key]) recs[key] = {};
        recs[key][btn.dataset.st] = { ...(recs[key][btn.dataset.st] || { note: '' }), status: btn.dataset.val };
        saveRecords(recs); renderTable();
      }));
      tbody.querySelectorAll('.att-note').forEach((inp) => inp.addEventListener('change', () => {
        const recs = loadRecords(); const key = getRecordKey();
        if (!recs[key]) recs[key] = {};
        recs[key][inp.dataset.st] = { ...(recs[key][inp.dataset.st] || { status: 'present' }), note: inp.value };
        saveRecords(recs);
      }));
      tbody.querySelectorAll('.att-del').forEach((btn) => btn.addEventListener('click', () => {
        saveRoster(loadRoster().filter((x) => x.id !== btn.dataset.st)); renderTable();
      }));
    }

    document.getElementById('att-date').addEventListener('change', (e) => { selectedDate = e.target.value; renderTable(); });
    document.getElementById('att-session').addEventListener('change', (e) => { selectedSession = e.target.value; renderTable(); });
    document.getElementById('att-grade').addEventListener('change', (e) => { selectedGrade = e.target.value; renderTable(); });
    document.getElementById('att-add-form').addEventListener('submit', (e) => {
      e.preventDefault(); const fd = new FormData(e.target); const list = loadRoster();
      list.push({ id: `ST-${String(list.length + 1).padStart(2, '0')}`, name: String(fd.get('name')).trim(), grade: Number(fd.get('grade') || 1), phone: String(fd.get('phone') || '').trim() });
      saveRoster(list); e.target.reset(); renderTable();
    });
    document.getElementById('att-import-reg').addEventListener('click', () => {
      const student = getStudent(); if (!student) { openEnrollmentModal(); return; }
      const list = loadRoster();
      if (!list.some((x) => x.id === student.id)) { list.push({ id: student.id, name: `${student.fullName} (${student.nickname})`, grade: student.grade, phone: student.phone }); saveRoster(list); renderTable(); }
    });
    document.getElementById('att-export-btn').addEventListener('click', () => {
      const roster = loadRoster(); const dayRec = loadRecords()[getRecordKey()] || {};
      const statusMap = { present: 'มาเรียน', late: 'มาสาย', leave: 'ลา', absent: 'ขาดเรียน' };
      const rows = [['วันที่', 'รอบเรียน', 'รหัส', 'ชื่อ-นามสกุล', 'ระดับชั้น', 'สถานะ', 'หมายเหตุ']];
      roster.forEach((st) => { const rec = dayRec[st.id] || { status: 'present', note: '' }; rows.push([selectedDate, selectedSession, st.id, st.name, `ป.${st.grade}`, statusMap[rec.status] || 'มาเรียน', rec.note || '']); });
      const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `attendance_${selectedDate}_${selectedSession}.csv`; a.click(); URL.revokeObjectURL(url);
    });
    renderTable();
  }

  /* =========================================================
     11. Quiz Center & Formulas Library
     ========================================================= */
  function initQuizPage() {
    const selectorEl = document.getElementById('quiz-grade-selector');
    const quizBox = document.getElementById('quiz-center-box');
    const statsEl = document.getElementById('quiz-best-scores');
    if (!selectorEl || !quizBox) return;

    function renderBestScores() {
      if (!statsEl) return;
      statsEl.innerHTML = DATA.grades.map((g) => {
        let best = null; try { best = localStorage.getItem(`math_best_p${g.id}`); } catch (e) {}
        return `<div class="stat-box"><div class="stat-label">สถิติสูงสุด ${g.shortName}</div><div class="stat-value" style="color:${g.color}">${best !== null ? `${best}%` : '—'}</div></div>`;
      }).join('');
    }

    function startQuiz(key) {
      selectorEl.querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('active', b.dataset.key === key));
      const questions = key === 'all' ? DATA.grades.flatMap((g) => g.quiz.slice(0, 2)) : (DATA.grades.find((x) => String(x.id) === key)?.quiz || []);
      mountQuiz(quizBox, questions, {
        storageKey: key === 'all' ? 'math_best_all' : `math_best_p${key}`,
        grade: key === 'all' ? 0 : Number(key),
        subject: 'math',
        topic: key === 'all' ? 'แบบทดสอบคละทุกระดับชั้น' : `แบบทดสอบออนไลน์ 5 วิชา ป.${key}`,
        onComplete: renderBestScores
      });
    }

    selectorEl.innerHTML = DATA.grades.map((g) => `<button type="button" class="filter-pill" data-key="${g.id}">ครบ 5 วิชา ${g.shortName}</button>`).join('') + `<button type="button" class="filter-pill" data-key="all">คละทุกระดับชั้น</button>`;
    selectorEl.querySelectorAll('.filter-pill').forEach((btn) => btn.addEventListener('click', () => startQuiz(btn.dataset.key)));
    renderBestScores(); startQuiz('1');
  }

  function initFormulasPage() {
    const filterEl = document.getElementById('formula-filters');
    const gridEl = document.getElementById('formula-grid');
    const searchEl = document.getElementById('formula-search');
    if (!filterEl || !gridEl) return;

    const categories = ['ทั้งหมด', ...new Set(DATA.formulas.map((f) => f.category))];
    let activeCat = 'ทั้งหมด';
    filterEl.innerHTML = categories.map((c, i) => `<button type="button" class="filter-pill ${i === 0 ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('');

    function renderFormulas() {
      const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
      const items = DATA.formulas.filter((f) => (activeCat === 'ทั้งหมด' || f.category === activeCat) && (!q || `${f.title} ${f.expression} ${f.note} ${f.category} ${f.grade}`.toLowerCase().includes(q)));
      gridEl.innerHTML = items.map((f) => `
        <article class="formula-card">
          <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:8px;">
            <span class="badge badge-primary">${escapeHtml(f.category)}</span>
            <span class="badge badge-accent">${escapeHtml(f.grade)}</span>
          </div>
          <h3>${escapeHtml(f.title)}</h3>
          <div class="formula-expr">${escapeHtml(f.expression)}</div>
          <p style="margin:0; font-size:0.9rem;">${escapeHtml(f.note)}</p>
        </article>`).join('');
    }

    filterEl.querySelectorAll('.filter-pill').forEach((btn) => btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      filterEl.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active'); renderFormulas();
    }));
    searchEl?.addEventListener('input', renderFormulas);
    renderFormulas();
  }

  /* =========================================================
     12. Members-Only Exam Statistics Page (stats.html)
     ========================================================= */
  function initStatsPage() {
    const root = document.getElementById('stats-root');
    if (!root) return;
    const student = getStudent();

    if (!student) {
      root.innerHTML = `
        <section class="section">
          <div class="container">
            <div class="panel" style="max-width:620px; margin:24px auto; text-align:center; padding:36px 24px;">
              <img src="assets/feen-mascot.jpg" alt="พี่ฟีน" style="width:130px; height:165px; object-fit:cover; border-radius:20px; border:3px solid var(--primary); margin-bottom:12px;">
              <h2>🔒 สิทธิ์เฉพาะนักเรียนที่สมัครเรียนเท่านั้น</h2>
              <p>หน้า <strong>สถิติการทำข้อสอบ (รายบุคคล &amp; ภาพรวมทุกบทเรียน)</strong> สงวนสิทธิ์ให้ดูได้เฉพาะนักเรียนที่ลงทะเบียนสมัครเรียนและยืนยันสลิปชำระเงิน 199.00 บาทแล้วเท่านั้นครับ</p>
              <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:16px;">
                <button type="button" class="btn btn-primary" id="stats-go-enroll">💳 ชำระเงิน 199 ฿ &amp; สมัครเรียนทันที</button>
                <a href="p1.html" class="btn btn-secondary">🚀 กลับไปเรียนฟรี (ไม่บันทึกสถิติ)</a>
              </div>
            </div>
          </div>
        </section>
      `;
      root.querySelector('#stats-go-enroll')?.addEventListener('click', openEnrollmentModal);
      return;
    }

    const allStats = window.KS_STATS ? window.KS_STATS.loadStats() : [];
    const myStats = allStats.filter((r) => r.studentId === student.id);
    const payments = window.KS_STATS ? window.KS_STATS.loadPayments() : [];

    const avg = (arr) => (arr.length ? Math.round(arr.reduce((s, x) => s + x.percent, 0) / arr.length) : 0);
    const subjLabel = (id) => {
      const s = DATA.subjects.find((x) => x.id === id);
      return s ? `${s.icon} ${s.nameTh}` : id;
    };

    function renderSubjBars(records) {
      return `
        <div class="bar-chart-list">
          ${DATA.subjects
            .map((s) => {
              const subRecs = records.filter((r) => r.subject === s.id);
              const pct = avg(subRecs);
              return `
                <div class="bar-row">
                  <span>${s.icon} ${escapeHtml(s.nameTh)}</span>
                  <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
                  <strong>${subRecs.length ? pct + '%' : '—'}</strong>
                </div>`;
            })
            .join('')}
        </div>`;
    }

    let activeTab = 'individual';

    function renderStatsBody() {
      const slot = document.getElementById('stats-tab-body');
      if (!slot) return;

      if (activeTab === 'individual') {
        slot.innerHTML = `
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:12px; margin-bottom:20px;">
            <div class="stat-box"><div class="stat-label">รหัสนักเรียน</div><div class="stat-value">${escapeHtml(student.id)}</div></div>
            <div class="stat-box"><div class="stat-label">จำนวนครั้งที่ทำข้อสอบ</div><div class="stat-value">${myStats.length} ครั้ง</div></div>
            <div class="stat-box"><div class="stat-label">คะแนนเฉลี่ยของฉัน</div><div class="stat-value" style="color:var(--success)">${myStats.length ? avg(myStats) + '%' : '—'}</div></div>
            <div class="stat-box"><div class="stat-label">ระดับชั้น</div><div class="stat-value">ป.${student.grade}</div></div>
          </div>

          <div class="panel" style="margin-bottom:20px;">
            <h3>📈 คะแนนเฉลี่ยรายบุคคลแยกตาม 5 วิชา</h3>
            ${renderSubjBars(myStats)}
          </div>

          <div class="panel">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
              <h3 style="margin:0;">📝 ประวัติการทำข้อสอบทุกเรื่อง/ทุกบทของฉัน</h3>
              <button type="button" class="btn btn-secondary btn-sm no-print" onclick="window.print()">🖨️ พิมพ์รายงานผลสอบ</button>
            </div>
            ${
              myStats.length
                ? `<div class="table-wrap"><table class="att-table">
                    <thead><tr><th>วันที่-เวลา</th><th>ชั้น</th><th>วิชา</th><th>บทเรียน / เรื่องที่ทำ</th><th>คะแนน</th><th>ร้อยละ</th></tr></thead>
                    <tbody>
                      ${myStats
                        .map(
                          (r) => `<tr>
                            <td>${new Date(r.timestamp).toLocaleString('th-TH')}</td>
                            <td>ป.${r.grade}</td>
                            <td>${subjLabel(r.subject)}</td>
                            <td>${escapeHtml(r.topic)}</td>
                            <td><strong>${r.score}/${r.total}</strong></td>
                            <td><span class="badge ${r.percent >= 80 ? 'badge-success' : 'badge-accent'}">${r.percent}%</span></td>
                          </tr>`
                        )
                        .join('')}
                    </tbody>
                  </table></div>`
                : `<p>ยังไม่มีประวัติการทำข้อสอบของน้อง${escapeHtml(student.nickname)} ลองเข้าไปทำ <a href="quiz.html">แบบทดสอบออนไลน์</a> หรือ <a href="p${student.grade}.html">เกมประจำคาบ ป.${student.grade}</a> ระบบจะบันทึกสถิติให้อัตโนมัติทันที!</p>`
            }
          </div>`;
      } else if (activeTab === 'overall') {
        // Group by enrolled student
        const byStudent = {};
        allStats.forEach((r) => {
          if (!byStudent[r.studentId]) {
            byStudent[r.studentId] = { id: r.studentId, name: r.studentName, nickname: r.studentNickname, grade: r.grade, count: 0, sumPct: 0 };
          }
          byStudent[r.studentId].count++;
          byStudent[r.studentId].sumPct += r.percent;
        });
        const ranked = Object.values(byStudent)
          .map((x) => ({ ...x, avgPct: Math.round(x.sumPct / x.count) }))
          .sort((a, b) => b.avgPct - a.avgPct);

        slot.innerHTML = `
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:12px; margin-bottom:20px;">
            <div class="stat-box"><div class="stat-label">นักเรียนที่มีสถิติ</div><div class="stat-value">${ranked.length} คน</div></div>
            <div class="stat-box"><div class="stat-label">ทำข้อสอบรวมทั้งหมด</div><div class="stat-value">${allStats.length} ครั้ง</div></div>
            <div class="stat-box"><div class="stat-label">คะแนนเฉลี่ยรวมทุกชั้น</div><div class="stat-value" style="color:var(--primary)">${avg(allStats)}%</div></div>
          </div>

          <div class="panel" style="margin-bottom:20px;">
            <h3>🏆 คะแนนเฉลี่ยภาพรวมทุกวิชาของนักเรียนที่สมัครเรียน</h3>
            ${renderSubjBars(allStats)}
          </div>

          <div class="panel">
            <h3>📋 สรุปผลคะแนนนักเรียนที่สมัครเรียนทั้งหมด</h3>
            <div class="table-wrap"><table class="att-table">
              <thead><tr><th>อันดับ</th><th>รหัส</th><th>ชื่อ-นามสกุล (ชื่อเล่น)</th><th>ชั้น</th><th>จำนวนครั้งที่ทำ</th><th>คะแนนเฉลี่ย</th></tr></thead>
              <tbody>
                ${ranked
                  .map(
                    (st, i) => `<tr>
                      <td><strong>#${i + 1}</strong></td>
                      <td>${escapeHtml(st.id)}</td>
                      <td>${escapeHtml(st.name)} (${escapeHtml(st.nickname)})</td>
                      <td>ป.${st.grade}</td>
                      <td>${st.count} ครั้ง</td>
                      <td><span class="badge badge-success">${st.avgPct}%</span></td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table></div>
          </div>`;
      } else {
        slot.innerHTML = `
          <div class="panel">
            <h3>💳 ประวัติสลิปการโอนเงินที่ตรวจสอบแล้ว (199.00 บาท)</h3>
            ${
              payments.length
                ? `<div class="table-wrap"><table class="att-table">
                    <thead><tr><th>รหัสชำระเงิน</th><th>นักเรียน</th><th>ชั้น</th><th>ยอดโอน</th><th>เวลาโอน</th><th>สลิป</th><th>สถานะ</th></tr></thead>
                    <tbody>
                      ${payments
                        .map(
                          (p) => `<tr>
                            <td><strong>${escapeHtml(p.id)}</strong></td>
                            <td>${escapeHtml(p.studentName)} (${escapeHtml(p.nickname)})</td>
                            <td>ป.${p.grade}</td>
                            <td>${p.amount}.00 ฿</td>
                            <td>${escapeHtml(p.transferTime)}</td>
                            <td>${p.slipThumb ? `<img src="${p.slipThumb}" alt="สลิป" style="width:46px; height:58px; object-fit:cover; border-radius:6px; border:1px solid var(--border-color);">` : '—'}</td>
                            <td><span class="badge badge-success">✅ ตรวจสอบแล้ว</span></td>
                          </tr>`
                        )
                        .join('')}
                    </tbody>
                  </table></div>`
                : `<p>ยังไม่มีรายการสลิปโอนเงินในเครื่องนี้</p>`
            }
          </div>`;
      }
    }

    root.innerHTML = `
      <section class="page-banner">
        <div class="container">
          <div class="breadcrumb"><a href="index.html">หน้าหลัก</a> / <strong>สถิติผลสอบ</strong></div>
          <h1>📊 ระบบบันทึกสถิติการทำข้อสอบ (รายบุคคล &amp; ภาพรวม)</h1>
          <p style="margin:0;">ยินดีต้อนรับ <strong>${escapeHtml(student.fullName)} (${escapeHtml(student.nickname)})</strong> • สถิติบันทึกอัตโนมัติทุกบทเรียน ทุกสไลด์ และทุกแบบทดสอบ</p>
          <div class="tabs" id="stats-tabs" style="margin-top:16px;">
            <button type="button" class="tab-btn active" data-tab="individual">👤 สถิติรายบุคคลของฉัน</button>
            <button type="button" class="tab-btn" data-tab="overall">🏆 ภาพรวมนักเรียนที่สมัครเรียนทุกคน</button>
            <button type="button" class="tab-btn" data-tab="payments">💳 สลิปการโอนเงิน (ครูตรวจสอบ)</button>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="container" id="stats-tab-body"></div>
      </section>
    `;

    root.querySelectorAll('#stats-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        root.querySelectorAll('#stats-tabs .tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderStatsBody();
      });
    });

    renderStatsBody();
  }

  function rerenderAll() {
    applyPrefs();
    renderLayout();
    const page = document.body.dataset.page;
    if (page === 'home') initHomePage();
    else if (page === 'grade') initGradePage();
    else if (page === 'games') initGamesPage();
    else if (page === 'worksheets') initWorksheetsPage();
    else if (page === 'attendance') initAttendancePage();
    else if (page === 'quiz') initQuizPage();
    else if (page === 'formulas') initFormulasPage();
    else if (page === 'stats') initStatsPage();
  }

  applyPrefs();
  document.addEventListener('DOMContentLoaded', rerenderAll);
})();
