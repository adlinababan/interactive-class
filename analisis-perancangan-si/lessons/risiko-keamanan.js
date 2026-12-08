/* Pelajaran: Manajemen Risiko Keamanan (Modul 12 · Sesi 23–24 · Bab 13 · LO 4)
 * Mengikuti slide "Risk Management in System Security (1–5 of 5)": identifikasi risiko, Figure 13-4 (identify → assess →
 * control, terus-menerus), analisis kualitatif vs kuantitatif (impact × vulnerability score), empat strategi kontrol risiko
 * (avoidance, mitigation, transference, acceptance), pemantauan berkelanjutan, dan rencana respons insiden.
 * Kasus: MartKita. Nilai dampak dan kerentanan adalah ilustrasi; skor dan urutan dihitung di file ini.
 */
(function () {
  const S = NetStory({ nodes: [], edges: [], zones: [], flows: [] });
  const steps = [];
  // [id, risiko, kategori, dampak 1–10, kerentanan 0–1, strategi, tindakan]
  const RISKS = [
    ["r1", "Ransomware di server", "Software attack", 9, 0.6, "Mitigasi", "Patch rutin + backup offline"],
    ["r2", "Phishing ke staf", "Human error / social engineering", 6, 0.8, "Mitigasi", "Pelatihan + autentikasi dua faktor"],
    ["r6", "Menyimpan nomor kartu pelanggan", "Pencurian data", 8, 0.5, "Avoidance", "Tidak menyimpan; pakai payment gateway"],
    ["r3", "Banjir di ruang server", "Bencana alam", 10, 0.3, "Transference", "Asuransi + server cadangan di cloud"],
    ["r4", "DoS ke toko online", "Serangan ketersediaan", 7, 0.4, "Transference", "Layanan anti-DDoS pihak ketiga"],
    ["r5", "Salah input harga oleh kasir", "Human error", 2, 0.9, "Acceptance", "Diterima; dikoreksi saat audit harian"]
  ];
  const score = (r) => Math.round(r[3] * r[4] * 10) / 10;
  const ranked = RISKS.slice().sort((a, b) => score(b) - score(a));
  const qual = (r) => (score(r) >= 4.5 ? "Tinggi" : score(r) >= 2.5 ? "Sedang" : "Rendah");
  const f1 = (x) => String(x).replace(".", ",");
  const M = (found, assessed, controlled) => ({ found, assessed, controlled });

  S.s.zones = [{ id: "z", label: "DAFTAR RISIKO MARTKITA", u0: -6.4, v0: -3.4, u1: 6.4, v1: 4.6, theme: "sand" }];
  const P = (i) => ({ u: -4.2 + (i % 3) * 4.2, v: -1.2 + Math.floor(i / 3) * 3.6 });
  const riskNodes = (opts) => RISKS.map((r, i) => Object.assign({ id: r[0], kind: "box", theme: "slate", label: r[1] }, P(i), opts ? opts(r, i) : {}));

  // 1 — MASALAH
  S.s.nodes = [{ id: "bud", kind: "token", label: "Anggaran keamanan terbatas", u: 0, v: 0.6 }];
  S.snap({ note: "Anggaran terbatas: risiko mana yang ditangani lebih dulu?", tone: "keep", metrics: M(0, 0, 0), dur: 2400 });
  steps.push(S.take());

  // 2 — identifikasi
  RISKS.forEach((r, i) => {
    S.s.nodes.push(Object.assign({ id: r[0], kind: "box", theme: "slate", label: r[1], sub: r[2], sparkle: true }, P(i)));
    if (i === 1 || i === 3 || i === 5) S.snap({ note: i === 5 ? "Catat dan kelompokkan menurut jenis serta dampaknya" : "Identifikasi: telusuri apa saja yang bisa salah", metrics: M(i + 1, 0, 0), dur: 1500 });
  });
  S.s.nodes.push({ id: "stk", kind: "pc", label: "Masukan stakeholder", sub: "kasir, gudang, IT", u: 8.6, v: 0.6 });
  S.s.nodes = S.s.nodes.filter((n) => n.id !== "bud");
  S.snap({ note: "Libatkan stakeholder: kasir tahu risiko yang tidak terlihat oleh tim IT", tone: "done", flows: RISKS.slice(0, 3).map((r, k) => ({ path: ["stk", r[0]], kind: "data", dur: 1, delay: k * 0.2 })), metrics: M(6, 0, 0), dur: 2300 });
  steps.push(S.take());

  // 3 — kualitatif
  S.drop("stk");
  S.s.nodes = riskNodes((r) => ({ sub: qual(r), subTone: qual(r) === "Tinggi" ? "err" : qual(r) === "Sedang" ? "warn" : "ok", state: qual(r) === "Tinggi" ? "hl" : null }));
  S.snap({ note: "Kualitatif: beri label tinggi / sedang / rendah berdasarkan penilaian", metrics: M(6, 6, 0), dur: 2400 });
  S.snap({ note: "Cepat dan mudah dipahami, tetapi dua risiko \"Tinggi\" sulit diurutkan", tone: "alert", metrics: M(6, 6, 0), dur: 2200 });
  steps.push(S.take());

  // 4 — kuantitatif
  S.s.nodes = ranked.map((r, i) => ({ id: r[0], kind: "bar", n: score(r) * 0.75, w: 1.2, theme: i === 0 ? "rose" : i < 3 ? "warm" : "slate", label: (i + 1) + ". " + r[1], sub: r[3] + " × " + f1(r[4]) + " = " + f1(score(r)), subTone: i === 0 ? "err" : null, ...P(i) }));
  S.snap({ note: "Kuantitatif: skor = dampak × kerentanan. Tinggi batang = skor", metrics: M(6, 6, 0), dur: 2600 });
  S.snap({
    note: "Urutan menjadi jelas: ransomware di posisi pertama", tone: "done", metrics: M(6, 6, 0), dur: 2800,
    card: { type: "table", at: "right", title: "Peringkat risiko (ilustrasi)", cols: ["#", "Risiko", "Dampak", "Kerentanan", "Skor"], rows: ranked.map((r, i) => [String(i + 1), r[1], String(r[3]), f1(r[4]), f1(score(r))]), hl: { row: 0 } }
  });
  steps.push(S.take());

  // 5 — empat strategi
  const STRAT_THEME = { Mitigasi: "blue", Avoidance: "violet", Transference: "teal", Acceptance: "sand" };
  S.s.nodes = ranked.map((r, i) => ({ id: r[0], kind: "box", theme: STRAT_THEME[r[5]], label: r[1], sub: r[5], subTone: "info", ...P(i), state: "ok" }));
  S.snap({ note: "Setiap risiko mendapat satu strategi kontrol", metrics: M(6, 6, 6), dur: 2400 });
  S.snap({
    note: "Empat strategi kontrol: hindari, kurangi, alihkan, atau terima", tone: "done", metrics: M(6, 6, 6), dur: 2800,
    card: { type: "table", at: "right", title: "Strategi untuk setiap risiko", cols: ["Risiko", "Strategi", "Tindakan"], rows: ranked.map((r) => [r[1], r[5], r[6]]) }
  });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 6 — siklus berkelanjutan (Figure 13-4)
  S.s.nodes = [
    { id: "id", kind: "box", theme: "blue", label: "Identify", u: -3.4, v: -1.4 },
    { id: "as", kind: "box", theme: "warm", label: "Assess", u: 3.4, v: -1.4 },
    { id: "ct", kind: "box", theme: "teal", label: "Control", u: 0, v: 2.6 }
  ];
  S.s.edges = [{ a: "id", b: "as", kind: "logic" }, { a: "as", b: "ct", kind: "logic" }, { a: "ct", b: "id", kind: "logic" }];
  S.snap({ note: "Figure 13-4: identifikasi → nilai → kendalikan, lalu ulangi terus", flows: [{ path: ["id", "as", "ct", "id"], kind: "data", dur: 3, count: 2 }], metrics: M(6, 6, 6), dur: 2800 });
  S.s.nodes.push({ id: "new", kind: "box", theme: "rose", label: "Ancaman baru", sub: "aplikasi kasir di HP", subTone: "warn", u: -6.6, v: 1.6, sparkle: true });
  S.s.edges.push({ a: "new", b: "id", kind: "logic" });
  S.snap({ note: "Pemantauan berkelanjutan: alat otomatis mendeteksi insiden dan ancaman baru, siklus berjalan lagi", tone: "keep", flows: [{ path: ["new", "id", "as", "ct"], kind: "req", dur: 2.4 }], metrics: M(7, 6, 6), dur: 2800 });
  steps.push(S.take());

  // 7 — rencana respons insiden
  S.s.edges = [];
  S.s.nodes = [
    { id: "det", kind: "app", theme: "rose", label: "1. Deteksi", sub: "ransomware di server", subTone: "err", u: -6.0, v: 0 },
    { id: "tim", kind: "pc", label: "2. Tim respons", sub: "peran sudah ditentukan", u: -2.2, v: -1.6 },
    { id: "kom", kind: "phone", label: "3. Komunikasi", sub: "manajemen, pelanggan", u: -2.2, v: 2.0 },
    { id: "con", kind: "proxy", label: "4. Penahanan", sub: "server diisolasi", u: 1.6, v: 0 },
    { id: "res", kind: "server", label: "5. Penyelesaian", sub: "pulih dari backup", u: 5.2, v: 0 }
  ];
  S.s.edges = [{ a: "det", b: "tim", kind: "logic" }, { a: "det", b: "kom", kind: "logic" }, { a: "tim", b: "con", kind: "logic" }, { a: "kom", b: "con", kind: "logic" }, { a: "con", b: "res", kind: "logic" }];
  S.snap({ note: "Rencana respons insiden: siapa melakukan apa, sudah ditulis sebelum kejadian", flows: [{ path: ["det", "tim", "con"], kind: "req", dur: 1.8 }, { path: ["det", "kom"], kind: "data", dur: 1.2, delay: 0.3 }], metrics: M(7, 6, 6), dur: 2700 });
  S.set("res", { state: "ok", sub: "layanan kembali normal", subTone: "ok" });
  S.set("con", { state: "ok" });
  S.snap({ note: "Setelahnya: evaluasi dan perbarui rencana berdasarkan pelajaran dari insiden", tone: "done", flows: [{ path: ["con", "res"], kind: "res", dur: 1.2 }], metrics: M(7, 6, 7), dur: 2500 });
  steps.push(S.take());

  // 8 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({
    note: null, metrics: M(6, 6, 6), dur: 900,
    card: { type: "table", at: "center", title: "Empat strategi kontrol risiko", cols: ["Strategi", "Artinya", "Contoh MartKita"], rows: [
      ["Avoidance (hindari)", "Hilangkan sumber risikonya", "Tidak menyimpan nomor kartu"],
      ["Mitigation (kurangi)", "Kurangi peluang atau dampaknya", "Patch, backup offline, pelatihan"],
      ["Transference (alihkan)", "Pindahkan ke pihak lain", "Asuransi, layanan anti-DDoS"],
      ["Acceptance (terima)", "Terima karena biaya kontrol > kerugian", "Salah input kecil, dikoreksi audit"]],
      foot: "Urutan kerja: **identifikasi → nilai (kualitatif/kuantitatif) → kendalikan → pantau**, terus berulang." }
  });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "risiko-keamanan",
    renderer: "net",
    title: "Manajemen Risiko Keamanan",
    subtitle: "Dengan anggaran terbatas, MartKita harus memilih: risiko mana yang dihindari, dikurangi, dialihkan, atau diterima.",
    minutes: 13,
    level: "Menengah",
    lo: "LO 4",
    learn: [
      { text: "Identifikasi risiko bersama stakeholder", at: 1 },
      { text: "Penilaian kualitatif vs kuantitatif", at: 2 },
      { text: "Avoidance, mitigation, transference, acceptance", at: 4 },
      { text: "Siklus risiko berkelanjutan (Figure 13-4)", at: 5 },
      { text: "Rencana respons insiden", at: 6 }
    ],
    metrics: [
      { key: "found", label: "Risiko teridentifikasi", icon: "⚑" },
      { key: "assessed", label: "Sudah dinilai", icon: "≡" },
      { key: "controlled", label: "Punya kontrol", icon: "✓", total: true }
    ],
    legend: [
      { color: "#e11d48", label: "Risiko tertinggi" },
      { color: "#f59e0b", label: "Prioritas berikutnya" },
      { color: "#10b981", round: true, label: "Masukan / data" }
    ],
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Prioritas", title: "Mana yang lebih dulu?",
        text: [
          "Tidak ada organisasi yang punya dana untuk mengamankan semuanya sekaligus. **Manajemen risiko** membantu memutuskan risiko mana yang paling perlu ditangani.",
          "Prosesnya selalu dimulai dari satu langkah: **identifikasi risiko**."
        ],
        changed: [["+", "Anggaran terbatas"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Identifikasi", title: "Identifikasi risiko",
        text: [
          "Telusuri apa saja yang bisa salah: serangan software, human error, bencana alam, pencurian data, gangguan ketersediaan. Kategorinya bisa dilihat di Table 13-3 buku.",
          "Setiap risiko **dicatat dan dikelompokkan** menurut jenis dan dampaknya. Masukan dari **stakeholder** (kasir, gudang, IT) memperkaya daftar, karena merekalah yang paling tahu pekerjaannya sehari-hari."
        ],
        changed: [["+", "6 risiko tercatat"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Kualitatif", title: "Penilaian kualitatif",
        text: [
          "**Analisis kualitatif** memakai ukuran deskriptif seperti tinggi, sedang, atau rendah untuk menilai keparahan dan peluang risiko.",
          "Cepat dan mudah dikomunikasikan. Kelemahannya: dua risiko yang sama-sama \"Tinggi\" sulit ditentukan mana yang lebih dulu."
        ],
        changed: [["+", "Label tinggi / sedang / rendah"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Kuantitatif", title: "Penilaian kuantitatif",
        text: [
          "**Analisis kuantitatif** memberi angka agar lebih objektif. Seperti saran slide, risiko dibandingkan memakai **nilai dampak** (1–10) dan **skor kerentanan** (0–1): skor = dampak × kerentanan.",
          "Ransomware (9 × 0,6 = **5,4**) menjadi prioritas pertama, mengalahkan banjir yang dampaknya 10 tetapi peluangnya kecil (10 × 0,3 = 3,0)."
        ],
        callout: { type: "IDE KUNCI", text: "Dampak besar belum tentu prioritas utama. Yang dihitung adalah dampak dikalikan peluang terjadinya." },
        changed: [["+", "Skor dan peringkat risiko"]],
        frames: steps[3]
      },
      {
        kind: "SOLUSI", short: "Strategi", title: "Empat strategi kontrol",
        text: [
          "Untuk setiap risiko, manajemen memilih satu dari empat strategi: **avoidance** (hindari sumbernya), **mitigation** (kurangi peluang atau dampak), **transference** (alihkan ke pihak lain, misalnya asuransi), atau **acceptance** (terima, karena biaya kontrolnya lebih besar dari kerugiannya).",
          "MartKita tidak menyimpan nomor kartu sama sekali (avoidance), mengurangi risiko ransomware dengan patch dan backup offline (mitigation), mengasuransikan ruang server (transference), dan menerima risiko salah input kecil (acceptance)."
        ],
        changed: [["~", "Punya kontrol 0 → 6"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "Siklus", title: "Siklus yang terus berulang",
        text: [
          "Figure 13-4: manajemen risiko adalah siklus **identify → assess → control** yang tidak pernah selesai.",
          "**Pemantauan berkelanjutan** meninjau apakah kontrol masih efektif dan mencari ancaman baru, misalnya saat MartKita mulai memakai aplikasi kasir di HP. Alat pemantau bisa mendeteksi insiden secara otomatis."
        ],
        changed: [["+", "Ancaman baru masuk siklus"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "Respons", title: "Rencana respons insiden",
        text: [
          "**Rencana respons insiden** menjelaskan tindakan saat insiden terjadi: **pembagian tanggung jawab**, **rencana komunikasi**, serta langkah **penahanan** (*containment*) dan **penyelesaian**.",
          "Rencana disusun dengan menganalisis insiden yang mungkin terjadi, lalu terus **dievaluasi dan diperbarui** setelah setiap kejadian."
        ],
        changed: [["+", "Deteksi → tim → komunikasi → penahanan → penyelesaian"]],
        frames: steps[6]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Manajemen risiko adalah siklus: identifikasi, nilai, kendalikan, pantau. Hasilnya adalah prioritas yang masuk akal untuk anggaran yang terbatas."],
        bullets: [
          "Identifikasi risiko bersama stakeholder, catat dan kelompokkan.",
          "Kualitatif (tinggi/sedang/rendah) vs kuantitatif (dampak × kerentanan).",
          "Avoidance, mitigation, transference, acceptance.",
          "Pemantauan berkelanjutan untuk ancaman baru.",
          "Rencana respons insiden: peran, komunikasi, penahanan, penyelesaian."
        ],
        quiz: [
          { q: "Membeli asuransi untuk kerugian akibat banjir termasuk strategi…", options: ["Avoidance", "Mitigation", "Transference", "Acceptance"], answer: 2, why: "Risiko dialihkan ke pihak lain (perusahaan asuransi)." },
          { q: "Risiko A: dampak 8, kerentanan 0,5. Risiko B: dampak 5, kerentanan 0,9. Mana yang lebih tinggi?", options: ["A (4,0)", "B (4,5)", "Sama", "Tidak bisa dihitung"], answer: 1, why: "8 × 0,5 = 4,0; 5 × 0,9 = 4,5." },
          { q: "Langkah pertama dalam proses manajemen risiko adalah…", options: ["Kontrol", "Penilaian", "Identifikasi", "Respons insiden"], answer: 2, why: "Slide: risk identification is the first step." }
        ],
        changed: [],
        frames: steps[7]
      }
    ],
    next: "Pelajaran berikutnya: **Lapisan Keamanan**, yaitu fisik, jaringan, aplikasi, data, dan pengguna."
  });
})();
