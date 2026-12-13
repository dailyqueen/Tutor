/* =========================================================
   บ้านคิดส์เก่ง Tutor By Feen — Offline Classroom Audio & SFX Engine
   Web Audio API Sound Effects + Realistic Classroom Voice (SpeechSynthesis)
   ========================================================= */

(function () {
  'use strict';

  const SOUND_KEY = 'ks_sound_enabled_v1';
  let audioCtx = null;

  function isEnabled() {
    try {
      const val = localStorage.getItem(SOUND_KEY);
      return val === null ? true : val === 'true';
    } catch (e) {
      return true;
    }
  }

  function setEnabled(flag) {
    try {
      localStorage.setItem(SOUND_KEY, flag ? 'true' : 'false');
    } catch (e) {}
    if (!flag) stopSpeech();
  }

  function getCtx() {
    if (!isEnabled()) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function tone(freq, startOffset, duration, type = 'sine', volume = 0.14) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /* 1. School Bell Chime (เสียงกริ่งเข้าห้องเรียน) */
  function playSchoolBell() {
    // Classic Westminster-inspired 4-note school chime
    tone(659.25, 0.0, 0.35, 'triangle', 0.18);   // E5
    tone(523.25, 0.25, 0.35, 'triangle', 0.18);  // C5
    tone(587.33, 0.5, 0.35, 'triangle', 0.18);   // D5
    tone(392.00, 0.75, 0.6, 'triangle', 0.2);    // G4
  }

  /* 2. Correct Answer (เสียงตอบถูกสดใส) */
  function playCorrect() {
    tone(523.25, 0.0, 0.14, 'sine', 0.16);   // C5
    tone(659.25, 0.09, 0.14, 'sine', 0.16);  // E5
    tone(783.99, 0.18, 0.28, 'triangle', 0.18); // G5
    tone(1046.5, 0.28, 0.32, 'sine', 0.14);  // C6
  }

  /* 3. Wrong Answer (เสียงตอบผิดแบบนุ่มนวลไม่ตกใจ) */
  function playWrong() {
    tone(310, 0.0, 0.16, 'sawtooth', 0.08);
    tone(235, 0.14, 0.26, 'sawtooth', 0.08);
  }

  /* 4. Countdown Timer Tick (เสียงจับเวลา) */
  function playTick(urgent = false) {
    if (urgent) {
      tone(980, 0.0, 0.06, 'square', 0.07);
      tone(1240, 0.09, 0.06, 'square', 0.06);
    } else {
      tone(760, 0.0, 0.045, 'triangle', 0.06);
    }
  }

  /* 5. Time Up Bell (เสียงหมดเวลา) */
  function playTimeUp() {
    tone(880, 0.0, 0.16, 'triangle', 0.18);
    tone(659.25, 0.16, 0.16, 'triangle', 0.18);
    tone(523.25, 0.32, 0.45, 'triangle', 0.18);
  }

  /* 6. Victory Fanfare (เสียงฉลองทำภารกิจสำเร็จ) */
  function playFanfare() {
    tone(523.25, 0.0, 0.15, 'triangle', 0.16);
    tone(659.25, 0.12, 0.15, 'triangle', 0.16);
    tone(783.99, 0.24, 0.15, 'triangle', 0.16);
    tone(1046.5, 0.36, 0.45, 'triangle', 0.2);
  }

  /* 7. Lesson Step / Page Flip / Card Flip (เอฟเฟคระหว่างสอน) */
  function playPageTurn() {
    tone(440, 0.0, 0.06, 'sine', 0.08);
    tone(587.33, 0.05, 0.08, 'sine', 0.08);
  }

  function playSparkle() {
    tone(880, 0.0, 0.1, 'sine', 0.1);
    tone(1174.66, 0.08, 0.12, 'sine', 0.1);
    tone(1567.98, 0.16, 0.18, 'sine', 0.09);
  }

  /* 8. Classroom Teacher Voice Narration (Web Speech API) */
  function stopSpeech() {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  }

  function speakLesson(text, langCode = 'th-TH', onEnd) {
    if (!isEnabled()) return;
    stopSpeech();
    if (!('speechSynthesis' in window)) {
      if (typeof onEnd === 'function') onEnd();
      return;
    }
    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = langCode;
      utter.rate = 0.96;
      utter.pitch = 1.08;
      const voices = window.speechSynthesis.getVoices() || [];
      const preferred = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase()));
      if (preferred) utter.voice = preferred;
      utter.onend = () => {
        playSparkle();
        if (typeof onEnd === 'function') onEnd();
      };
      utter.onerror = () => {
        if (typeof onEnd === 'function') onEnd();
      };
      window.speechSynthesis.speak(utter);
    } catch (e) {
      if (typeof onEnd === 'function') onEnd();
    }
  }

  function teachUnit(unit, gradeShortName, subjName) {
    if (!isEnabled()) {
      setEnabled(true);
    }
    playSchoolBell();
    const script =
      `สวัสดีจ้าเด็กๆ ยินดีต้อนรับเข้าสู่ห้องเรียน ${gradeShortName} วิชา${subjName} ` +
      `คาบที่ ${unit.unit} เรื่อง ${unit.title} นะคะ ` +
      `จุดประสงค์ของคาบนี้คือ ${unit.objectives.join(' และ ')} ` +
      `มาดูตัวอย่างจากพี่ฟีนกันเลยค่ะ ${unit.example} ` +
      `ถ้าเข้าใจแล้ว ลองกดปุ่มเล่นเกมประจำคาบนี้เพื่อเก็บดาวกันเลยนะคะ!`;

    setTimeout(() => {
      speakLesson(script, 'th-TH');
    }, 950);
  }

  window.KS_AUDIO = {
    isEnabled,
    setEnabled,
    playSchoolBell,
    playCorrect,
    playWrong,
    playTick,
    playTimeUp,
    playFanfare,
    playPageTurn,
    playSparkle,
    speakLesson,
    stopSpeech,
    teachUnit
  };
})();
