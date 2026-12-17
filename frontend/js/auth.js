/**
 * SI-TAMU DPRD KOTA CIREBON - Sistem Autentikasi Khusus Admin
 * ---------------------------------------------------------------------------
 * Melindungi halaman admin.html & laporan.html agar hanya dapat diakses
 * oleh petugas/admin Sekretariat DPRD Kota Cirebon yang terautentikasi.
 * - Jika terhubung backend (API): login diverifikasi oleh REST API backend
 *   (Supabase Auth / kredensial server). Token sesi disimpan di sessionStorage
 *   dan dikirim sebagai header Authorization: Bearer <token> pada setiap
 *   permintaan data admin.
 * - Jika Fallback Mode: kredensial admin lokal terenkripsi SHA-256
 *   (tersimpan di sessionStorage agar otomatis terkunci saat tab ditutup).
 */

(function (global) {
  "use strict";

  const SESSION_KEY = "si_tamu_cirebon_admin_session_v1";
  const CUSTOM_CRED_KEY = "si_tamu_cirebon_admin_cred_v1";

  // Default kredensial demo (Fallback Mode):
  // Username: admin | Password: cirebon2026
  const DEFAULT_USERNAME = "admin";
  const DEFAULT_DISPLAY_NAME = "Admin Humas & Protokol";
  const DEFAULT_SALT = "cirebon_megamendung_2026:";

  // Pure-JS SHA-256 agar berjalan di file://, http://, maupun https://
  function sha256(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }

    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = "";

    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = (sha256.h = sha256.h || []);
    const k = (sha256.k = sha256.k || []);
    let primeCounter = k.length;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    ascii += "\x80";
    while ((ascii.length % 64) - 56) ascii += "\x00";
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      if (j >> 8) return "";
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash;
      hash = hash.slice(0, 8);

      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];

        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);

        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }

      for (let i = 0; i < 8; i++) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }

    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? 0 : "") + b.toString(16);
      }
    }
    return result;
  }

  function getStoredLocalCredential() {
    try {
      const raw = global.localStorage.getItem(CUSTOM_CRED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.username && parsed.passwordHash) {
          return parsed;
        }
      }
    } catch (err) {
      // ignore parse error
    }
    return {
      username: DEFAULT_USERNAME,
      displayName: DEFAULT_DISPLAY_NAME,
      passwordHash: sha256(DEFAULT_SALT + "cirebon2026")
    };
  }

  function getLocalSession() {
    try {
      const raw = global.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.authenticated && parsed.username) {
        return parsed;
      }
    } catch (err) {
      return null;
    }
    return null;
  }

  function setLocalSession(sessionObj) {
    try {
      global.sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
    } catch (err) {
      // sessionStorage tidak tersedia — abaikan.
    }
  }

  async function getCurrentSession() {
    const svc = global.SiTamuService;
    if (svc && !svc.isFallbackMode()) {
      const token = svc.getAdminToken();
      if (!token) return null;
      try {
        const payload = await svc.apiFetch("/auth/session");
        if (payload && payload.authenticated) {
          return {
            authenticated: true,
            username: payload.username || "Admin",
            displayName: payload.displayName || "Admin DPRD",
            mode: "api"
          };
        }
        return null;
      } catch (err) {
        // Token kedaluwarsa / tidak valid — bersihkan sesi lokal.
        svc.setAdminToken("");
        try {
          global.sessionStorage.removeItem(SESSION_KEY);
        } catch (e) {}
        return null;
      }
    }
    return getLocalSession();
  }

  async function login(usernameInput, passwordInput) {
    const username = String(usernameInput || "").trim();
    const password = String(passwordInput || "");
    const svc = global.SiTamuService;

    if (!username || !password) {
      throw new Error("Nama pengguna dan kata sandi wajib diisi.");
    }

    if (svc && !svc.isFallbackMode()) {
      const payload = await svc.apiFetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      if (!payload || !payload.token) {
        throw new Error("Respons login dari server tidak valid.");
      }

      svc.setAdminToken(payload.token);
      const sessionObj = {
        authenticated: true,
        username: (payload.user && payload.user.username) || username,
        displayName: (payload.user && payload.user.displayName) || username,
        loginAt: new Date().toISOString(),
        mode: "api"
      };
      setLocalSession(sessionObj);
      return sessionObj;
    }

    const cred = getStoredLocalCredential();
    const inputHash = sha256(DEFAULT_SALT + password);
    if (username.toLowerCase() !== cred.username.toLowerCase() || inputHash !== cred.passwordHash) {
      throw new Error("Nama pengguna atau kata sandi admin salah.");
    }

    const sessionObj = {
      authenticated: true,
      username: cred.username,
      displayName: cred.displayName,
      loginAt: new Date().toISOString(),
      mode: "local"
    };
    setLocalSession(sessionObj);
    return sessionObj;
  }

  async function logout() {
    const svc = global.SiTamuService;
    if (svc && !svc.isFallbackMode()) {
      try {
        await svc.apiFetch("/auth/logout", { method: "POST" });
      } catch (err) {
        // Sesi server mungkin sudah berakhir — lanjutkan pembersihan lokal.
      }
      svc.setAdminToken("");
    }
    try {
      global.sessionStorage.removeItem(SESSION_KEY);
    } catch (err) {}
  }

  async function changeLocalPassword(oldPassword, newPassword) {
    const svc = global.SiTamuService;
    newPassword = String(newPassword || "");

    if (!svc.isFallbackMode()) {
      const payload = await svc.apiFetch("/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword: String(oldPassword || ""), newPassword })
      });
      return payload && payload.ok;
    }

    if (newPassword.length < 6) {
      throw new Error("Kata sandi baru minimal 6 karakter.");
    }
    const cred = getStoredLocalCredential();
    if (sha256(DEFAULT_SALT + String(oldPassword || "")) !== cred.passwordHash) {
      throw new Error("Kata sandi lama tidak sesuai.");
    }
    const updated = {
      username: cred.username,
      displayName: cred.displayName,
      passwordHash: sha256(DEFAULT_SALT + newPassword)
    };
    global.localStorage.setItem(CUSTOM_CRED_KEY, JSON.stringify(updated));
    return true;
  }

  function hasDefaultPasswordInUse() {
    const cred = getStoredLocalCredential();
    return cred.passwordHash === sha256(DEFAULT_SALT + "cirebon2026");
  }

  /**
   * Mengunci konten admin hingga admin berhasil login.
   * Elemen protectedContent tetap disembunyikan sebelum sesi terverifikasi.
   */
  async function protectAdminPage(options) {
    const authGateEl = document.getElementById(options.authGateId || "authGate");
    const protectedEl = document.getElementById(options.protectedId || "protectedContent");
    const loginForm = document.getElementById("adminLoginForm");
    const loginAlert = document.getElementById("loginAlert");
    const usernameInput = document.getElementById("loginUsername");
    const passwordInput = document.getElementById("loginPassword");
    const togglePwdBtn = document.getElementById("togglePasswordBtn");
    const demoHintEl = document.getElementById("loginDemoHint");
    const adminUserBadge = document.getElementById("adminUserBadge");
    const logoutBtn = document.getElementById("logoutBtn");
    const svc = global.SiTamuService;

    function showProtected(session) {
      if (authGateEl) authGateEl.style.display = "none";
      if (protectedEl) protectedEl.style.display = "block";
      if (adminUserBadge) {
        adminUserBadge.textContent = session.displayName || session.username;
      }
      if (logoutBtn) {
        logoutBtn.style.display = "inline-flex";
      }
      if (typeof options.onAuthenticated === "function") {
        options.onAuthenticated(session);
      }
    }

    function showGate() {
      if (protectedEl) protectedEl.style.display = "none";
      if (authGateEl) authGateEl.style.display = "flex";
      if (adminUserBadge) adminUserBadge.style.display = "none";
      if (logoutBtn) logoutBtn.style.display = "none";
      if (demoHintEl) {
        const showDemo = svc && svc.isFallbackMode() && hasDefaultPasswordInUse();
        demoHintEl.style.display = showDemo ? "block" : "none";
      }
    }

    if (togglePwdBtn && passwordInput) {
      togglePwdBtn.addEventListener("click", () => {
        const isPwd = passwordInput.type === "password";
        passwordInput.type = isPwd ? "text" : "password";
        togglePwdBtn.textContent = isPwd ? "Sembunyikan" : "Lihat";
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        await logout();
        if (loginForm) loginForm.reset();
        if (loginAlert) {
          loginAlert.classList.remove("visible");
          loginAlert.textContent = "";
        }
        showGate();
      });
    }

    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (loginAlert) {
          loginAlert.classList.remove("visible");
          loginAlert.textContent = "";
        }
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Memverifikasi...";
        }

        try {
          const session = await login(
            usernameInput ? usernameInput.value : "",
            passwordInput ? passwordInput.value : ""
          );
          showProtected(session);
        } catch (err) {
          if (loginAlert) {
            loginAlert.textContent = err.message || "Gagal masuk ke panel admin.";
            loginAlert.classList.add("visible");
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Masuk ke Panel Admin";
          }
        }
      });
    }

    const activeSession = await getCurrentSession();
    if (activeSession) {
      showProtected(activeSession);
    } else {
      showGate();
    }
  }

  global.SiTamuAuth = {
    getCurrentSession,
    login,
    logout,
    changeLocalPassword,
    hasDefaultPasswordInUse,
    protectAdminPage
  };
})(window);
