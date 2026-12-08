/* Pelajaran: Konsep Keamanan Sistem (Modul 12 · Sesi 23–24 · Bab 13 · LO 4)
 * Mengikuti slide "System Security (1–5 of 5)": segitiga CIA, ancaman dan kerentanan, program manajemen kerentanan,
 * kebijakan dan prosedur, framework (ISO/IEC 27000, NIST CSF, PCI DSS) dengan gap analysis, serta dampak hukum
 * dan reputasi; dan Knowledge Check 13-1. Kasus: MartKita (sama dengan pelajaran APSI sebelumnya).
 * Angka downtime dihitung dari persentase uptime; skor gap analysis adalah ilustrasi.
 * Kewajiban pemberitahuan 3 × 24 jam: UU No. 27 Tahun 2022 (Pelindungan Data Pribadi) Pasal 46 ayat (1).
 */
(function () {
  const S = NetStory({ nodes: [], edges: [], zones: [], flows: [] });
  const steps = [];
  const HOURS = 365 * 24;
  const downtime = (pct) => { const h = HOURS * (1 - pct / 100); return h >= 1 ? h.toFixed(h < 10 ? 2 : 1).replace(".", ",") + " jam" : Math.round(h * 60) + " menit"; };
  const M = (c, i, a, v) => ({ c, i, a, v });

  S.s.zones = [{ id: "mk", label: "SISTEM MARTKITA", u0: -3.2, v0: -3.6, u1: 5.6, v1: 4.2, theme: "blue" }];
  S.s.nodes = [
    { id: "srv", kind: "server", label: "Server MartKita", u: 1.0, v: 0.0 },
    { id: "db", kind: "db", label: "Data member", sub: "12.000 pelanggan", u: 4.0, v: -1.8 },
    { id: "price", kind: "db", label: "Daftar harga", sub: "Beras 5 kg: Rp 75.000", u: 4.2, v: 2.2 },
    { id: "pos", kind: "pc", label: "Kasir", u: -1.6, v: 2.6 },
    { id: "shop", kind: "app", label: "Toko online", u: -1.6, v: -2.2 },
    { id: "adm", kind: "laptop", label: "Admin (berhak)", u: 1.2, v: 3.6 }
  ];
  S.s.edges = [{ a: "srv", b: "db" }, { a: "srv", b: "price" }, { a: "pos", b: "srv" }, { a: "shop", b: "srv" }, { a: "adm", b: "srv" }];

  // 1 — MASALAH: apa arti "aman"?
  S.snap({ note: "MartKita menyimpan data 12.000 member, harga, dan transaksi. Apa arti \"aman\"?", tone: "keep", metrics: M("—", "—", "—", 0), dur: 2600 });
  steps.push(S.take());

  // 2 — Confidentiality
  S.s.nodes.push({ id: "atk", kind: "laptop", theme: "rose", label: "Orang luar", u: -6.2, v: -0.6 });
  S.s.edges.push({ a: "atk", b: "srv", kind: "wan" });
  S.snap({ note: "Orang luar mencoba membaca data member", tone: "alert", flows: [{ path: ["atk", "srv"], kind: "req", dur: 1.1 }], metrics: M("—", "—", "—", 0), dur: 1900 });
  S.set("atk", { state: "err", sub: "akses ditolak", subTone: "err" });
  S.snap({ note: "Ditolak: tidak berhak", tone: "keep", flows: [{ path: ["srv", "atk"], kind: "err", dur: 1 }], metrics: M("terjaga", "—", "—", 0), dur: 1700 });
  S.set("adm", { state: "ok", sub: "login berhasil", subTone: "ok" });
  S.snap({ note: "Admin yang berhak bisa membaca: itulah confidentiality", tone: "done", flows: [{ path: ["adm", "srv", "db"], kind: "req", dur: 1.2 }, { path: ["db", "srv", "adm"], kind: "res", dur: 1.2, delay: 0.7 }], metrics: M("terjaga", "—", "—", 0), dur: 2300 });
  steps.push(S.take());

  // 3 — Integrity
  S.set("adm", { state: null, sub: null });
  S.set("atk", { state: null, sub: null });
  S.set("price", { sub: "Beras 5 kg: Rp 7.500", subTone: "err", state: "err" });
  S.snap({ note: "Harga diubah diam-diam: Rp 75.000 → Rp 7.500", tone: "alert", flows: [{ path: ["shop", "srv", "price"], kind: "err", dur: 1.4 }], metrics: M("terjaga", "rusak", "—", 0), dur: 2400 });
  S.set("price", { sub: "dipulihkan: Rp 75.000", subTone: "ok", state: "ok" });
  S.snap({ note: "Perubahan tanpa izin terdeteksi dan dipulihkan: itulah integrity", tone: "done", metrics: M("terjaga", "terjaga", "—", 0), dur: 2300 });
  steps.push(S.take());

  // 4 — Availability
  S.set("price", { state: null, sub: "Beras 5 kg: Rp 75.000", subTone: null });
  S.set("srv", { state: "err", sub: "mati", subTone: "err" });
  S.set("pos", { sub: "tidak bisa transaksi", subTone: "err" });
  S.set("shop", { sub: "tidak bisa diakses", subTone: "err" });
  S.snap({ note: "Data aman dan benar, tapi server mati: tidak berguna", tone: "alert", flows: [{ path: ["pos", "srv"], kind: "err", dur: 1 }, { path: ["shop", "srv"], kind: "err", dur: 1, delay: 0.3 }], metrics: M("terjaga", "terjaga", "terganggu", 0), dur: 2400 });
  S.set("srv", { state: "ok", sub: "uptime 99,9%", subTone: "ok" });
  S.set("pos", { sub: null, subTone: null });
  S.set("shop", { sub: null, subTone: null });
  S.snap({
    note: "Availability: tersedia saat dibutuhkan. 99,9% pun masih " + downtime(99.9) + " mati per tahun", tone: "done", metrics: M("terjaga", "terjaga", "99,9%", 0), dur: 2600,
    card: { type: "table", at: "right", title: "Uptime → waktu mati per tahun", cols: ["Uptime", "Mati per tahun"], rows: [["99%", downtime(99)], ["99,9%", downtime(99.9)], ["99,99%", downtime(99.99)]], hl: { row: 1 }, foot: "Dihitung dari 365 × 24 = 8.760 jam." }
  });
  steps.push(S.take());

  // 5 — ancaman dan kerentanan
  S.set("srv", { state: "hl", sub: "versi lama, belum di-patch", subTone: "warn" });
  S.set("atk", { sub: "mencari celah", subTone: "warn" });
  S.snap({ note: "Kerentanan (celah) + ancaman (pihak yang bisa memanfaatkannya) = risiko", tone: "alert", flows: [{ path: ["atk", "srv"], kind: "req", dur: 1.2, count: 2 }], metrics: M("terancam", "terjaga", "99,9%", 1), dur: 2600 });
  S.s.nodes.push({ id: "scan", kind: "app", theme: "teal", label: "Pemindai kerentanan", u: -1.4, v: 0.4, sparkle: true });
  S.s.edges.push({ a: "scan", b: "srv", kind: "logic" });
  S.snap({ note: "Program manajemen kerentanan: pindai berkala…", flows: [{ path: ["scan", "srv"], kind: "data", dur: 1 }], metrics: M("terancam", "terjaga", "99,9%", 1), dur: 1800 });
  S.set("srv", { state: "ok", sub: "patch terpasang", subTone: "ok" });
  S.set("atk", { state: "err", sub: "celah tertutup", subTone: "err" });
  S.snap({ note: "…pasang patch tepat waktu, lalu pantau aktivitas mencurigakan terus-menerus", tone: "done", flows: [{ path: ["atk", "srv"], kind: "err", dur: 1 }], metrics: M("terjaga", "terjaga", "99,9%", 0), dur: 2400 });
  steps.push(S.take());

  // 6 — kebijakan dan prosedur
  S.set("atk", { state: null, sub: null });
  S.set("srv", { state: null, sub: null });
  S.snap({
    note: "Kebijakan menjawab \"apa\"; prosedur menjawab \"bagaimana\"", metrics: M("terjaga", "terjaga", "99,9%", 0), dur: 2400,
    card: { type: "table", at: "right", title: "Kebijakan vs prosedur MartKita", cols: ["Kebijakan (apa)", "Prosedur (langkah)"], rows: [
      ["Kata sandi minimal 12 karakter, diganti bila bocor", "Cara membuat, menyimpan, dan mereset kata sandi"],
      ["Data member hanya untuk staf yang berwenang", "Cara mengajukan dan mencabut hak akses"],
      ["Insiden dilaporkan dalam 1 jam", "Siapa dihubungi, isi laporan, langkah penahanan"]],
      foot: "Kebijakan ditinjau berkala; prosedur menerjemahkannya menjadi langkah yang bisa dikerjakan." }
  });
  steps.push(S.take());

  // 7 — framework dan gap analysis
  const GAP = [["Kebijakan", 4, 5], ["Kontrol akses", 2, 5], ["Backup", 3, 5], ["Respons insiden", 1, 5]];
  S.snap({
    note: "Framework memberi daftar praktik baik; gap analysis mengukur selisihnya", metrics: M("terjaga", "terjaga", "99,9%", 0), dur: 2600,
    card: { type: "table", at: "right", title: "Gap analysis MartKita (skala 0–5, ilustrasi)", cols: ["Area", "Saat ini", "Standar", "Gap"], rows: GAP.map(([a, now, std]) => [a, String(now), String(std), String(std - now)]), hl: { row: 3, col: 3 },
      foot: "Contoh framework: **ISO/IEC 27000**, **NIST Cybersecurity Framework**, dan **PCI DSS** (wajib bila menyimpan/memproses kartu pembayaran)." }
  });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 8 — KASUS: kebocoran data
  S.set("db", { state: "err", sub: "12.000 data bocor", subTone: "err" });
  S.set("atk", { state: "hl", sub: "menjual data", subTone: "err" });
  S.snap({ note: "Kasus: data member bocor. Dampaknya hukum dan reputasi, bukan hanya teknis", tone: "alert", flows: [{ path: ["db", "srv", "atk"], kind: "err", dur: 1.6 }], metrics: M("bocor", "terjaga", "99,9%", 1), dur: 2600 });
  S.s.nodes.push({ id: "cust", kind: "phone", label: "Pelanggan", u: 8.4, v: -1.6, sparkle: true }, { id: "reg", kind: "box", theme: "violet", label: "Regulator", u: 8.4, v: 2.0, sparkle: true });
  S.s.edges.push({ a: "srv", b: "cust", kind: "logic" }, { a: "srv", b: "reg", kind: "logic" });
  S.set("db", { state: "hl", sub: "ditutup & diaudit", subTone: "warn" });
  S.snap({ note: "Beri tahu pelanggan dan regulator dengan jelas: di Indonesia paling lambat 3 × 24 jam (UU PDP Pasal 46)", tone: "keep", flows: [{ path: ["srv", "cust"], kind: "data", dur: 1.2 }, { path: ["srv", "reg"], kind: "data", dur: 1.2, delay: 0.3 }], metrics: M("pemulihan", "terjaga", "99,9%", 1), dur: 2800 });
  S.set("db", { state: "ok", sub: "celah diperbaiki", subTone: "ok" });
  S.set("atk", { state: "err", sub: "akses diputus", subTone: "err" });
  S.snap({ note: "Ambil tindakan korektif, lalu terbuka tentang langkah perbaikannya", tone: "done", metrics: M("terjaga", "terjaga", "99,9%", 0), dur: 2400 });
  steps.push(S.take());

  // 9 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({
    note: null, metrics: M("terjaga", "terjaga", "99,9%", 0), dur: 900,
    card: { type: "table", at: "center", title: "Segitiga CIA", cols: ["Prinsip", "Artinya", "Contoh gangguan di MartKita"], rows: [
      ["Confidentiality", "Hanya yang berhak yang bisa melihat", "Orang luar membaca data member"],
      ["Integrity", "Data akurat dan tidak diubah tanpa izin", "Harga beras diubah menjadi Rp 7.500"],
      ["Availability", "Tersedia saat dibutuhkan", "Server mati, kasir tidak bisa transaksi"]],
      foot: "Knowledge Check 13-1: tiga prinsip dasar keamanan sistem adalah **confidentiality, integrity, availability**." }
  });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "konsep-keamanan",
    renderer: "net",
    title: "Konsep Keamanan: Segitiga CIA",
    subtitle: "Data MartKita bisa dibaca orang yang salah, diubah diam-diam, atau tidak bisa diakses sama sekali. Tiga masalah itu adalah inti keamanan sistem.",
    minutes: 13,
    level: "Pemula",
    lo: "LO 4",
    learn: [
      { text: "Confidentiality, integrity, availability", at: 1 },
      { text: "Ancaman, kerentanan, dan manajemen kerentanan", at: 4 },
      { text: "Kebijakan vs prosedur keamanan", at: 5 },
      { text: "Framework ISO/IEC 27000, NIST CSF, PCI DSS dan gap analysis", at: 6 },
      { text: "Dampak hukum dan reputasi saat terjadi kebocoran", at: 7 }
    ],
    metrics: [
      { key: "c", label: "Confidentiality", icon: "C" },
      { key: "i", label: "Integrity", icon: "I" },
      { key: "a", label: "Availability", icon: "A" },
      { key: "v", label: "Celah terbuka", icon: "!", total: true }
    ],
    legend: [
      { color: "#6366f1", round: true, label: "Permintaan" },
      { color: "#10b981", round: true, label: "Data / jawaban" },
      { color: "#e11d48", round: true, label: "Ditolak / serangan" }
    ],
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Aman itu apa?", title: "Apa arti \"aman\"?",
        text: [
          "MartKita menyimpan data 12.000 member, daftar harga, dan transaksi kasir serta toko online. Pertanyaannya: kapan sistem ini bisa disebut **aman**?",
          "Slide menjawab dengan **segitiga CIA**: tiga sifat yang harus dijaga sekaligus, lalu dituangkan ke dalam **kebijakan keamanan** (*security policy*)."
        ],
        changed: [["+", "Sistem MartKita"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Confidentiality", title: "Confidentiality: hanya yang berhak",
        text: [
          "**Confidentiality** (kerahasiaan) memastikan informasi sensitif hanya bisa dilihat oleh orang yang **berwenang**.",
          "Orang luar yang mencoba membaca data member ditolak, sedangkan admin yang berhak bisa membacanya."
        ],
        callout: { type: "ANALOGI", text: "Seperti rapor siswa: wali kelas dan orang tua boleh melihat, siswa lain tidak." },
        changed: [["+", "Akses orang luar ditolak"], ["+", "Admin berhak membaca"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Integrity", title: "Integrity: data tetap benar",
        text: [
          "**Integrity** (integritas) memastikan informasi **akurat dan tidak diubah** tanpa izin.",
          "Harga beras 5 kg diubah diam-diam dari Rp 75.000 menjadi Rp 7.500. Data itu tidak bocor, tetapi **salah**, dan kerugiannya nyata. Perubahan seperti ini harus bisa dideteksi dan dipulihkan."
        ],
        changed: [["~", "Harga Rp 75.000 → Rp 7.500 → dipulihkan"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Availability", title: "Availability: ada saat dibutuhkan",
        text: [
          "**Availability** (ketersediaan) menjamin informasi dan sumber daya **bisa diakses pengguna yang berhak saat dibutuhkan**. Data yang rahasia dan benar tidak berguna bila servernya mati.",
          "Ketersediaan biasa dinyatakan dengan uptime. 99,9% terdengar tinggi, tetapi masih berarti sekitar **" + downtime(99.9) + " mati per tahun**."
        ],
        changed: [["+", "Tabel uptime → waktu mati"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Ancaman", title: "Ancaman dan kerentanan",
        text: [
          "**Kerentanan** (*vulnerability*) adalah celah, misalnya server versi lama yang belum di-*patch*. **Ancaman** (*threat*) adalah pihak atau kejadian yang bisa memanfaatkan celah itu. Identifikasi ancaman berarti menganalisis sistem untuk menemukan celah sebelum dimanfaatkan.",
          "Slide menyarankan **program manajemen kerentanan**: pemindaian berkala, pemasangan patch tepat waktu, dan pemantauan terus-menerus."
        ],
        changed: [["+", "Pemindai kerentanan"], ["~", "Celah terbuka 1 → 0"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "Kebijakan", title: "Kebijakan dan prosedur",
        text: [
          "**Kebijakan keamanan** (*security policy*) disusun berdasarkan pemahaman tentang lingkungan kerja organisasi, lalu ditinjau dan diperbarui secara berkala.",
          "**Prosedur** menerjemahkan kebijakan menjadi langkah yang bisa dikerjakan: cara menerapkan kontrol, menilai risiko, dan menangani insiden."
        ],
        changed: [["+", "Tabel kebijakan vs prosedur"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "Framework", title: "Framework dan gap analysis",
        text: [
          "**Framework** dan **standar** keamanan membentuk postur keamanan organisasi. Contoh dari slide: **ISO/IEC 27000**, **NIST Cybersecurity Framework**, dan **PCI DSS**.",
          "Penerapannya biasanya dimulai dengan **gap analysis**: membandingkan praktik saat ini dengan rekomendasi standar. Di contoh ini, selisih terbesar MartKita ada pada respons insiden."
        ],
        changed: [["+", "Gap analysis 4 area"]],
        frames: steps[6]
      },
      {
        kind: "KASUS", short: "Kebocoran", title: "Kasus: data member bocor",
        text: [
          "Saat kebocoran terjadi, dampaknya bukan hanya teknis tetapi juga **hukum dan reputasi**. Slide menyebut tiga hal: **komunikasi yang jelas** kepada pihak terdampak dan regulator, **tindakan korektif** agar tidak terulang, dan **transparansi** tentang langkah perbaikan.",
          "Di Indonesia, UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (Pasal 46) mewajibkan pemberitahuan tertulis kepada pemilik data dan lembaga **paling lambat 3 × 24 jam**."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Penanganan yang terbuka dan cepat sering menentukan apakah pelanggan tetap percaya setelah insiden." },
        changed: [["+", "Pemberitahuan ke pelanggan & regulator"], ["+", "Tindakan korektif"]],
        frames: steps[7]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Keamanan sistem menjaga tiga hal sekaligus (confidentiality, integrity, availability) dan diwujudkan lewat kebijakan, prosedur, serta framework."],
        bullets: [
          "Confidentiality: hanya yang berhak. Integrity: akurat, tidak diubah tanpa izin. Availability: ada saat dibutuhkan.",
          "Kerentanan + ancaman = risiko; tutup dengan pemindaian, patch, dan pemantauan.",
          "Kebijakan = apa; prosedur = bagaimana.",
          "Framework: ISO/IEC 27000, NIST CSF, PCI DSS; mulai dengan gap analysis.",
          "Saat kebocoran: komunikasi, tindakan korektif, transparansi (UU PDP: 3 × 24 jam)."
        ],
        quiz: [
          { q: "Harga barang diubah tanpa izin. Prinsip CIA yang dilanggar adalah…", options: ["Confidentiality", "Integrity", "Availability", "Tidak ada"], answer: 1, why: "Integrity menjamin data akurat dan tidak diubah tanpa izin." },
          { q: "Server toko online tidak bisa diakses saat promo. Prinsip yang terganggu…", options: ["Confidentiality", "Integrity", "Availability", "Authentication"], answer: 2, why: "Availability: tersedia saat dibutuhkan pengguna yang berhak." },
          { q: "Langkah awal menerapkan framework seperti ISO/IEC 27000 biasanya…", options: ["Membeli firewall", "Gap analysis", "Menghapus semua data lama", "Pentest"], answer: 1, why: "Gap analysis menunjukkan di mana praktik saat ini belum memenuhi standar." }
        ],
        changed: [],
        frames: steps[8]
      }
    ],
    next: "Pelajaran berikutnya: **Penyerang & Jenis Serangan**, yaitu siapa yang menyerang, apa motifnya, dan bagaimana serangannya bekerja."
  });
})();
