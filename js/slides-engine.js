/* =========================================================
   บ้านคิดส์เก่ง Tutor By Feen — Interactive Teaching Slide Deck Engine
   Supports Realistic Classroom Slides & Fun Cartoon Slides for EVERY Unit
   ========================================================= */

(function () {
  'use strict';

  const SUBJ_PHOTOS = {
    math: 'assets/3d-math.jpg',
    science: 'assets/3d-science.jpg',
    social: 'assets/3d-social.jpg',
    english: 'assets/3d-english.jpg',
    thai: 'assets/3d-thai.jpg'
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sfx() {
    return window.KS_AUDIO || {
      playSchoolBell: () => {},
      playPageTurn: () => {},
      playCorrect: () => {},
      playWrong: () => {},
      playFanfare: () => {},
      playSparkle: () => {},
      speakLesson: () => {},
      stopSpeech: () => {}
    };
  }

  function openLessonSlides({ unit, grade, subjectObj, onPlayGame }) {
    let modal = document.getElementById('ks-slides-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ks-slides-modal';
      modal.className = 'slide-modal-backdrop no-print';
      document.body.appendChild(modal);
    }

    const subjId = subjectObj ? subjectObj.id : 'math';
    const subjName = subjectObj ? subjectObj.nameTh : 'คณิตศาสตร์';
    const subjIcon = subjectObj ? subjectObj.icon : '📘';
    const photoUrl = SUBJ_PHOTOS[subjId] || 'assets/classroom-hero.jpg';
    const illusSvg = (window.KS_SUBJECT_ILLUS && window.KS_SUBJECT_ILLUS[subjId]) || '';

    // Auto-select Cartoon mode for younger grades (ป.1-ป.3) or English/Thai fun topics, Realistic for ป.4-ป.6 Math/Science/Social (user can toggle anytime!)
    let mode = (grade.id <= 3 || subjId === 'english' || subjId === 'thai') ? 'cartoon' : 'realistic';
    let slideIdx = 0;

    // Pick a relevant mini-check quiz question for Slide 4
    const allSubjQuiz = (window.MATH_DATA?.grades || [])
      .flatMap((g) => g.quiz)
      .filter((q) => q.subject === subjId);
    const gradeSubjQuiz = (grade.quiz || []).find((q) => q.subject === subjId) || allSubjQuiz[0] || (grade.quiz && grade.quiz[0]);

    const slides = [
      {
        label: 'หน้าปกคาบเรียน',
        voice: `ยินดีต้อนรับเข้าสู่ห้องเรียน ${grade.shortName} วิชา${subjName} คาบที่ ${unit.unit} เรื่อง ${unit.title} ค่ะ วันนี้เรามาเรียนรู้ไปพร้อมๆ กับพี่ฟีนเลยนะคะ`,
        render: (m) =>
          m === 'realistic'
            ? `
              <div class="slide-grid-2">
                <div>
                  <span class="badge badge-primary" style="margin-bottom:10px;">🏫 สไลด์ห้องเรียนเสมือนจริง • ${escapeHtml(grade.shortName)}</span>
                  <h2 style="font-size:1.75rem; margin-bottom:10px;">คาบที่ ${unit.unit}: ${escapeHtml(unit.title)}</h2>
                  <p style="font-size:1rem;">วิชา${escapeHtml(subjName)} • สาระ${escapeHtml(unit.strand)} • เวลาเรียน ${unit.hours} ชั่วโมง</p>
                  <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:16px;">
                    <span class="badge badge-accent">👨‍🏫 ครูผู้สอน: พี่ฟีน (By Feen)</span>
                    <span class="badge badge-success">✨ มีเสียงสอน + คำถามชวนคิด</span>
                  </div>
                </div>
                <div class="slide-photo-frame">
                  <img src="${photoUrl}" alt="${escapeHtml(subjName)}">
                  <span class="classroom-banner-tag">${subjIcon} ${escapeHtml(subjName)} ${escapeHtml(grade.shortName)}</span>
                </div>
              </div>`
            : `
              <div class="slide-grid-2">
                <div>
                  <span class="badge badge-accent" style="margin-bottom:10px;">🎨 สไลด์การ์ตูนสนุก • ${escapeHtml(grade.shortName)}</span>
                  <h2 style="font-size:1.8rem; color:#6d28d9; margin-bottom:10px;">${subjIcon} คาบที่ ${unit.unit}: ${escapeHtml(unit.title)}</h2>
                  <div class="slide-speech">
                    “สวัสดีจ้าเด็กๆ! วันนี้พี่ฟีนจะพาไปสนุกกับวิชา<strong>${escapeHtml(subjName)}</strong> เรื่อง <strong>${escapeHtml(unit.title)}</strong> พร้อมแล้วกดสไลด์ถัดไปเลย! ✨”
                  </div>
                </div>
                <div class="slide-cartoon-stage">
                  <img src="assets/feen-mascot.jpg" alt="พี่ฟีน">
                  <div style="margin-top:8px; font-family:var(--font-heading); font-weight:700; color:#be185d;">พี่ฟีนพร้อมติวสนุกแล้ว! 🌟</div>
                </div>
              </div>`
      },
      {
        label: 'จุดประสงค์การเรียนรู้',
        voice: `สไลด์ที่ 2 สิ่งที่น้องๆ จะได้เรียนรู้ในคาบนี้ ได้แก่ ${unit.objectives.join(' และ ')} ค่ะ`,
        render: (m) => `
          <div class="slide-grid-2">
            <div>
              <span class="badge badge-primary" style="margin-bottom:8px;">🎯 สไลด์ที่ 2 • เป้าหมายของคาบนี้</span>
              <h2 style="font-size:1.55rem;">เรียนจบคาบนี้ น้องๆ จะทำอะไรได้บ้าง?</h2>
              <div class="slide-obj-list">
                ${unit.objectives
                  .map(
                    (o, i) => `
                    <div class="slide-obj-card">
                      <span class="unit-num">${i + 1}</span>
                      <span>${escapeHtml(o)}</span>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>
            <div style="text-align:center;">
              ${
                m === 'realistic'
                  ? `<div class="slide-photo-frame"><img src="assets/classroom-hero.jpg" alt="ห้องเรียนเสมือนจริง"><span class="classroom-banner-tag">🏫 บรรยากาศห้องเรียนจริง</span></div>`
                  : `<div class="slide-cartoon-stage"><div style="width:120px; height:120px; margin:0 auto;">${illusSvg}</div><div class="slide-speech">จำ 3 ข้อนี้ไว้ให้แม่นนะ เดี๋ยวมีเกมเก็บดาวท้ายคาบด้วย! ⭐</div></div>`
              }
            </div>
          </div>`
      },
      {
        label: 'กระดานตัวอย่างจากพี่ฟีน',
        voice: `สไลด์ที่ 3 มาดูตัวอย่างบนกระดานกันเลยนะคะ ${unit.example} ลองสังเกตวิธีคิดทีละขั้นแล้วจะเข้าใจง่ายมากเลยค่ะ`,
        render: (m) => `
          <div>
            <span class="badge badge-accent" style="margin-bottom:10px;">📝 สไลด์ที่ 3 • กระดานสอนและตัวอย่างเข้าใจง่าย</span>
            <h2 style="font-size:1.55rem; margin-bottom:14px;">${escapeHtml(unit.title)}</h2>
            <div class="slide-grid-2">
              <div class="slide-example-board">
                <div style="font-size:0.86rem; color:#fde047; margin-bottom:8px;">🖍️ กระดานห้องเรียน By Feen</div>
                <div style="line-height:1.8;">${escapeHtml(unit.example)}</div>
              </div>
              <div class="slide-cartoon-stage">
                <img src="${m === 'realistic' ? 'assets/feen-avatar.jpg' : 'assets/feen-mascot.jpg'}" alt="พี่ฟีน" style="width:110px; height:110px; border-radius:50%;">
                <div class="slide-speech">
                  💡 <strong>เคล็ดลับจากพี่ฟีน:</strong> ลองอ่านตัวอย่างบนกระดานซ้ำ 1 รอบ แล้วกดปุ่ม 🔊 ด้านบนให้พี่ฟีนอธิบายให้ฟังได้เลยนะ!
                </div>
              </div>
            </div>
          </div>`
      },
      {
        label: 'คำถามชวนคิดกลางคาบ',
        voice: `สไลด์ที่ 4 มาลองตอบคำถามชวนคิดกลางคาบกันดูค่ะ ${gradeSubjQuiz ? gradeSubjQuiz.q : 'พร้อมลุยกันหรือยังคะ'}`,
        render: () => {
          if (!gradeSubjQuiz) {
            return `<div style="text-align:center;"><h2>🌟 ยอดเยี่ยมมาก! พร้อมไปหน้าสรุปคาบเรียนแล้ว</h2></div>`;
          }
          const labels = ['ก', 'ข', 'ค', 'ง'];
          return `
            <div>
              <span class="badge badge-success" style="margin-bottom:8px;">⚡ สไลด์ที่ 4 • กิจกรรมชวนคิดในห้องเรียน</span>
              <h2 style="font-size:1.4rem; margin-bottom:14px;">${escapeHtml(gradeSubjQuiz.q)}</h2>
              <div class="quiz-options" id="slide-mini-opts">
                ${gradeSubjQuiz.options
                  .map(
                    (opt, i) => `
                    <button type="button" class="quiz-option slide-q-opt" data-idx="${i}">
                      <strong>${labels[i]}.</strong> <span>${escapeHtml(opt)}</span>
                    </button>`
                  )
                  .join('')}
              </div>
              <div id="slide-q-feedback"></div>
            </div>`;
        }
      },
      {
        label: 'สรุปและลุยเกมประจำคาบ',
        voice: `เก่งมากเลยค่ะ จบสไลด์คาบที่ ${unit.unit} เรื่อง ${unit.title} แล้ว กดปุ่มเล่นเกมประจำคาบนี้เพื่อสะสมดาวกันต่อได้เลยนะคะ`,
        render: () => `
          <div style="text-align:center; max-width:640px; margin:0 auto;">
            <img src="assets/feen-mascot.jpg" alt="พี่ฟีน" style="width:130px; height:165px; object-fit:cover; border-radius:20px; border:3px solid var(--primary); margin-bottom:12px;">
            <h2 style="font-size:1.65rem;">🎉 เรียนจบสไลด์คาบที่ ${unit.unit} แล้ว!</h2>
            <p style="font-size:1rem;">น้องๆ เข้าใจเรื่อง <strong>${escapeHtml(unit.title)}</strong> แล้ว มาฝึกต่อยอดด้วยเกมสนุกๆ หรือทำใบงานกันเลย!</p>
            <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin-top:16px;">
              <button type="button" class="btn btn-cartoon-game" id="slide-launch-game">🎮 เล่นเกมประจำคาบนี้เลย!</button>
              <a href="worksheets.html" class="btn btn-primary">📄 ไปทำใบงานพิมพ์ได้</a>
            </div>
          </div>`
      }
    ];

    function renderDeck() {
      const current = slides[slideIdx];
      modal.innerHTML = `
        <div class="slide-deck-shell" id="slide-deck-shell">
          <div class="slide-toolbar">
            <div class="slide-toolbar-group">
              <strong style="font-family:var(--font-heading); font-size:0.9rem;">📽️ ${escapeHtml(grade.shortName)} • คาบที่ ${unit.unit} (${slideIdx + 1}/${slides.length})</strong>
            </div>
            <div class="slide-toolbar-group">
              <button type="button" class="slide-tool-btn ${mode === 'realistic' ? 'active' : ''}" id="slide-mode-real">🏫 เสมือนจริง</button>
              <button type="button" class="slide-tool-btn ${mode === 'cartoon' ? 'active' : ''}" id="slide-mode-toon">🎨 การ์ตูนสนุก</button>
              <button type="button" class="slide-tool-btn" id="slide-speak-btn">🔊 ครูฟีนอ่านสไลด์นี้</button>
              <button type="button" class="slide-tool-btn" id="slide-fs-btn">⛶ เต็มจอ</button>
              <button type="button" class="slide-tool-btn" id="slide-close-btn">✕ ปิด</button>
            </div>
          </div>

          <div class="slide-viewport ${mode === 'realistic' ? 'mode-realistic' : 'mode-cartoon'}">
            ${current.render(mode)}
          </div>

          <div class="slide-footer-bar">
            <button type="button" class="btn btn-secondary btn-sm" id="slide-prev-btn" ${slideIdx === 0 ? 'disabled' : ''}>⬅️ สไลด์ก่อนหน้า</button>
            <div class="slide-dots">
              ${slides
                .map(
                  (s, i) =>
                    `<button type="button" class="slide-dot ${i === slideIdx ? 'active' : ''}" data-dot="${i}" title="${escapeHtml(s.label)}"></button>`
                )
                .join('')}
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="slide-next-btn">
              ${slideIdx === slides.length - 1 ? '🎉 จบคาบเรียน' : 'สไลด์ถัดไป ➡️'}
            </button>
          </div>
        </div>
      `;

      const closeModal = () => {
        sfx().stopSpeech();
        modal.classList.remove('open');
        document.removeEventListener('keydown', onKey);
      };

      modal.querySelector('#slide-close-btn').addEventListener('click', closeModal);
      modal.querySelector('#slide-mode-real').addEventListener('click', () => { mode = 'realistic'; sfx().playPageTurn(); renderDeck(); });
      modal.querySelector('#slide-mode-toon').addEventListener('click', () => { mode = 'cartoon'; sfx().playSparkle(); renderDeck(); });
      modal.querySelector('#slide-speak-btn').addEventListener('click', () => {
        sfx().speakLesson(current.voice, 'th-TH');
      });
      modal.querySelector('#slide-fs-btn').addEventListener('click', () => {
        const el = document.getElementById('slide-deck-shell');
        if (!document.fullscreenElement && el?.requestFullscreen) el.requestFullscreen();
        else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
      });

      modal.querySelector('#slide-prev-btn').addEventListener('click', () => {
        if (slideIdx > 0) { slideIdx--; sfx().stopSpeech(); sfx().playPageTurn(); renderDeck(); }
      });
      modal.querySelector('#slide-next-btn').addEventListener('click', () => {
        if (slideIdx < slides.length - 1) {
          slideIdx++;
          sfx().stopSpeech();
          sfx().playPageTurn();
          if (slideIdx === slides.length - 1) sfx().playFanfare();
          renderDeck();
        } else {
          closeModal();
        }
      });

      modal.querySelectorAll('[data-dot]').forEach((d) => {
        d.addEventListener('click', () => {
          slideIdx = Number(d.dataset.dot);
          sfx().stopSpeech();
          sfx().playPageTurn();
          renderDeck();
        });
      });

      // Slide 4 mini-quiz interactive wiring
      modal.querySelectorAll('.slide-q-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const chosen = Number(btn.dataset.idx);
          const ok = chosen === gradeSubjQuiz.answer;
          if (ok) sfx().playCorrect(); else sfx().playWrong();
          if (window.KS_STATS) {
            window.KS_STATS.recordAttempt({
              grade: grade.id,
              subject: subjId,
              topic: `สไลด์คาบที่ ${unit.unit}: ${unit.title}`,
              score: ok ? 1 : 0,
              total: 1
            });
          }
          modal.querySelectorAll('.slide-q-opt').forEach((b, i) => {
            b.disabled = true;
            if (i === gradeSubjQuiz.answer) b.classList.add('correct');
            else if (i === chosen && !ok) b.classList.add('wrong');
          });
          const fb = modal.querySelector('#slide-q-feedback');
          if (fb) {
            fb.innerHTML = `<div class="quiz-feedback ${ok ? 'correct' : 'wrong'}"><strong>${ok ? '🎉 เก่งมาก! ตอบถูกจ้า' : '💡 เฉลย:'}</strong> ${escapeHtml(gradeSubjQuiz.explain)}</div>`;
          }
        });
      });

      // Slide 5 launch game button
      modal.querySelector('#slide-launch-game')?.addEventListener('click', () => {
        closeModal();
        if (typeof onPlayGame === 'function') onPlayGame();
      });
    }

    function onKey(e) {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'ArrowRight' && slideIdx < slides.length - 1) { slideIdx++; sfx().playPageTurn(); renderDeck(); }
      else if (e.key === 'ArrowLeft' && slideIdx > 0) { slideIdx--; sfx().playPageTurn(); renderDeck(); }
      else if (e.key === 'Escape') { sfx().stopSpeech(); modal.classList.remove('open'); document.removeEventListener('keydown', onKey); }
    }

    document.addEventListener('keydown', onKey);
    modal.classList.add('open');
    sfx().playSchoolBell();
    renderDeck();
  }

  window.KS_SLIDES = {
    openLessonSlides
  };
})();
