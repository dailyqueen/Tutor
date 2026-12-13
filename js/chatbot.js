/* =========================================================
   บ้านคิดส์เก่ง Tutor By Feen — 100% Offline Website-Only Q&A Chatbot
   ตอบคำถามเฉพาะเนื้อหาและฟีเจอร์ภายในเว็บไซต์นี้เท่านั้น
   ========================================================= */

(function () {
  'use strict';

  const DATA = window.MATH_DATA;
  if (!DATA) return;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isEn() {
    return document.documentElement.lang === 'en';
  }

  /* =========================================================
     Offline Knowledge Base (Strictly Website Content Only)
     ========================================================= */
  const SITE_FAQS = [
    {
      keywords: ['สมัคร', 'ลงทะเบียน', 'บัตรนักเรียน', 'ล็อก', 'ปลดล็อก', 'enroll', 'register', 'sign up', 'login', 'id card'],
      answerTh:
        'ตอนนี้<strong>เข้าเรียน เล่นเกม ทำใบงาน และทำแบบทดสอบได้ทันทีโดยไม่ต้องลงทะเบียนก่อน</strong>เลยจ้า! ส่วนปุ่ม <strong>“📝 สมัครเรียน”</strong> มุมขวาบนมีไว้สำหรับน้องๆ ที่อยากสร้างบัตรนักเรียนหรือดึงชื่อเข้าห้องเรียนออฟไลน์นะ 💜',
      answerEn:
        'You can now <strong>access all lessons, games, worksheets, and quizzes immediately without registering</strong>! The optional <strong>“📝 Enroll Now”</strong> button is only for creating a Student ID card or syncing with offline attendance. 💜'
    },
    {
      keywords: ['สไลด์', 'slide', 'slides', 'นำเสนอ', 'กระดาน'],
      answerTh:
        'ทุกคาบเรียน ป.1–ป.6 ทั้ง 5 วิชามี <strong>สไลด์ประกอบการสอน 5 สไลด์</strong> เลยจ้า! กดปุ่ม <strong>“📽️ เปิดสไลด์สอนคาบนี้”</strong> ในแต่ละหน่วย สามารถสลับได้ทั้ง <strong>🏫 สไลด์เสมือนจริง</strong> และ <strong>🎨 สไลด์การ์ตูนสนุก</strong> พร้อมปุ่มเสียงครูฟีนอ่านสไลด์และโหมดเต็มจอด้วยนะ!',
      answerEn:
        'Every single lesson unit (G.1–G.6, all 5 subjects) includes an interactive <strong>5-slide teaching deck</strong>! Click <strong>“📽️ Open Lesson Slides”</strong> in any unit to switch between Realistic Classroom and Fun Cartoon slides with voice narration and fullscreen mode!'
    },
    {
      keywords: ['เกม', 'เล่นเกม', 'คิดเลขไว', 'จับคู่', 'game', 'games', 'play'],
      answerTh:
        'ในเว็บมีเกมให้เล่นทั้ง 2 แบบเลยจ้า:<br>1) <strong>ลานเกม 5 วิชา</strong> (คิดเลขไว 30 วิ, จับคู่คำศัพท์อังกฤษ-ไทย, วิทย์พิชิตดวงดาว, เซียนภาษาไทย, ตะลุยแดนไทย)<br>2) <strong>เกมประจำคาบเรียนและใบงาน</strong> กดปุ่ม “🎮 เล่นเกมประจำคาบนี้” ได้ในทุกหน่วยเรียน!<br><a href="games.html">→ ไปที่หน้าเกมการเรียนรู้</a>',
      answerEn:
        'We have 5 subject mini-games (Math Speed, Vocab Match, Science, Thai, Social) plus per-lesson and per-worksheet mini-games inside every grade page!<br><a href="games.html">→ Go to Mini Games</a>'
    },
    {
      keywords: ['ใบงาน', 'พิมพ์', 'เฉลย', 'การบ้าน', 'worksheet', 'worksheets', 'print'],
      answerTh:
        'คลังใบงานพิมพ์ได้มีครบ ป.1–ป.6 ทั้ง 5 วิชาเลยจ้า สามารถกรองตามระดับชั้น กดปุ่ม <strong>“👁️ แสดงเฉลย”</strong> สำหรับครู/ผู้ปกครอง กด <strong>“🖨️ พิมพ์เอกสาร”</strong> เป็น A4 และกด <strong>“🎮 เล่นเกมทบทวนใบงานนี้”</strong> ได้ด้วยนะ!<br><a href="worksheets.html">→ เปิดคลังใบงานพิมพ์ได้</a>',
      answerEn:
        'Printable A4 worksheets are available for Grades 1–6 across all 5 subjects, with a Show/Hide Answer Key toggle and an interactive review game!<br><a href="worksheets.html">→ Open Worksheets</a>'
    },
    {
      keywords: ['เช็คชื่อ', 'เข้าเรียน', 'มาสาย', 'ขาดเรียน', 'ห้องเรียน', 'excel', 'csv', 'attendance', 'offline'],
      answerTh:
        'ระบบเช็คชื่อห้องเรียนจริงทำงานแบบ <strong>ออฟไลน์ 100%</strong> เก็บข้อมูลในเครื่องอัตโนมัติ เลือกวันที่ รอบเรียน (เช้า/บ่าย/เย็น) เพิ่ม-ลบรายชื่อ ดึงนักเรียนที่สมัครเรียนเข้าห้อง เช็คสถานะ มาเรียน/มาสาย/ลา/ขาดเรียน และส่งออกไฟล์ <strong>CSV เปิดใน Excel</strong> ได้เลย!<br><a href="attendance.html">→ เปิดระบบเช็คชื่อห้องเรียน</a>',
      answerEn:
        'Our 100% offline classroom attendance tracker stores records locally on your device, supports Present/Late/Leave/Absent statuses, imports enrolled students, and exports UTF-8 CSV for Excel!<br><a href="attendance.html">→ Open Attendance System</a>'
    },
    {
      keywords: ['แบบทดสอบ', 'ข้อสอบ', 'ควิซ', 'คะแนน', 'quiz', 'test', 'exam'],
      answerTh:
        'หน้าแบบทดสอบออนไลน์มีโจทย์ครบ 5 วิชา ป.1–ป.6 พร้อมตรวจคำตอบ เฉลยละเอียดทันที และบันทึกสถิติคะแนนสูงสุดไว้ในเครื่องอัตโนมัติ!<br><a href="quiz.html">→ ไปที่หน้าแบบทดสอบออนไลน์</a>',
      answerEn:
        'Our online quiz center covers all 5 subjects for Grades 1–6 with instant explanations and local high-score tracking!<br><a href="quiz.html">→ Go to Quizzes</a>'
    },
    {
      keywords: ['สี', 'ธีม', 'กลางคืน', 'กลางวัน', 'ภาษา', 'ตัวอักษร', 'เทมเพลต', 'dark', 'theme', 'font', 'language', 'template'],
      answerTh:
        'ปรับแต่งหน้าตาเว็บไซต์ได้ทันทีจาก<strong>แถบเครื่องมือบนสุด</strong>ของทุกหน้าเลยจ้า:<br>• โหมด 🌙 กลางคืน / ☀️ กลางวัน<br>• สลับภาษา 🌐 TH / EN<br>• ขนาดตัวอักษร A- / A / A+ / A++<br>• จุดสีเลือกธีม 7 โทนสี<br>• เทมเพลต 4 แบบ (การ์ตูน / สดใส / โมเดิร์น / คลาสสิก)',
      answerEn:
        'You can customize everything directly from the <strong>top bar</strong> on every page: Day/Night mode, TH/EN language, Font Size (A- to A++), 7 Color Palettes, and 4 Website Templates!'
    },
    {
      keywords: ['มีวิชาอะไร', 'กี่วิชา', 'วิชาอะไรบ้าง', 'subjects', 'what subjects', 'หลักสูตร'],
      answerTh:
        'เว็บไซต์ <strong>บ้านคิดส์เก่ง Tutor By Feen</strong> สอนครบ <strong>5 วิชาหลัก ป.1–ป.6</strong> ตามหลักสูตรแกนกลาง สพฐ. ได้แก่:<br>1. 🧮 คณิตศาสตร์<br>2. 🔬 วิทยาศาสตร์และเทคโนโลยี<br>3. 🌍 สังคมศึกษา ศาสนา และวัฒนธรรม<br>4. 🔤 ภาษาอังกฤษ<br>5. 📖 ภาษาไทย',
      answerEn:
        '<strong>KidsSmart Tutor By Feen</strong> covers all <strong>5 core primary subjects (Grades 1–6)</strong>: Math, Science & Tech, Social Studies, English, and Thai Language.'
    },
    {
      keywords: ['สวัสดี', 'หวัดดี', 'ดีจ้า', 'ชื่ออะไร', 'ฟีน', 'feen', 'hello', 'hi', 'hey'],
      answerTh:
        'สวัสดีจ้า! พี่ฟีน (By Feen) ผู้ช่วยประจำเว็บไซต์ <strong>บ้านคิดส์เก่ง Tutor By Feen</strong> ถามพี่ฟีนเรื่องบทเรียน ป.1–ป.6 สูตร 5 วิชา เกม ใบงาน การสมัครเรียน หรือระบบเช็คชื่อออฟไลน์ได้เลยนะ 💜✨',
      answerEn:
        'Hello! I am Feen, your offline helper for <strong>KidsSmart Tutor By Feen</strong>. Ask me about Grades 1–6 lessons, formulas, games, worksheets, enrollment, or offline attendance! 💜✨'
    }
  ];

  function answerQuestion(rawText) {
    const q = (rawText || '').trim();
    if (!q) return '';
    const lower = q.toLowerCase();

    // 1. Check specific Grade mention (ป.1 - ป.6 / p1 - p6 / grade 1 - 6)
    const gradeMatch = lower.match(/(?:ป\.?\s*|p\.?\s*|grade\s*)([1-6])/);
    if (gradeMatch) {
      const gId = Number(gradeMatch[1]);
      const grade = DATA.grades.find((g) => g.id === gId);
      if (grade) {
        const subjectMentions = DATA.subjects.find(
          (s) =>
            lower.includes(s.id) ||
            lower.includes(s.nameTh.slice(0, 4).toLowerCase()) ||
            lower.includes(s.nameEn.toLowerCase().split(' ')[0])
        );

        if (subjectMentions) {
          const units =
            subjectMentions.id === 'math'
              ? [...grade.semesters[1], ...grade.semesters[2]]
              : (grade.extraSubjects && grade.extraSubjects[subjectMentions.id]) || [];
          const list = units.map((u) => `• คาบที่ ${u.unit}: ${escapeHtml(u.title)}`).join('<br>');
          return `<strong>${subjectMentions.icon} ${escapeHtml(subjectMentions.nameTh)} (${grade.shortName})</strong><br>${list}<br><a href="${grade.slug}">→ เข้าห้องเรียน ${grade.shortName}</a>`;
        }

        return `<strong>📘 ${escapeHtml(isEn() ? grade.titleEn : grade.title)}</strong><br>${escapeHtml(grade.summary)}<br><small>หัวข้อเด่น: ${grade.highlights.map(escapeHtml).join(' • ')}</small><br><a href="${grade.slug}">→ เข้าห้องเรียน ${grade.shortName} (ครบ 5 วิชา + เกม)</a>`;
      }
    }

    // 2. Check Website Feature FAQs
    for (const faq of SITE_FAQS) {
      if (faq.keywords.some((kw) => lower.includes(kw))) {
        return isEn() ? faq.answerEn : faq.answerTh;
      }
    }

    // 3. Check Formulas & Study Notes
    const matchedFormulas = DATA.formulas.filter((f) => {
      const hay = `${f.category} ${f.title} ${f.expression} ${f.note} ${f.grade}`.toLowerCase();
      return lower
        .split(/\s+/)
        .filter((w) => w.length >= 2)
        .some((word) => hay.includes(word));
    });
    if (matchedFormulas.length > 0 && (lower.includes('สูตร') || lower.includes('formula') || lower.includes('พื้นที่') || lower.includes('วงกลม') || lower.includes('ปริมาตร') || lower.includes('tense') || lower.includes('ดาวเคราะห์') || lower.includes('อักษรกลาง') || lower.includes('พ.ศ') || lower.includes('ห.ร.ม') || lower.includes('ค.ร.น') || lower.includes('ร้อยละ'))) {
      const top = matchedFormulas.slice(0, 2);
      return (
        top
          .map(
            (f) =>
              `<strong>📚 ${escapeHtml(f.title)} (${escapeHtml(f.grade)})</strong><br><code>${escapeHtml(f.expression)}</code><br><small>${escapeHtml(f.note)}</small>`
          )
          .join('<hr style="border:none;border-top:1px dashed var(--border-color);margin:8px 0;">') +
        `<br><a href="formulas.html">→ ดูคลังสูตรทั้งหมด</a>`
      );
    }

    // 4. Search across all curriculum units (all 6 grades × 5 subjects)
    const tokens = lower.split(/\s+/).filter((w) => w.length >= 2);
    const unitHits = [];
    DATA.grades.forEach((g) => {
      const mathUnits = [...g.semesters[1], ...g.semesters[2]].map((u) => ({ ...u, subjName: 'คณิตศาสตร์', grade: g }));
      const extraUnits = Object.entries(g.extraSubjects || {}).flatMap(([sId, list]) => {
        const sObj = DATA.subjects.find((x) => x.id === sId);
        return list.map((u) => ({ ...u, subjName: sObj ? sObj.nameTh : sId, grade: g }));
      });

      [...mathUnits, ...extraUnits].forEach((u) => {
        const hay = `${u.title} ${u.strand} ${u.objectives.join(' ')} ${u.example} ${u.subjName}`.toLowerCase();
        let score = 0;
        if (hay.includes(lower)) score += 5;
        tokens.forEach((tk) => {
          if (hay.includes(tk)) score += 1;
        });
        if (score > 0) unitHits.push({ score, u });
      });
    });

    if (unitHits.length > 0) {
      unitHits.sort((a, b) => b.score - a.score);
      const best = unitHits.slice(0, 2);
      return best
        .map(
          ({ u }) =>
            `<strong>📖 ${escapeHtml(u.grade.shortName)} • ${escapeHtml(u.subjName)}: ${escapeHtml(u.title)}</strong><br>✨ ตัวอย่าง: ${escapeHtml(u.example)}<br><a href="${u.grade.slug}">→ ไปเรียนบทนี้ (${escapeHtml(u.grade.shortName)})</a>`
        )
        .join('<hr style="border:none;border-top:1px dashed var(--border-color);margin:8px 0;">');
    }

    // 5. Fallback formula match if any keyword hit
    if (matchedFormulas.length > 0) {
      const f = matchedFormulas[0];
      return `<strong>📚 ${escapeHtml(f.title)} (${escapeHtml(f.grade)})</strong><br>${escapeHtml(f.expression)}<br><small>${escapeHtml(f.note)}</small><br><a href="formulas.html">→ เปิดคลังสูตร</a>`;
    }

    // 6. Strict Website-Only Guardrail (Off-topic rejection)
    return isEn()
      ? 'Sorry! I work 100% offline and can only answer questions about <strong>KidsSmart Tutor By Feen</strong> (Grades 1–6 lessons across 5 subjects, formulas, games, worksheets, enrollment, and offline attendance). Try typing a topic like "fractions", "Grade 4", "Tense", or click a quick button below! 😊'
      : 'ขออภัยจ้า พี่ฟีนทำงานแบบออฟไลน์และตอบได้<strong>เฉพาะข้อมูลและบทเรียนภายในเว็บไซต์ บ้านคิดส์เก่ง Tutor By Feen เท่านั้น</strong> (ป.1–ป.6 ครบ 5 วิชา, สูตร, ใบงาน, เกม, การสมัครเรียน และระบบเช็คชื่อออฟไลน์) ลองพิมพ์ชื่อบทเรียน เช่น “เศษส่วน”, “ระบบสุริยะ”, “ป.6” หรือกดปุ่มคำถามด้านล่างได้เลยนะ 😊';
  }

  const CHAT_HIDE_KEY = 'ks_chatbot_hidden_v1';

  function isChatHidden() {
    try { return localStorage.getItem(CHAT_HIDE_KEY) === 'true'; } catch (e) { return false; }
  }

  function setChatHidden(hidden) {
    try { localStorage.setItem(CHAT_HIDE_KEY, hidden ? 'true' : 'false'); } catch (e) {}
    document.body.classList.toggle('feen-chat-hidden', hidden);
    const topBtn = document.getElementById('quick-chat-toggle-btn');
    if (topBtn) {
      topBtn.classList.toggle('active', !hidden);
      topBtn.textContent = hidden ? '💬 แชทบอท: ซ่อน' : '💬 แชทบอท: แสดง';
    }
  }

  window.KS_CHATBOT = {
    isHidden: isChatHidden,
    setHidden: setChatHidden,
    toggle: () => setChatHidden(!isChatHidden())
  };

  /* =========================================================
     Mount Floating Chatbot UI at Bottom-Right (Always On, Hideable During Study)
     ========================================================= */
  function mountChatbot() {
    if (document.getElementById('feen-chat-fab')) return;

    const wrap = document.createElement('div');
    wrap.className = 'feen-chat-fab-wrap no-print';
    wrap.innerHTML = `
      <button type="button" id="feen-chat-hide-btn" class="feen-chat-hide-btn" title="ซ่อนแชทบอทตอนเรียน">✕</button>
      <button type="button" id="feen-chat-fab" class="feen-chat-fab" aria-label="เปิดแชทบอทถาม-ตอบ พี่ฟีน">
        <img src="assets/feen-avatar.jpg" alt="Feen"><span>ถามพี่ฟีน 💬</span>
      </button>
    `;

    const restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.id = 'feen-chat-restore';
    restoreBtn.className = 'feen-chat-restore no-print';
    restoreBtn.textContent = '💬 แสดงพี่ฟีน';

    const win = document.createElement('section');
    win.id = 'feen-chat-window';
    win.className = 'feen-chat-window no-print';
    win.setAttribute('aria-label', 'แชทบอทถาม-ตอบออฟไลน์ พี่ฟีน');

    win.innerHTML = `
      <div class="feen-chat-header">
        <div class="feen-chat-header-info">
          <img src="assets/feen-avatar.jpg" alt="พี่ฟีน">
          <div>
            <h4>พี่ฟีน Q&amp;A Bot (ออฟไลน์)</h4>
            <small>ตอบเฉพาะเนื้อหาในเว็บ บ้านคิดส์เก่ง By Feen</small>
          </div>
        </div>
        <div style="display:flex; gap:6px; align-items:center;">
          <button type="button" class="feen-chat-close" id="feen-chat-hide-in" title="ซ่อนแชทบอทตอนเรียน">👁️</button>
          <button type="button" class="feen-chat-close" id="feen-chat-close" aria-label="พับหน้าต่างแชท">✕</button>
        </div>
      </div>
      <div class="feen-chat-messages" id="feen-chat-messages">
        <div class="chat-msg bot">
          สวัสดีจ้า! พี่ฟีนแชทบอทออฟไลน์พร้อมตอบคำถามเกี่ยวกับบทเรียน ป.1–ป.6 ครบ 5 วิชา สูตร เกม ใบงาน และระบบเช็คชื่อในเว็บนี้จ้า 💜✨ (กดปุ่ม ✕ ข้างปุ่มแชทเพื่อซ่อนตอนเรียนได้นะ)
        </div>
      </div>
      <div class="feen-chat-chips" id="feen-chat-chips">
        <button type="button" class="chat-chip">มีวิชาอะไรบ้าง?</button>
        <button type="button" class="chat-chip">สูตรวงกลม</button>
        <button type="button" class="chat-chip">เนื้อหา ป.6</button>
        <button type="button" class="chat-chip">เล่นเกมตรงไหน?</button>
        <button type="button" class="chat-chip">ใบงานพิมพ์ได้</button>
        <button type="button" class="chat-chip">เช็คชื่อออฟไลน์</button>
      </div>
      <form class="feen-chat-form" id="feen-chat-form">
        <input type="text" id="feen-chat-input" placeholder="พิมพ์คำถามเกี่ยวกับเนื้อหาในเว็บ..." autocomplete="off">
        <button type="submit">ส่ง</button>
      </form>
    `;

    document.body.appendChild(wrap);
    document.body.appendChild(restoreBtn);
    document.body.appendChild(win);

    setChatHidden(isChatHidden());

    const fab = document.getElementById('feen-chat-fab');
    const msgBox = document.getElementById('feen-chat-messages');
    const form = document.getElementById('feen-chat-form');
    const input = document.getElementById('feen-chat-input');

    function pushMessage(html, role) {
      const div = document.createElement('div');
      div.className = `chat-msg ${role}`;
      div.innerHTML = html;
      msgBox.appendChild(div);
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    function handleAsk(text) {
      const clean = (text || '').trim();
      if (!clean) return;
      pushMessage(escapeHtml(clean), 'user');
      const reply = answerQuestion(clean);
      setTimeout(() => {
        if (window.KS_AUDIO) window.KS_AUDIO.playSparkle();
        pushMessage(reply, 'bot');
      }, 180);
    }

    fab.addEventListener('click', () => {
      win.classList.toggle('open');
      if (window.KS_AUDIO) window.KS_AUDIO.playPageTurn();
      if (win.classList.contains('open')) input.focus();
    });

    document.getElementById('feen-chat-hide-btn').addEventListener('click', () => {
      win.classList.remove('open');
      setChatHidden(true);
    });

    document.getElementById('feen-chat-hide-in').addEventListener('click', () => {
      win.classList.remove('open');
      setChatHidden(true);
    });

    restoreBtn.addEventListener('click', () => {
      setChatHidden(false);
      if (window.KS_AUDIO) window.KS_AUDIO.playSparkle();
    });

    document.getElementById('feen-chat-close').addEventListener('click', () => {
      win.classList.remove('open');
    });

    win.querySelectorAll('.chat-chip').forEach((chip) => {
      chip.addEventListener('click', () => handleAsk(chip.textContent));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleAsk(input.value);
      input.value = '';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountChatbot);
  } else {
    mountChatbot();
  }
})();
