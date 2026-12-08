/* Pelajaran: Penyerang & Jenis Serangan (Modul 12 · Sesi 23–24 · Bab 13 · LO 4)
 * Mengikuti slide "Understanding and Mitigating Attacks (1–5 of 5)": Table 13-1 Attacker Profiles, jenis serangan
 * (malware, phishing, DoS, zero-day), langkah pencegahan (keamanan berlapis, audit, edukasi, least privilege, patch),
 * Advanced Persistent Threats, social engineering (phishing, pretexting, baiting) dan insider threat, serta Figure 13-9 (DoS lewat botnet).
 * Kasus: MartKita. Angka kapasitas server dan jumlah bot adalah ilustrasi; 2.000 bot × 10 permintaan/detik dihitung di file ini.
 */
(function () {
  const S = NetStory({ nodes: [], edges: [], zones: [], flows: [] });
  const steps = [];
  const CAP = 500, NORMAL = 120, BOTS = 2000, PER_BOT = 10, FLOOD = BOTS * PER_BOT;
  const fmtN = (n) => n.toLocaleString("id-ID");
  const M = (seen, blocked, load) => ({ seen, blocked, load });

  S.s.zones = [{ id: "mk", label: "JARINGAN MARTKITA", u0: -1.4, v0: -3.8, u1: 7.2, v1: 4.2, theme: "blue" }];
  S.s.nodes = [
    { id: "srv", kind: "server", label: "Server MartKita", u: 3.2, v: 0.0 },
    { id: "db", kind: "db", label: "Data member", u: 6.0, v: -1.6 },
    { id: "pc1", kind: "pc", label: "PC kasir", u: 0.6, v: 2.6 },
    { id: "pc2", kind: "pc", label: "PC staf keuangan", u: 3.4, v: 3.2 },
    { id: "shop", kind: "app", label: "Toko online", u: 0.8, v: -2.4 }
  ];
  S.s.edges = [{ a: "srv", b: "db" }, { a: "pc1", b: "srv" }, { a: "pc2", b: "srv" }, { a: "shop", b: "srv" }];

  const PROFILES = [
    ["Cyberterrorist", "Tujuan politik, sosial, atau ideologis", "Tinggi"],
    ["Employee", "Memakai informasi/hak akses untuk merugikan atau mencuri dari organisasinya", "Beragam"],
    ["Hacker", "Black hat: tujuan jahat · white hat: menemukan dan memperbaiki celah", "Tinggi"],
    ["Hacktivist", "Mempromosikan isu sosial/politik, mis. merusak tampilan situs", "Beragam"],
    ["Script kiddie", "Pemula memakai perangkat siap pakai demi gangguan atau ketenaran", "Rendah"],
    ["Spy", "Orang luar yang menyusup untuk mencuri informasi, sering demi uang", "Tinggi"],
    ["Insider threat", "Orang dalam yang sengaja atau tidak sengaja merugikan", "Beragam"],
    ["Nation-state actor", "Didukung negara: spionase atau sabotase", "Sangat tinggi"],
    ["Organized crime group", "Kejahatan siber terorganisasi demi uang", "Tinggi"]
  ];

  // 1 — MASALAH: siapa penyerangnya?
  S.snap({
    note: "Sebelum bertahan, kenali dulu siapa yang menyerang dan apa motifnya", tone: "keep", metrics: M(0, 0, NORMAL), dur: 2600,
    card: { type: "table", at: "right", title: "Profil penyerang (Table 13-1)", cols: ["Tipe", "Ciri / motif", "Keahlian"], rows: PROFILES, foot: "Motif utama: uang, ideologi, balas dendam, spionase, atau sekadar ingin terkenal." }
  });
  steps.push(S.take());

  // 2 — malware
  S.s.nodes.push({ id: "mail", kind: "box", theme: "rose", label: "Lampiran email", sub: "invoice.pdf.exe", subTone: "err", u: -4.4, v: 2.2 });
  S.s.edges.push({ a: "mail", b: "pc1", kind: "wan" });
  S.snap({ note: "Kasir membuka lampiran email yang ternyata program jahat (malware)", tone: "alert", flows: [{ path: ["mail", "pc1"], kind: "file", dur: 1.2 }], metrics: M(1, 0, NORMAL), dur: 2100 });
  S.set("pc1", { state: "err", sub: "terinfeksi", subTone: "err" });
  S.set("pc2", { state: "err", sub: "tertular", subTone: "err" });
  S.snap({ note: "Malware menyebar ke komputer lain di jaringan yang sama", tone: "alert", flows: [{ path: ["pc1", "srv", "pc2"], kind: "err", dur: 1.6 }], metrics: M(1, 0, NORMAL), dur: 2400 });
  steps.push(S.take());

  // 3 — phishing
  S.drop("mail");
  S.set("pc1", { state: null, sub: null });
  S.set("pc2", { state: null, sub: null });
  S.s.nodes.push({ id: "fake", kind: "app", theme: "rose", label: "Situs palsu", sub: "martklta-login.com", subTone: "err", u: -4.6, v: -0.6 }, { id: "atk", kind: "laptop", theme: "rose", label: "Penyerang", u: -4.4, v: 3.8 });
  S.s.edges.push({ a: "fake", b: "pc2", kind: "wan" }, { a: "fake", b: "atk", kind: "logic" });
  S.snap({ note: "Email \"Reset password segera\" mengarah ke situs palsu yang mirip asli", tone: "alert", flows: [{ path: ["fake", "pc2"], kind: "req", dur: 1.2 }], metrics: M(2, 0, NORMAL), dur: 2200 });
  S.set("pc2", { state: "err", sub: "password diketik", subTone: "err" });
  S.set("atk", { sub: "punya password staf", subTone: "err" });
  S.snap({ note: "Phishing: pengguna tertipu dan menyerahkan informasi rahasianya sendiri", tone: "alert", flows: [{ path: ["pc2", "fake", "atk"], kind: "err", dur: 1.6 }], metrics: M(2, 0, NORMAL), dur: 2500 });
  steps.push(S.take());

  // 4 — DoS / botnet (Figure 13-9)
  S.drop("fake", "atk");
  S.set("pc2", { state: null, sub: null });
  S.set("srv", { sub: "beban " + NORMAL + "/" + CAP + " per detik", subTone: "ok" });
  const bots = [];
  for (let k = 0; k < 5; k++) bots.push({ id: "b" + k, kind: "pc", theme: "rose", label: k === 2 ? "Botnet (" + fmtN(BOTS) + " komputer)" : "", u: -6.2, v: -3.2 + k * 1.6 });
  S.s.nodes.push(...bots);
  bots.forEach((b) => S.s.edges.push({ a: b.id, b: "srv", kind: "wan" }));
  S.snap({ note: "Normal: " + NORMAL + " permintaan per detik, server sanggup " + CAP, metrics: M(3, 0, NORMAL), dur: 2000 });
  S.set("srv", { state: "err", sub: "beban " + fmtN(FLOOD) + "/" + CAP, subTone: "err" });
  S.set("shop", { sub: "tidak bisa diakses", subTone: "err" });
  S.snap({ note: fmtN(BOTS) + " bot × " + PER_BOT + " permintaan palsu = " + fmtN(FLOOD) + " per detik: " + FLOOD / CAP + "× kapasitas", tone: "alert", flows: bots.map((b, k) => ({ path: [b.id, "srv"], kind: "err", dur: 0.9, delay: k * 0.15, count: 2 })), metrics: M(3, 0, FLOOD), dur: 2800 });
  steps.push(S.take());

  // 5 — zero-day
  S.drop(...bots.map((b) => b.id));
  S.set("srv", { state: "hl", sub: "celah belum diketahui vendor", subTone: "warn" });
  S.set("shop", { sub: null, subTone: null });
  S.s.nodes.push({ id: "atk", kind: "laptop", theme: "rose", label: "Penyerang", u: -4.4, v: 0.4 });
  S.s.edges.push({ a: "atk", b: "srv", kind: "wan" });
  S.snap({ note: "Zero-day: memakai celah yang belum diumumkan, sehingga belum ada patch", tone: "alert", flows: [{ path: ["atk", "srv", "db"], kind: "err", dur: 1.8 }], metrics: M(4, 0, NORMAL), dur: 2600 });
  steps.push(S.take());

  // 6 — APT
  S.set("srv", { state: null, sub: "bulan ke-1…9", subTone: "warn" });
  S.set("atk", { sub: "malware khusus, diam", subTone: "warn" });
  S.snap({ note: "APT: menyusup lalu bersembunyi berbulan-bulan, mencuri sedikit demi sedikit", tone: "alert", flows: [{ path: ["db", "srv", "atk"], kind: "data", dur: 2.2, count: 3 }], metrics: M(5, 0, NORMAL), dur: 2800 });
  S.s.nodes.push({ id: "mon", kind: "app", theme: "teal", label: "Pemantauan perilaku", u: 5.6, v: 3.0, sparkle: true });
  S.s.edges.push({ a: "mon", b: "srv", kind: "logic" });
  S.set("atk", { state: "err", sub: "terdeteksi", subTone: "err" });
  S.snap({ note: "Pertahanan: pemantauan terus-menerus, analisis perilaku, rencana respons insiden", tone: "done", flows: [{ path: ["srv", "mon"], kind: "data", dur: 1 }], metrics: M(5, 1, NORMAL), dur: 2500 });
  steps.push(S.take());

  // 7 — social engineering & insider
  S.drop("atk", "mon");
  S.set("srv", { sub: null });
  S.s.nodes.push({ id: "call", kind: "phone", theme: "rose", label: "\"Saya dari IT pusat…\"", u: -3.6, v: 3.6 }, { id: "usb", kind: "box", theme: "rose", label: "Flashdisk \"Gaji 2026\"", u: -3.4, v: -1.6 });
  S.s.edges.push({ a: "call", b: "pc1", kind: "wifi" }, { a: "usb", b: "pc1", kind: "logic" });
  S.snap({ note: "Social engineering: pretexting (mengaku petugas IT), baiting (flashdisk umpan)", tone: "alert", flows: [{ path: ["call", "pc1"], kind: "req", dur: 1.2 }, { path: ["usb", "pc1"], kind: "file", dur: 1.2, delay: 0.5 }], metrics: M(7, 1, NORMAL), dur: 2600 });
  S.set("pc2", { state: "hl", sub: "unduh 12.000 data sebelum resign", subTone: "warn" });
  S.snap({ note: "Insider threat: orang dalam yang menyalahgunakan aksesnya sendiri", tone: "alert", flows: [{ path: ["db", "srv", "pc2"], kind: "data", dur: 1.6 }], metrics: M(8, 1, NORMAL), dur: 2500 });
  steps.push(S.take());

  // 8 — SOLUSI: pertahanan berlapis
  S.drop("call", "usb");
  S.set("pc2", { state: null, sub: "hak akses minimum", subTone: "ok" });
  S.s.nodes.push(
    { id: "fw", kind: "proxy", label: "Firewall", u: -1.0, v: 0.4, sparkle: true },
    { id: "av", kind: "box", theme: "teal", label: "Antivirus", u: 0.6, v: 4.6, sparkle: true },
    { id: "enc", kind: "box", theme: "violet", label: "Enkripsi", sub: "data member", u: 6.6, v: 1.4, sparkle: true },
    { id: "atk", kind: "laptop", theme: "rose", label: "Serangan dari luar", u: -5.0, v: 0.4 }
  );
  S.s.edges.push({ a: "atk", b: "fw", kind: "wan" }, { a: "fw", b: "srv" }, { a: "av", b: "pc1", kind: "logic" }, { a: "enc", b: "db", kind: "logic" });
  S.set("srv", { state: "ok", sub: "patch terbaru", subTone: "ok" });
  S.set("atk", { state: "err", sub: "diblokir", subTone: "err" });
  S.snap({
    note: "Keamanan berlapis: satu lapisan jebol, lapisan berikutnya masih menahan", tone: "done", flows: [{ path: ["atk", "fw"], kind: "err", dur: 1 }], metrics: M(8, 8, NORMAL), dur: 2800,
    card: { type: "table", at: "right", title: "Pencegahan menurut slide", cols: ["Langkah", "Menahan serangan"], rows: [
      ["Firewall, antivirus, enkripsi (berlapis)", "Malware, akses dari luar, data dicuri"],
      ["Audit & penilaian kerentanan rutin", "Zero-day yang mulai diketahui, APT"],
      ["Edukasi & kesadaran karyawan", "Phishing, pretexting, baiting"],
      ["Prinsip least privilege", "Insider threat, dampak akun yang dibobol"],
      ["Update & patch perangkat lunak", "Celah yang sudah diumumkan"]] }
  });
  steps.push(S.take());

  // 9 — RANGKUMAN
  S.snap({
    note: null, metrics: M(8, 8, NORMAL), dur: 900,
    card: { type: "table", at: "center", title: "Ringkasan serangan", cols: ["Serangan", "Cara kerja", "Prinsip CIA yang diserang"], rows: [
      ["Malware", "Program jahat merusak atau menyusup", "C, I, A"],
      ["Phishing", "Menipu pengguna agar menyerahkan rahasia", "Confidentiality"],
      ["DoS / DDoS", "Membanjiri layanan sampai tidak bisa melayani", "Availability"],
      ["Zero-day", "Memakai celah yang belum ada patch-nya", "C, I, A"],
      ["APT", "Menyusup lama dan diam-diam untuk mencuri", "Confidentiality"],
      ["Social engineering & insider", "Memanfaatkan psikologi manusia / akses orang dalam", "C, I"]],
      foot: "Pertahanan terbaik menggabungkan teknologi, proses (audit, patch), dan manusia (pelatihan)." }
  });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "penyerang-serangan",
    renderer: "net",
    title: "Penyerang & Jenis Serangan",
    subtitle: "Dari script kiddie sampai aktor negara: kenali siapa yang menyerang, lihat malware, phishing, DoS, zero-day, dan APT bekerja, lalu bangun pertahanan berlapis.",
    minutes: 14,
    level: "Pemula",
    lo: "LO 4",
    learn: [
      { text: "Profil penyerang dan motifnya (Table 13-1)", at: 0 },
      { text: "Malware, phishing, DoS, zero-day", at: 1 },
      { text: "Advanced persistent threat (APT)", at: 5 },
      { text: "Social engineering dan insider threat", at: 6 },
      { text: "Pencegahan berlapis, least privilege, patch", at: 7 }
    ],
    metrics: [
      { key: "seen", label: "Serangan dilihat", icon: "⚠" },
      { key: "blocked", label: "Bisa ditahan", icon: "✓" },
      { key: "load", label: "Permintaan/detik", icon: "≈", total: true }
    ],
    legend: [
      { color: "#6366f1", round: true, label: "Permintaan" },
      { color: "#10b981", round: true, label: "Data" },
      { color: "#e11d48", round: true, label: "Serangan" }
    ],
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Siapa?", title: "Siapa yang menyerang?",
        text: [
          "Serangan (*attack*) adalah tindakan bermusuhan terhadap sistem atau perusahaan. Pelakunya beragam: dari **script kiddie** berkeahlian rendah yang memakai perangkat siap pakai, sampai **aktor negara** berkeahlian sangat tinggi.",
          "Motifnya juga berbeda: uang, ideologi, spionase, balas dendam, atau sekadar ingin terkenal. Mengenali profil penyerang membantu menebak serangan apa yang paling mungkin."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Hacker tidak selalu jahat: *white hat* justru membantu menemukan dan memperbaiki celah (lihat pelajaran Etika)." },
        changed: [["+", "9 profil penyerang"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Malware", title: "Malware",
        text: [
          "**Malware** adalah berbagai jenis perangkat lunak jahat yang dirancang untuk merusak atau mendapatkan akses tanpa izin.",
          "Kasir membuka lampiran `invoice.pdf.exe`: komputernya terinfeksi, lalu malware menyebar ke komputer lain di jaringan yang sama."
        ],
        changed: [["+", "PC kasir & PC keuangan terinfeksi"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Phishing", title: "Phishing",
        text: [
          "**Phishing** menipu pengguna agar **menyerahkan sendiri** informasi sensitif. Email \"Reset password segera\" mengarah ke `martklta-login.com`, situs palsu yang namanya mirip asli.",
          "Staf keuangan mengetik passwordnya, dan password itu langsung jatuh ke tangan penyerang. Tidak ada celah teknis yang dibobol: yang ditipu adalah **manusianya**."
        ],
        changed: [["+", "Situs palsu"], ["+", "Password staf dicuri"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "DoS", title: "Denial of Service",
        text: [
          "**DoS** (*denial of service*) bertujuan membuat layanan **tidak bisa dipakai** penggunanya. Seperti Figure 13-9, penyerang memakai **botnet**, yaitu ribuan komputer yang sudah dikuasai, untuk membanjiri server dengan permintaan palsu.",
          "Contoh hitungannya: " + fmtN(BOTS) + " bot × " + PER_BOT + " permintaan = **" + fmtN(FLOOD) + " permintaan per detik**, padahal server hanya sanggup " + CAP + ". Toko online lumpuh. Yang diserang adalah *availability*."
        ],
        changed: [["~", "Beban " + NORMAL + " → " + fmtN(FLOOD) + " per detik (ilustrasi)"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Zero-day", title: "Zero-day exploit",
        text: [
          "**Zero-day exploit** memanfaatkan celah yang **belum diumumkan**, sehingga vendor belum sempat membuat patch. Namanya berasal dari pengembang yang punya \"nol hari\" untuk memperbaikinya.",
          "Patch rutin tidak bisa menahannya. Pertahanannya adalah lapisan lain dan pemantauan."
        ],
        changed: [["+", "Celah tanpa patch"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "APT", title: "Advanced persistent threat",
        text: [
          "**APT** adalah serangan **jangka panjang**, bermodal besar, dan sangat tersembunyi. Tujuan utamanya mencuri data atau memata-matai, memakai malware khusus dan social engineering.",
          "Karena diam-diam, APT bisa bersembunyi berbulan-bulan. Pertahanannya: **pemantauan terus-menerus**, **analisis perilaku** (mendeteksi pola tak biasa), dan **rencana respons insiden**."
        ],
        changed: [["+", "Pemantauan perilaku"], ["~", "APT terdeteksi"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "Manusia", title: "Social engineering & orang dalam",
        text: [
          "**Social engineering** memanfaatkan **psikologi manusia** untuk melewati pengamanan. Contoh dari slide: phishing, **pretexting** (menelepon sambil mengaku petugas IT pusat), dan **baiting** (flashdisk berlabel \"Gaji 2026\" yang sengaja ditinggal).",
          "**Insider threat** datang dari orang dalam yang menyalahgunakan aksesnya, misalnya mengunduh data member sebelum mengundurkan diri. Penangkalnya: **pelatihan kesadaran keamanan** dan **audit rutin** untuk mendeteksi perilaku mencurigakan."
        ],
        changed: [["+", "Pretexting, baiting"], ["+", "Insider mengunduh data"]],
        frames: steps[6]
      },
      {
        kind: "SOLUSI", short: "Berlapis", title: "Pertahanan berlapis",
        text: [
          "Slide merangkum pencegahan: **keamanan berlapis** (firewall, antivirus, enkripsi), **audit dan penilaian kerentanan** rutin, **edukasi karyawan**, serta praktik terbaik seperti **least privilege** (hak akses seminimal yang dibutuhkan) dan **update/patch**.",
          "Tidak ada satu lapisan yang sempurna. Gabungannya membuat setiap serangan di pelajaran ini tertahan di salah satu lapisan."
        ],
        callout: { type: "ANALOGI", text: "Seperti rumah dengan pagar, pintu terkunci, brankas, dan tetangga yang waspada: pencuri yang lolos satu penghalang masih berhadapan dengan yang lain." },
        changed: [["+", "Firewall, antivirus, enkripsi, least privilege, patch"], ["~", "Bisa ditahan 1 → 8"]],
        frames: steps[7]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Setiap serangan menyerang salah satu sisi segitiga CIA; pertahanannya menggabungkan teknologi, proses, dan manusia."],
        bullets: [
          "Profil penyerang: dari script kiddie sampai nation-state, dengan motif berbeda.",
          "Malware, phishing, DoS, zero-day adalah jenis serangan utama.",
          "APT: lama, tersembunyi, bermodal besar.",
          "Social engineering & insider threat: ditangkal dengan pelatihan dan audit.",
          "Keamanan berlapis + least privilege + patch."
        ],
        quiz: [
          { q: "Penyerang berkeahlian rendah yang memakai perangkat siap pakai disebut…", options: ["Nation-state actor", "Script kiddie", "Hacktivist", "Spy"], answer: 1, why: "Table 13-1: script kiddie, skill set Low." },
          { q: "Ribuan komputer membanjiri server dengan permintaan palsu. Ini serangan…", options: ["Phishing", "Zero-day", "DoS lewat botnet", "Pretexting"], answer: 2, why: "Tujuannya membuat layanan tidak tersedia (Figure 13-9)." },
          { q: "Penelepon mengaku petugas IT dan meminta password. Ini contoh…", options: ["Baiting", "Pretexting", "Malware", "APT"], answer: 1, why: "Pretexting: berpura-pura menjadi pihak tepercaya dengan cerita karangan." }
        ],
        changed: [],
        frames: steps[8]
      }
    ],
    next: "Pelajaran berikutnya: **Manajemen Risiko**, yaitu memilih risiko mana yang ditangani lebih dulu dengan anggaran terbatas."
  });
})();
