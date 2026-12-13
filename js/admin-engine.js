/* =========================================================
   บ้านคิดส์เก่ง Tutor By Feen — Admin & Membership Backend Engine
   Default Admin PIN: 1234 • Add/Remove Admins • Slip Review (Approve 1 Yr / Revoke Fake)
   ========================================================= */

(function () {
  'use strict';

  const ADMINS_KEY = 'ks_admins_v1';
  const MEMBERS_KEY = 'ks_members_v1';
  const PAYMENTS_KEY = 'ks_payment_records_v1';
  const STUDENT_KEY = 'ks_student_profile_v1';
  const ADMIN_SESSION_KEY = 'ks_admin_session_v1';

  const DEFAULT_ADMINS = [
    { id: 'ADM-01', name: 'ครูฟีน (Owner)', pin: '1234', role: 'Super Admin', createdAt: '2026-01-01' }
  ];

  function loadAdmins() {
    try {
      const raw = localStorage.getItem(ADMINS_KEY);
      if (raw) return JSON.parse(raw);
      localStorage.setItem(ADMINS_KEY, JSON.stringify(DEFAULT_ADMINS));
      return [...DEFAULT_ADMINS];
    } catch (e) {
      return [...DEFAULT_ADMINS];
    }
  }

  function saveAdmins(list) {
    try { localStorage.setItem(ADMINS_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function addAdmin(name, pin) {
    const list = loadAdmins();
    list.push({
      id: 'ADM-' + String(list.length + 1).padStart(2, '0'),
      name: String(name || '').trim(),
      pin: String(pin || '').trim(),
      role: 'Admin',
      createdAt: new Date().toISOString().slice(0, 10)
    });
    saveAdmins(list);
    return list;
  }

  function removeAdmin(id) {
    const list = loadAdmins();
    if (id === 'ADM-01' || list.length <= 1) return false;
    saveAdmins(list.filter((a) => a.id !== id));
    return true;
  }

  function verifyAdminLogin(pin) {
    const found = loadAdmins().find((a) => a.pin === String(pin || '').trim());
    if (found) {
      try { sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(found)); } catch (e) {}
      return found;
    }
    return null;
  }

  function getCurrentAdmin() {
    try {
      const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function logoutAdmin() {
    try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) {}
  }

  /* =========================================================
     Members & 1-Year Subscription Validity
     ========================================================= */
  function loadMembers() {
    try {
      const raw = localStorage.getItem(MEMBERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveMembers(list) {
    try { localStorage.setItem(MEMBERS_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function oneYearFromNow() {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString();
  }

  function upsertMember(profile) {
    const list = loadMembers();
    const idx = list.findIndex((m) => m.id === profile.id);
    const record = {
      ...profile,
      status: profile.status || 'active', // 'active' | 'revoked'
      expiresAt: profile.expiresAt || oneYearFromNow(),
      enrolledAt: profile.enrolledAt || new Date().toISOString()
    };
    if (idx >= 0) list[idx] = { ...list[idx], ...record };
    else list.unshift(record);
    saveMembers(list);
    return record;
  }

  function findMemberForLogin(identifier) {
    const key = String(identifier || '').trim().toLowerCase();
    if (!key) return null;
    return loadMembers().find(
      (m) =>
        (m.id && m.id.toLowerCase() === key) ||
        (m.phone && m.phone.replace(/[-\s]/g, '') === key.replace(/[-\s]/g, ''))
    ) || null;
  }

  function isMemberActive(profile) {
    if (!profile) return false;
    // Always cross-check against backend member directory in case admin revoked fake slip
    const latest = loadMembers().find((m) => m.id === profile.id) || profile;
    if (latest.status === 'revoked') return false;
    if (latest.expiresAt && new Date(latest.expiresAt).getTime() < Date.now()) return false;
    return true;
  }

  function getActiveStudent() {
    try {
      const raw = localStorage.getItem(STUDENT_KEY);
      if (!raw) return null;
      const st = JSON.parse(raw);
      const latest = loadMembers().find((m) => m.id === st.id);
      if (latest) {
        if (latest.status === 'revoked') return { ...latest, _revoked: true };
        if (latest.expiresAt && new Date(latest.expiresAt).getTime() < Date.now()) return { ...latest, _expired: true };
        return latest;
      }
      return st;
    } catch (e) {
      return null;
    }
  }

  function setMemberStatus(studentId, status) {
    const members = loadMembers();
    const m = members.find((x) => x.id === studentId);
    if (m) {
      m.status = status;
      if (status === 'active') m.expiresAt = oneYearFromNow();
      saveMembers(members);
    }
    // Sync payments list status
    try {
      const pays = JSON.parse(localStorage.getItem(PAYMENTS_KEY) || '[]');
      pays.forEach((p) => {
        if (p.studentId === studentId) {
          p.status = status === 'active' ? 'approved' : 'revoked';
        }
      });
      localStorage.setItem(PAYMENTS_KEY, JSON.stringify(pays));
    } catch (e) {}
    // Sync current logged-in student if matching
    try {
      const raw = localStorage.getItem(STUDENT_KEY);
      if (raw) {
        const cur = JSON.parse(raw);
        if (cur.id === studentId && m) {
          localStorage.setItem(STUDENT_KEY, JSON.stringify(m));
        }
      }
    } catch (e) {}
  }

  window.KS_ADMIN = {
    loadAdmins,
    addAdmin,
    removeAdmin,
    verifyAdminLogin,
    getCurrentAdmin,
    logoutAdmin,
    loadMembers,
    upsertMember,
    findMemberForLogin,
    isMemberActive,
    getActiveStudent,
    setMemberStatus,
    oneYearFromNow
  };
})();
