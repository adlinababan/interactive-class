/* Pelajaran: Keamanan Prosedural & Organisasi (Modul 12 · Sesi 23–24 · Bab 13 · LO 4)
 * Mengikuti slide "Procedural and Organizational Security (1–5 of 5)": kebijakan keamanan (komunikasi, pelatihan, penegakan),
 * Role-Based Access Control, audit dan kepatuhan (GDPR, HIPAA, SOC 2), SIEM, Business Continuity Planning,
 * dan Knowledge Check 13-2. Kasus: MartKita (40 staf, 4 peran).
 * Jumlah pemberian izin per orang vs per peran dihitung di file ini; jumlah staf, izin, dan percobaan login adalah ilustrasi.
 */
(function () {
  const S = NetStory({ nodes: [], edges: [], zones: [], flows: [] });
  const steps = [];
  // peran: [id, nama, jumlah staf, jumlah izin]
  const ROLES = [["kas", "Kasir", 30, 6], ["gud", "Gudang", 5, 8], ["spv", "Supervisor", 4, 15], ["adm", "Admin IT", 1, 40]];
  const staff = ROLES.reduce((a, r) => a + r[2], 0);
  const perUser = ROLES.reduce((a, r) => a + r[2] * r[3], 0);
  const roleDefs = ROLES.reduce((a, r) => a + r[3], 0);
  const rbac = roleDefs + staff;
  const M = (grants, alerts, ok) => ({ grants, alerts, ok });

  // 1 — MASALAH
  S.s.nodes = [
    { id: "fw", kind: "proxy", label: "Firewall", u: -3.6, v: -1.6 },
    { id: "srv", kind: "server", label: "Server", u: 0, v: -1.6 },
    { id: "db", kind: "db", label: "Data member", u: 3.6, v: -1.6 },
    { id: "staff", kind: "pc", label: staff + " staf", sub: "akses diberikan satu per satu", subTone: "warn", u: 0, v: 2.4 }
  ];
  S.s.edges = [{ a: "fw", b: "srv" }, { a: "srv", b: "db" }, { a: "staff", b: "srv" }];
  S.snap({ note: "Teknologi sudah lengkap, tetapi siapa boleh apa? Siapa yang mengecek? Apa yang dilakukan saat listrik padam?", tone: "keep", metrics: M(perUser, 0, "—"), dur: 2800 });
  steps.push(S.take());

  // 2 — kebijakan
  S.snap({
    note: "Kebijakan keamanan baru efektif bila dikomunikasikan, dilatihkan, dan ditegakkan", metrics: M(perUser, 0, "—"), dur: 2800,
    card: { type: "table", at: "right", title: "Isi kebijakan keamanan MartKita", cols: ["Topik", "Contoh aturan"], rows: [
      ["Kata sandi", "Minimal 12 karakter, faktor kedua untuk admin"],
      ["Enkripsi", "Data member dan backup selalu terenkripsi"],
      ["Penggunaan wajar", "Komputer kasir hanya untuk aplikasi kasir"],
      ["Respons insiden", "Laporkan ke IT dalam 1 jam, ikuti prosedur"]],
      foot: "Implementasi: **komunikasi + pelatihan**. Efektivitas: **penegakan** (*enforcement*)." }
  });
  steps.push(S.take());

  // 3 — RBAC
  S.s.nodes = [{ id: "srv", kind: "server", label: "Aplikasi MartKita", u: 4.6, v: 0 }];
  S.s.edges = [];
  ROLES.forEach((r, i) => {
    S.s.nodes.push({ id: r[0], kind: "box", theme: ["sand", "teal", "blue", "violet"][i], label: "Peran " + r[1], sub: r[3] + " izin", u: 0, v: -3.3 + i * 2.2, sparkle: true });
    S.s.nodes.push({ id: "u" + r[0], kind: "pc", label: r[2] + " " + r[1].toLowerCase(), u: -4.6, v: -3.3 + i * 2.2 });
    S.s.edges.push({ a: "u" + r[0], b: r[0], kind: "logic" }, { a: r[0], b: "srv", kind: "logic" });
  });
  S.snap({
    note: "RBAC: izin melekat pada peran, staf cukup diberi peran", tone: "done", flows: ROLES.map((r, k) => ({ path: ["u" + r[0], r[0], "srv"], kind: "req", dur: 1.6, delay: k * 0.25 })), metrics: M(rbac, 0, "—"), dur: 3000,
    card: { type: "table", at: "right", title: "Jumlah pemberian izin", cols: ["Cara", "Hitungan", "Total"], rows: [
      ["Per orang", ROLES.map((r) => r[2] + "×" + r[3]).join(" + "), String(perUser)],
      ["RBAC", roleDefs + " izin peran + " + staff + " penugasan peran", String(rbac)]], hl: { row: 1 } }
  });
  steps.push(S.take());

  // 4 — KASUS onboarding / offboarding
  S.s.nodes.push({ id: "new", kind: "pc", label: "Kasir baru", sub: "1 penugasan, bukan 6 izin", subTone: "ok", u: -7.6, v: -3.3, sparkle: true });
  S.s.edges.push({ a: "new", b: "kas", kind: "logic" });
  S.snap({ note: "Onboarding: kasir baru cukup diberi peran Kasir", tone: "done", flows: [{ path: ["new", "kas", "srv"], kind: "req", dur: 1.6 }], metrics: M(rbac + 1, 0, "—"), dur: 2300 });
  S.set("uspv", { state: "err", sub: "1 supervisor resign", subTone: "err" });
  S.snap({ note: "Offboarding: cabut perannya, ke-15 izin hilang sekaligus. Tidak ada izin yang tertinggal", tone: "done", flows: [{ path: ["uspv", "spv"], kind: "err", dur: 1.2 }], metrics: M(rbac + 1 - 1, 0, "—"), dur: 2600 });
  steps.push(S.take());

  // 5 — audit & kepatuhan
  S.drop("new");
  S.set("uspv", { state: null, sub: null });
  S.s.nodes.push({ id: "aud", kind: "laptop", theme: "teal", label: "Auditor", sub: "internal / eksternal", u: 8.2, v: 0, sparkle: true });
  S.s.edges.push({ a: "aud", b: "srv", kind: "logic" });
  S.snap({
    note: "Audit: memeriksa praktik dan infrastruktur terhadap standar dan regulasi, sebaiknya terus-menerus", flows: [{ path: ["srv", "aud"], kind: "data", dur: 1.4, count: 2 }], metrics: M(rbac, 0, "—"), dur: 2800,
    card: { type: "table", at: "right", title: "Contoh regulasi & standar", cols: ["Nama", "Lingkup"], rows: [
      ["GDPR", "Data pribadi warga Uni Eropa"],
      ["HIPAA", "Data kesehatan di Amerika Serikat"],
      ["SOC 2", "Kontrol keamanan penyedia layanan"],
      ["UU PDP No. 27/2022", "Data pribadi di Indonesia"]],
      foot: "Tiga baris pertama dari slide; UU PDP adalah padanan yang berlaku untuk MartKita." }
  });
  steps.push(S.take());

  // 6 — SIEM
  S.s.edges = [];
  S.s.nodes = [
    { id: "fw", kind: "proxy", label: "Firewall", u: -5.4, v: -2.8 },
    { id: "srv", kind: "server", label: "Server", u: -5.4, v: 0 },
    { id: "pos", kind: "pc", label: "Kasir", u: -5.4, v: 2.8 },
    { id: "vpn", kind: "laptop", label: "VPN", u: -2.0, v: 4.2 },
    { id: "siem", kind: "app", theme: "teal", label: "SIEM", sub: "kumpulkan & analisis log", u: 1.6, v: 0, sparkle: true },
    { id: "soc", kind: "laptop", label: "Analis keamanan", u: 5.6, v: 0 }
  ];
  S.s.edges = [{ a: "fw", b: "siem", kind: "logic" }, { a: "srv", b: "siem", kind: "logic" }, { a: "pos", b: "siem", kind: "logic" }, { a: "vpn", b: "siem", kind: "logic" }, { a: "siem", b: "soc" }];
  S.snap({ note: "SIEM mengumpulkan log dari berbagai sumber ke satu tempat", flows: ["fw", "srv", "pos", "vpn"].map((id, k) => ({ path: [id, "siem"], kind: "data", dur: 1.2, delay: k * 0.2, count: 2 })), metrics: M(rbac, 0, "—"), dur: 2400 });
  S.set("vpn", { sub: "50 gagal login, lalu berhasil", subTone: "warn" });
  S.set("srv", { sub: "unduh data member 02.13", subTone: "warn" });
  S.set("siem", { state: "hl", sub: "dua kejadian berkaitan!", subTone: "err" });
  S.set("soc", { state: "hl", sub: "peringatan real-time", subTone: "err" });
  S.snap({ note: "Masing-masing tampak biasa; digabung SIEM terlihat polanya: akun dibobol lalu data diunduh", tone: "alert", flows: [{ path: ["vpn", "siem", "soc"], kind: "err", dur: 1.6 }, { path: ["srv", "siem"], kind: "err", dur: 1, delay: 0.4 }], metrics: M(rbac, 1, "—"), dur: 3000 });
  steps.push(S.take());

  // 7 — BCP
  S.s.edges = [];
  S.s.nodes = [
    { id: "pln", kind: "token", label: "⚡ Listrik & internet padam 4 jam", u: 0, v: -3.4 },
    { id: "srv", kind: "server", label: "Server", state: "off", u: -3.6, v: -0.6 },
    { id: "pos", kind: "pc", label: "Kasir", sub: "mode offline", subTone: "warn", u: 0, v: 0.6 },
    { id: "nota", kind: "printer", label: "Nota manual", sub: "prosedur alternatif", subTone: "info", u: 3.6, v: 2.4, sparkle: true }
  ];
  S.s.edges = [{ a: "pos", b: "srv", state: "cut" }, { a: "pos", b: "nota", kind: "logic" }];
  S.snap({ note: "BCP: fungsi penting (menjual) tetap berjalan saat terjadi gangguan", tone: "keep", flows: [{ path: ["pos", "nota"], kind: "data", dur: 1, count: 3 }], metrics: M(rbac, 1, "berjalan"), dur: 2600 });
  S.set("srv", { state: "ok" });
  S.s.edges = [{ a: "pos", b: "srv" }, { a: "pos", b: "nota", kind: "logic" }];
  S.set("pos", { sub: "sinkronkan transaksi", subTone: "ok" });
  S.snap({ note: "Listrik pulih: transaksi offline disinkronkan, bisnis kembali normal", tone: "done", flows: [{ path: ["pos", "srv"], kind: "data", dur: 1.2, count: 2 }], metrics: M(rbac, 1, "normal"), dur: 2400 });
  steps.push(S.take());

  // 8 — RANGKUMAN
  S.snap({
    note: null, metrics: M(rbac, 1, "normal"), dur: 900,
    card: { type: "table", at: "center", title: "Keamanan prosedural & organisasi", cols: ["Unsur", "Fungsi"], rows: [
      ["Kebijakan keamanan", "Aturan kata sandi, enkripsi, penggunaan wajar, respons insiden"],
      ["RBAC", "Izin lewat peran; least privilege; onboarding/offboarding cepat"],
      ["Audit & kepatuhan", "Cek berkala terhadap standar & regulasi (GDPR, HIPAA, SOC 2, UU PDP)"],
      ["SIEM", "Mengumpulkan dan menganalisis log secara real-time"],
      ["BCP", "Fungsi penting tetap berjalan saat gangguan"]],
      foot: "Knowledge Check 13-2: SIEM berperan dalam **pemantauan real-time dan analisis peringatan keamanan** dari aplikasi dan perangkat jaringan." }
  });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "keamanan-organisasi",
    renderer: "net",
    title: "Keamanan Prosedural & Organisasi",
    subtitle: "Firewall dan enkripsi tidak menjawab siapa boleh apa, siapa yang memeriksa, dan apa yang dilakukan saat semuanya padam.",
    minutes: 13,
    level: "Menengah",
    lo: "LO 4",
    learn: [
      { text: "Isi dan penerapan kebijakan keamanan", at: 1 },
      { text: "Role-based access control (RBAC)", at: 2 },
      { text: "Audit dan kepatuhan regulasi", at: 4 },
      { text: "SIEM: log dari banyak sumber, satu analisis", at: 5 },
      { text: "Business continuity planning (BCP)", at: 6 }
    ],
    metrics: [
      { key: "grants", label: "Pemberian izin", icon: "🔑" },
      { key: "alerts", label: "Peringatan SIEM", icon: "⚠" },
      { key: "ok", label: "Operasional", icon: "◆", total: true }
    ],
    legend: [
      { color: "#6366f1", round: true, label: "Akses" },
      { color: "#10b981", round: true, label: "Log / data" },
      { color: "#e11d48", round: true, label: "Mencurigakan / dicabut" }
    ],
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Siapa boleh?", title: "Teknologi saja tidak cukup",
        text: [
          "MartKita sudah punya firewall, server, dan enkripsi. Tetapi " + staff + " staf diberi hak akses satu per satu, tidak ada yang memeriksa kepatuhan, dan tidak ada rencana saat listrik padam.",
          "Bagian ini membahas sisi **prosedural dan organisasi**: aturan, peran, pemeriksaan, pemantauan, dan kelangsungan bisnis."
        ],
        changed: [["+", perUser + " pemberian izin satu per satu"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Kebijakan", title: "Kebijakan keamanan",
        text: [
          "Kebijakan keamanan mencakup **pengelolaan kata sandi, enkripsi, penggunaan wajar** (*acceptable use*), **protokol respons insiden**, dan lain-lain.",
          "Penerapannya butuh **komunikasi dan pelatihan**, dan keberhasilannya bergantung pada **penegakan**. Aturan yang tidak pernah ditegakkan sama saja dengan tidak ada aturan."
        ],
        changed: [["+", "4 topik kebijakan"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "RBAC", title: "Role-based access control",
        text: [
          "Dengan **RBAC**, izin diberikan kepada **peran** (Kasir, Gudang, Supervisor, Admin IT), lalu setiap staf diberi peran yang sesuai. Staf hanya mendapat akses yang diperlukan untuk tugasnya: **prinsip least privilege**.",
          "Pengelolaannya jauh lebih sederhana: **" + perUser + "** pemberian izin satu per satu menjadi **" + rbac + "** (" + roleDefs + " izin peran + " + staff + " penugasan)."
        ],
        changed: [["~", "Pemberian izin " + perUser + " → " + rbac]],
        frames: steps[2]
      },
      {
        kind: "KASUS", short: "Masuk / keluar", title: "Kasus: staf masuk dan keluar",
        text: [
          "Kasir baru cukup diberi **satu peran**, bukan enam izin satu per satu. Inilah manfaat RBAC dari slide: *onboarding dan offboarding lebih efisien*.",
          "Saat supervisor mengundurkan diri, mencabut perannya langsung menghapus ke-15 izinnya. Tidak ada akses lama yang tertinggal dan bisa disalahgunakan (ingat *insider threat*)."
        ],
        changed: [["+", "Kasir baru"], ["-", "Peran supervisor yang keluar"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Audit", title: "Audit dan kepatuhan",
        text: [
          "**Audit keamanan** meninjau praktik dan infrastruktur secara berkala, apakah sudah sesuai standar dan regulasi. Audit bisa dilakukan pihak **internal** atau **eksternal**.",
          "Slide menyebut **GDPR**, **HIPAA**, dan **SOC 2**. Untuk perusahaan di Indonesia, regulasi yang relevan adalah **UU PDP**. Audit dan pemantauan kepatuhan yang **berkelanjutan** membuat organisasi cepat menyesuaikan diri saat regulasi atau ancaman berubah."
        ],
        changed: [["+", "Auditor"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "SIEM", title: "SIEM",
        text: [
          "**SIEM** (*security information and event management*) mengumpulkan log dari firewall, server, kasir, dan VPN ke satu tempat, lalu menganalisisnya secara **real-time**.",
          "50 kali gagal login di VPN, atau pengunduhan data pukul 02.13, masing-masing bisa luput. SIEM **mengaitkan** keduanya dan memberi peringatan ke analis. SIEM juga membantu laporan kepatuhan dan respons insiden."
        ],
        changed: [["+", "Peringatan: akun dibobol + data diunduh"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "BCP", title: "Business continuity planning",
        text: [
          "**BCP** adalah rencana strategis dan operasional agar **fungsi penting tetap berjalan** selama dan setelah gangguan. Penyusunannya melibatkan banyak departemen untuk memetakan proses kritis.",
          "Contohnya **prosedur alternatif**: saat listrik dan internet padam, kasir beralih ke mode offline dan nota manual, lalu menyinkronkan transaksi setelah pulih. BCP berfokus pada **respons segera**; pemulihan sistem IT dibahas di pelajaran berikutnya (DRP)."
        ],
        changed: [["+", "Mode offline + nota manual"]],
        frames: steps[6]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Keamanan organisasi menggabungkan aturan, peran, pemeriksaan, pemantauan, dan rencana kelangsungan bisnis."],
        bullets: [
          "Kebijakan: dikomunikasikan, dilatihkan, ditegakkan.",
          "RBAC: izin lewat peran, least privilege, onboarding/offboarding cepat.",
          "Audit internal/eksternal untuk kepatuhan (GDPR, HIPAA, SOC 2, UU PDP).",
          "SIEM: kumpulkan dan analisis log secara real-time.",
          "BCP: fungsi penting tetap berjalan saat gangguan."
        ],
        quiz: [
          { q: "Apa peran utama SIEM?", options: ["Menyimpan backup", "Memantau dan menganalisis peringatan keamanan secara real-time", "Mengenkripsi data", "Mengatur peran pengguna"], answer: 1, why: "Knowledge Check 13-2." },
          { q: "Manfaat RBAC saat karyawan berhenti bekerja adalah…", options: ["Datanya ikut terhapus", "Semua izinnya dicabut sekaligus lewat perannya", "Kata sandinya tetap aktif", "Tidak ada manfaat"], answer: 1, why: "Mencabut peran menghapus semua izin yang melekat." },
          { q: "Kasir beralih ke nota manual saat listrik padam. Ini bagian dari…", options: ["SIEM", "RBAC", "BCP", "Pentest"], answer: 2, why: "BCP menyiapkan prosedur alternatif agar fungsi penting tetap berjalan." }
        ],
        changed: [],
        frames: steps[7]
      }
    ],
    next: "Pelajaran berikutnya: **Backup & Pemulihan**, yaitu full, differential, incremental, ransomware, dan disaster recovery."
  });
})();
