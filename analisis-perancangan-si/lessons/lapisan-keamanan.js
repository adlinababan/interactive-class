/* Pelajaran: Lapisan Keamanan (Modul 12 · Sesi 23–24 · Bab 13 · LO 4)
 * Mengikuti slide "Security Levels (1–11 of 11)": keamanan fisik, jaringan (firewall, IDS/NIDS, enkripsi private key vs
 * public key, port & port scan, DoS, Wi-Fi WPA3, VPN), aplikasi (DevSecOps, mematikan layanan yang tidak perlu, secure
 * coding, hardening, validasi input, patch, log), data & file, serta pengguna (identitas, kata sandi, token, pelatihan).
 * Kasus: MartKita. Jumlah kunci (n(n − 1)/2 vs 2n) dan jumlah kombinasi kata sandi dihitung di file ini;
 * kecepatan tebak 10 miliar/detik adalah asumsi ilustrasi.
 */
(function () {
  const S = NetStory({ nodes: [], edges: [], zones: [], flows: [] });
  const steps = [];
  const symKeys = (n) => (n * (n - 1)) / 2, pubKeys = (n) => 2 * n;
  const GUESS = 1e10, YEAR = 365.25 * 24 * 3600;
  const weak = Math.pow(26, 8), strong = Math.pow(94, 12);
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const sci = (x) => { const e = Math.floor(Math.log10(x)); return (x / Math.pow(10, e)).toFixed(1).replace(".", ",") + " × 10" + String(e).split("").map((d) => SUP[+d]).join(""); };
  const weakSec = Math.round(weak / GUESS), strongYears = strong / GUESS / YEAR;
  const fmtN = (n) => Math.round(n).toLocaleString("id-ID");
  const M = (layers, open) => ({ layers, open });

  S.s.zones = [
    { id: "phy", label: "FISIK · RUANG SERVER", u0: 1.6, v0: -3.6, u1: 8.4, v1: 1.0, theme: "violet" },
    { id: "net", label: "JARINGAN KANTOR", u0: -3.2, v0: -3.6, u1: 1.2, v1: 4.4, theme: "blue" }
  ];
  S.s.nodes = [
    { id: "srv", kind: "server", label: "Server aplikasi", u: 3.6, v: -1.4 },
    { id: "db", kind: "db", label: "Data member", u: 6.6, v: -1.4 },
    { id: "sw", kind: "switch", label: "Switch", u: -1.0, v: 0.4 },
    { id: "pc", kind: "pc", label: "PC staf", u: -1.8, v: 3.0 },
    { id: "net", kind: "cloud", label: "Internet", u: -6.8, v: 0.4 }
  ];
  S.s.edges = [{ a: "srv", b: "db" }, { a: "sw", b: "srv" }, { a: "pc", b: "sw" }, { a: "net", b: "sw", kind: "wan" }];

  // 1 — MASALAH
  S.snap({ note: "Satu kunci saja tidak cukup: keamanan disusun berlapis dari ruangan sampai pengguna", tone: "keep", metrics: M(0, 5), dur: 2500 });
  steps.push(S.take());

  // 2 — fisik
  S.s.nodes.push({ id: "door", kind: "box", theme: "slate", label: "Pintu elektromagnetik", sub: "engsel di dalam", u: 2.6, v: 0.2, sparkle: true },
    { id: "rack", kind: "box", theme: "slate", label: "Rak server terkunci", sub: "cegah keylogger", u: 5.0, v: 0.2, sparkle: true },
    { id: "guest", kind: "laptop", theme: "rose", label: "Tamu tanpa izin", u: 0.6, v: 5.4 });
  S.s.edges.push({ a: "guest", b: "door", kind: "logic" });
  S.set("guest", { state: "err", sub: "ditolak di pintu", subTone: "err" });
  S.snap({ note: "Lapisan fisik: ruang server, rak, lemari jaringan, media penyimpanan, perangkat IoT", tone: "done", flows: [{ path: ["guest", "door"], kind: "err", dur: 1.1 }], metrics: M(1, 4), dur: 2600 });
  steps.push(S.take());

  // 3 — firewall, IDS
  S.drop("guest");
  S.s.nodes.push({ id: "fw", kind: "proxy", label: "Firewall", u: -4.0, v: 0.4, sparkle: true }, { id: "ids", kind: "app", theme: "teal", label: "NIDS", sub: "pantau lalu lintas", u: -3.6, v: -2.8, sparkle: true }, { id: "atk", kind: "laptop", theme: "rose", label: "Penyerang", u: -8.2, v: 3.6 });
  S.s.edges = S.s.edges.filter((e) => !(e.a === "net" && e.b === "sw"));
  S.s.edges.push({ a: "net", b: "fw", kind: "wan" }, { a: "fw", b: "sw" }, { a: "ids", b: "sw", kind: "logic" }, { a: "atk", b: "net", kind: "wan" });
  S.snap({ note: "Firewall menolak koneksi tanpa izin dan meloloskan yang sah", flows: [{ path: ["atk", "net", "fw"], kind: "err", dur: 1.4 }, { path: ["net", "fw", "sw", "srv"], kind: "req", dur: 1.6, delay: 0.6 }], metrics: M(2, 4), dur: 2400 });
  S.set("ids", { state: "hl", sub: "pola mencurigakan!", subTone: "warn" });
  S.snap({ note: "IDS/NIDS memantau lalu lintas jaringan dan memberi peringatan saat ada yang mencurigakan", tone: "keep", flows: [{ path: ["sw", "ids"], kind: "data", dur: 1 }], metrics: M(2, 4), dur: 2300 });
  steps.push(S.take());

  // 4 — port dan port scan
  S.set("ids", { state: null, sub: "pantau lalu lintas", subTone: null });
  S.set("srv", { sub: "port 22 · 80 · 443 · 3306", subTone: "warn" });
  S.snap({ note: "Port scan: penyerang mengetuk port satu per satu untuk mencari layanan yang \"mendengarkan\"", tone: "alert", flows: [{ path: ["atk", "net", "fw", "sw", "srv"], kind: "req", dur: 1.8, count: 3 }], metrics: M(2, 4), dur: 2600 });
  S.set("srv", { sub: "hanya 443 (HTTPS)", subTone: "ok", state: "ok" });
  S.snap({ note: "Tutup port dan layanan yang tidak dipakai: 3306 (database) tidak perlu terbuka ke internet", tone: "done", metrics: M(2, 3), dur: 2400 });
  steps.push(S.take());

  // 5 — enkripsi, Wi-Fi, VPN
  S.s.nodes.push({ id: "ap", kind: "ap", label: "Wi-Fi WPA3", u: -2.2, v: -1.6 }, { id: "home", kind: "laptop", label: "Staf di rumah", sub: "lewat VPN", subTone: "ok", u: -8.4, v: -2.6 });
  S.s.edges.push({ a: "ap", b: "sw" }, { a: "home", b: "net", kind: "wan" });
  S.set("srv", { state: null });
  S.snap({
    note: "Enkripsi: satu kunci bersama (private key) atau pasangan kunci publik–privat (public key)", flows: [{ path: ["home", "net", "fw", "sw", "srv"], kind: "data", dur: 2 }], metrics: M(3, 3), dur: 2800,
    card: { type: "table", at: "right", title: "Berapa kunci yang dibutuhkan?", cols: ["Pengguna", "Private key (tiap pasangan)", "Public key (tiap orang 2)"], rows: [10, 100].map((n) => [String(n), fmtN(symKeys(n)), fmtN(pubKeys(n))]), hl: { row: 1 },
      foot: "Private key: satu kunci untuk enkripsi dan dekripsi. Public key: kunci publik untuk mengunci, kunci privat untuk membuka." }
  });
  S.snap({ note: "Wi-Fi lebih rawan disadap daripada kabel: wajib terenkripsi (WPA3). Staf dari rumah lewat terowongan VPN", tone: "done", flows: [{ path: ["ap", "sw"], kind: "data", dur: 1 }, { path: ["home", "net", "fw"], kind: "data", dur: 1.4, delay: 0.3 }], metrics: M(3, 3), dur: 2600 });
  steps.push(S.take());

  // 6 — aplikasi
  S.drop("home");
  S.set("srv", { sub: "qty = -5 ditolak", subTone: "ok", state: "ok" });
  S.s.nodes.push({ id: "log", kind: "stack", n: 3, label: "Log", sub: "login, error, intrusi", u: 4.2, v: 2.8, sparkle: true });
  S.s.edges.push({ a: "srv", b: "log", kind: "logic" });
  S.snap({
    note: "Lapisan aplikasi: keamanan sejak awal SDLC (DevSecOps), hardening, validasi input, patch, log", tone: "done", flows: [{ path: ["srv", "log"], kind: "data", dur: 1, count: 2 }], metrics: M(4, 2), dur: 2800,
    card: { type: "table", at: "right", title: "Praktik keamanan aplikasi", cols: ["Praktik", "Mencegah"], rows: [
      ["DevSecOps: keamanan di setiap tahap SDLC", "Celah baru ditemukan setelah rilis"],
      ["Matikan layanan yang tidak perlu, hardening", "Pintu masuk tambahan bagi penyerang"],
      ["Secure coding & validasi input (qty = -5 ditolak)", "Data buruk menyebar ke seluruh sistem"],
      ["Batasi hak pengguna non-admin", "Perubahan konfigurasi tanpa izin"],
      ["Patch rutin", "Celah yang sudah diumumkan"],
      ["Log: intrusi, error, login, akses file", "Insiden tidak bisa ditelusuri"]] }
  });
  steps.push(S.take());

  // 7 — data & file
  S.set("db", { sub: "terenkripsi · akses per grup", subTone: "ok", state: "ok" });
  S.s.nodes.push({ id: "grp", kind: "box", theme: "violet", label: "Grup \"Keuangan\"", sub: "boleh baca laporan", u: 7.8, v: 2.6, sparkle: true });
  S.s.edges.push({ a: "grp", b: "db", kind: "logic" });
  S.snap({ note: "Data & file: enkripsi, kontrol akses ketat, autentikasi & otorisasi, izin berbasis grup", tone: "done", flows: [{ path: ["pc", "sw", "srv", "db"], kind: "req", dur: 1.8 }], metrics: M(5, 1), dur: 2600 });
  steps.push(S.take());

  // 8 — pengguna
  S.set("pc", { sub: "kata sandi + token", subTone: "ok", state: "ok" });
  S.snap({
    note: "Lapisan pengguna: identitas, kata sandi kuat, token (faktor kedua), dan pelatihan", tone: "done", metrics: M(6, 0), dur: 2800,
    card: { type: "table", at: "right", title: "Kenapa panjang kata sandi penting?", cols: ["Kata sandi", "Kombinasi", "Waktu tebak*"], rows: [
      ["8 huruf kecil", sci(weak), "± " + weakSec + " detik"],
      ["12 karakter campuran (94 simbol)", sci(strong), "± " + (strongYears / 1e6).toFixed(1).replace(".", ",") + " juta tahun"]], hl: { row: 1 },
      foot: "*Bila penyerang bisa mencoba 10 miliar tebakan per detik (asumsi ilustrasi)." }
  });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 9 — RANGKUMAN
  S.snap({
    note: null, metrics: M(6, 0), dur: 900,
    card: { type: "table", at: "center", title: "Lapisan keamanan sistem", cols: ["Lapisan", "Contoh kontrol"], rows: [
      ["Fisik", "Pintu elektromagnetik, rak terkunci, kontrol akses ruang jaringan"],
      ["Jaringan", "Firewall, IDS/NIDS, tutup port, enkripsi, WPA3, VPN"],
      ["Aplikasi & software", "DevSecOps, hardening, validasi input, patch, log"],
      ["Data & file", "Enkripsi, kontrol akses, autentikasi/otorisasi, izin grup"],
      ["Pengguna", "Manajemen identitas, kata sandi, token, pelatihan"]],
      foot: "Penyerang harus menembus **semua** lapisan; pertahanan cukup menahannya di **salah satu**." }
  });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "lapisan-keamanan",
    renderer: "net",
    title: "Lapisan Keamanan Sistem",
    subtitle: "Dari pintu ruang server sampai kata sandi staf: lima lapisan pengaman, masing-masing menahan jenis serangan yang berbeda.",
    minutes: 14,
    level: "Menengah",
    lo: "LO 4",
    learn: [
      { text: "Keamanan fisik", at: 1 },
      { text: "Firewall, IDS/NIDS, port scan", at: 2 },
      { text: "Enkripsi private vs public key, WPA3, VPN", at: 4 },
      { text: "Keamanan aplikasi: DevSecOps, hardening, validasi input, log", at: 5 },
      { text: "Keamanan data dan pengguna", at: 6 }
    ],
    metrics: [
      { key: "layers", label: "Lapisan terpasang", icon: "▤" },
      { key: "open", label: "Celah tersisa", icon: "!", total: true }
    ],
    legend: [
      { color: "#6366f1", round: true, label: "Permintaan sah" },
      { color: "#10b981", round: true, label: "Data / log" },
      { color: "#e11d48", round: true, label: "Ditolak" }
    ],
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Satu kunci?", title: "Satu kunci tidak cukup",
        text: [
          "Sistem MartKita punya ruang server, jaringan kantor, aplikasi, data, dan pengguna. Setiap bagian bisa menjadi pintu masuk penyerang.",
          "Slide membagi keamanan menjadi beberapa **level**: fisik, jaringan, aplikasi dan software, data dan file, serta pengguna."
        ],
        changed: [["+", "5 celah belum ditutup"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Fisik", title: "Keamanan fisik",
        text: [
          "Ruang server, data center, dan titik jaringan harus dijaga secara fisik: **pintu dengan engsel di dalam dan kunci elektromagnetik**, rak server yang terkunci (mencegah pemasangan *keylogger*), serta kontrol akses ke lemari jaringan.",
          "Media penyimpanan dan perangkat **IoT** juga perlu dilindungi dari perusakan dan pencurian."
        ],
        changed: [["+", "Pintu & rak terkunci"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Firewall", title: "Firewall dan IDS",
        text: [
          "**Firewall** mengatur akses ke jaringan: memblokir koneksi tanpa izin dan meloloskan komunikasi yang sah.",
          "**IDS** (*intrusion detection system*) memantau lalu lintas dan memberi tahu saat ada aktivitas mencurigakan. Versi yang mengawasi seluruh jaringan disebut **NIDS**."
        ],
        changed: [["+", "Firewall"], ["+", "NIDS"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Port", title: "Port dan port scan",
        text: [
          "**Port** adalah pintu masuk lalu lintas jaringan, masing-masing bernomor. **Layanan** (*service*) adalah aplikasi yang \"mendengarkan\" di port tertentu.",
          "**Port scan** mencoba koneksi ke banyak port untuk menemukan layanan yang aktif. Port yang tidak perlu, seperti 3306 untuk database, sebaiknya ditutup dari internet. (Serangan DoS yang juga dibahas di bagian ini sudah dibahas di pelajaran Penyerang & Serangan.)"
        ],
        changed: [["~", "Port terbuka 4 → 1"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Enkripsi", title: "Enkripsi, Wi-Fi, VPN",
        text: [
          "**Private key encryption** memakai satu kunci yang sama untuk mengunci dan membuka, sehingga setiap pasangan pengguna butuh kunci sendiri: 100 orang perlu **" + fmtN(symKeys(100)) + "** kunci. **Public key encryption** memakai pasangan kunci publik dan privat: cukup **" + fmtN(pubKeys(100)) + "**.",
          "Wi-Fi jauh lebih mudah disadap daripada kabel, sehingga wajib terenkripsi (**WPA3** adalah yang terbaru). Staf yang bekerja dari rumah memakai **VPN**: terowongan terenkripsi ke jaringan kantor."
        ],
        callout: { type: "ANALOGI", text: "Public key seperti kotak surat: siapa pun bisa memasukkan surat lewat celahnya (kunci publik), tetapi hanya pemilik yang punya kunci untuk membukanya (kunci privat)." },
        changed: [["+", "Tabel jumlah kunci"], ["+", "WPA3, VPN"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "Aplikasi", title: "Keamanan aplikasi",
        text: [
          "**DevSecOps** memasukkan keamanan ke setiap tahap SDLC, bukan ditambahkan di akhir. **Hardening** mengurangi sistem sampai komponen pentingnya saja, termasuk mematikan layanan yang tidak dipakai.",
          "**Validasi input** menolak data buruk seperti jumlah barang −5 sebelum merambat ke seluruh sistem. **Patch** menutup celah, dan **log** mencatat percobaan intrusi, error, login, serta akses file untuk dianalisis."
        ],
        changed: [["+", "Validasi input, log"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "Data", title: "Keamanan data dan file",
        text: [
          "Data member dilindungi dengan **enkripsi**, **kontrol akses yang ketat**, **autentikasi** (siapa kamu) dan **otorisasi** (boleh apa).",
          "Izin diberikan **per grup**, bukan per orang: grup Keuangan boleh membaca laporan, grup Kasir tidak."
        ],
        changed: [["+", "Data terenkripsi, izin per grup"]],
        frames: steps[6]
      },
      {
        kind: "TEKNIK", short: "Pengguna", title: "Keamanan pengguna",
        text: [
          "Lapisan terakhir adalah manusianya: **manajemen identitas**, **kata sandi** yang kuat, **token keamanan** sebagai faktor kedua, **pelatihan**, dan penangkal social engineering.",
          "Panjang kata sandi sangat berpengaruh: 8 huruf kecil bisa ditebak dalam hitungan detik, sedangkan 12 karakter campuran butuh jutaan tahun (dengan asumsi 10 miliar tebakan per detik)."
        ],
        changed: [["+", "Kata sandi + token"], ["~", "Celah tersisa 1 → 0"]],
        frames: steps[7]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Keamanan berlapis membuat penyerang harus menembus semuanya, sedangkan pertahanan cukup berhasil di satu lapisan."],
        bullets: [
          "Fisik: pintu, rak, ruang jaringan, IoT.",
          "Jaringan: firewall, IDS/NIDS, tutup port, enkripsi, WPA3, VPN.",
          "Aplikasi: DevSecOps, hardening, validasi input, patch, log.",
          "Data: enkripsi, akses ketat, izin berbasis grup.",
          "Pengguna: identitas, kata sandi kuat, token, pelatihan."
        ],
        quiz: [
          { q: "Alat yang memantau lalu lintas jaringan dan memberi peringatan aktivitas mencurigakan adalah…", options: ["Firewall", "NIDS", "VPN", "RAID"], answer: 1, why: "NIDS = network intrusion detection system." },
          { q: "Enkripsi yang memakai pasangan kunci publik dan privat disebut…", options: ["Private key encryption", "Public key encryption", "Hashing", "WPA3"], answer: 1, why: "Public key encryption memakai sistem dua kunci." },
          { q: "Menolak input jumlah barang −5 termasuk praktik…", options: ["Hardening", "Validasi input", "Port scan", "Backup"], answer: 1, why: "Validasi input mencegah data buruk menyebar di sistem." }
        ],
        changed: [],
        frames: steps[8]
      }
    ],
    next: "Pelajaran berikutnya: **Keamanan Prosedural & Organisasi**, yaitu kebijakan, RBAC, audit, SIEM, dan rencana kelangsungan bisnis."
  });
})();
