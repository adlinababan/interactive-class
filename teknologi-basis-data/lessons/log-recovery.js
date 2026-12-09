/* Pelajaran: Log & Recovery — ARIES (Modul 12 · Sesi 12 · LO 2)
 * Mengikuti slide "Aborting a Transaction" (log untuk undo dan crash), "The Log", "Recovering From a Crash"
 * (Analysis, Redo, Undo), dan "Summary". Skenario crash (T1 transfer sudah commit, T2 bunga sedang berjalan,
 * halaman A sudah ditulis ke disk, halaman B belum) adalah ilustrasi; nilai awal A = B = 1000. Angka dihitung ulang dengan Python.
 */
(function () {
  const LOGROWS = [
    [1, "T1", "update", "A", 1000, 1100, "–"],
    [2, "T1", "update", "B", 1000, 900, 1],
    [3, "T1", "commit", "", "", "", 2],
    [4, "T2", "update", "A", 1100, 1166, "–"]
  ];
  const log = (n, state, title) => ({ id: "log", type: "table", title: title || "Log (di disk)", cap: "dicatat sebelum halaman ditulis", cols: ["LSN", "Xact", "Jenis", "Objek", "Lama", "Baru", "prevLSN"], rows: LOGROWS.slice(0, n), state: state || {} });
  const buf = (a, b, dirty, state) => ({ id: "buf", type: "table", title: "Buffer pool (memori)", cols: ["Halaman", "Nilai", "Dirty?"], rows: a == null ? [["–", "–", "–"]] : [["A", a, dirty.A ? "ya" : "tidak"], ["B", b, dirty.B ? "ya" : "tidak"]], state: state || {} });
  const disk = (a, b, state) => ({ id: "disk", type: "table", title: "Halaman di disk", cols: ["Halaman", "Nilai"], rows: [["A", a], ["B", b]], state: state || {} });
  const xt = (rows, state) => ({ id: "xt", type: "table", title: "Hasil Analysis", cols: ["Jenis", "Isi"], rows, state: state || {} });

  // ---------- kode ----------
  const CODE = {
    run: [
      ["t1", "T1:  BEGIN   A=A+100,   B=B-100   COMMIT"],
      ["t2", "T2:  BEGIN   A=1.06*A,  ...       -- CRASH sebelum selesai"],
      ["", ""],
      ["l1", "-- Ti menulis objek  -> log: nilai lama dan nilai baru"],
      ["l2", "-- Ti commit / abort -> log: record commit / abort"],
      ["l3", "-- record log dirangkai per Xact id (prevLSN)"],
      ["wal", "-- WAL: record log harus ke disk SEBELUM halaman yang diubah"]
    ],
    aries: [
      ["t1", "T1:  BEGIN   A=A+100,   B=B-100   COMMIT"],
      ["t2", "T2:  BEGIN   A=1.06*A,  ...       -- CRASH"],
      ["", ""],
      ["an", "-- 1. Analysis: pindai log MAJU dari checkpoint terakhir:"],
      ["an", "--    Xact yang aktif saat crash + halaman dirty di buffer"],
      ["re", "-- 2. Redo    : ulangi update ke halaman dirty seperlunya"],
      ["un", "-- 3. Undo    : batalkan tulisan Xact yang aktif saat crash,"],
      ["un", "--              MUNDUR di log, pakai nilai lama"]
    ]
  };

  const metricsOf = (f) => ({ recs: f.recs, act: f.act, tot: f.dA + f.dB });
  const S = DBStory({ items: [], sql: "run", out: [], recs: 0, act: 0, dA: 1000, dB: 1000 }, metricsOf);
  const steps = [];
  const put = (o) => Object.assign(S.s, o);

  // ---------- 1 · isi log ----------
  put({ recs: 0, act: 1, items: [buf(1000, 1000, {}), disk(1000, 1000), log(0)] });
  S.snap({ line: "t1", note: "T1 (transfer) mulai. Halaman A dan B dibaca ke buffer", dur: 1900 });
  put({ recs: 1, items: [buf(1100, 1000, { A: 1 }, { 0: "hl" }), disk(1000, 1000), log(1, { 0: "new" })] });
  S.snap({ line: ["t1", "l1"], note: "T1 menulis A: log mencatat nilai lama 1000 dan nilai baru 1100", dur: 2200 });
  put({ recs: 2, items: [buf(1100, 900, { A: 1, B: 1 }, { 1: "hl" }), disk(1000, 1000), log(2, { 1: "new" })] });
  S.snap({ line: ["t1", "l3"], note: "T1 menulis B: record baru menunjuk record T1 sebelumnya (prevLSN 1)", dur: 2200 });
  put({ recs: 3, act: 0, items: [buf(1100, 900, { A: 1, B: 1 }), disk(1000, 1000), log(3, { 2: "ok" })], out: ["T1 COMMIT"] });
  S.snap({ line: ["t1", "l2"], note: "T1 commit: dicatat sebagai record commit", tone: "done", dur: 2100 });
  steps.push(S.take());

  // ---------- 2 · WAL ----------
  put({ recs: 3, act: 1, items: [buf(1166, 900, { A: 1, B: 1 }, { 0: "hl" }), disk(1000, 1000), log(3)] });
  S.snap({ line: "t2", note: "T2 (bunga) mulai dan mengubah A = 1166 di buffer", dur: 2000 });
  put({ recs: 4, items: [buf(1166, 900, { A: 1, B: 1 }, { 0: "hl" }), disk(1000, 1000), log(4, { 3: "new" })] });
  S.snap({ line: "wal", note: "Sebelum halaman A boleh ke disk, record log-nya (LSN 4) harus ke disk lebih dulu", dur: 2600 });
  put({ dA: 1166, items: [buf(1166, 900, { B: 1 }), disk(1166, 1000, { 0: "new" }), log(4)] });
  S.snap({ line: "wal", note: "Baru kemudian DBMS boleh menulis halaman A ke disk", tone: "done", dur: 2200 });
  steps.push(S.take());

  // ---------- 3 · crash ----------
  put({ items: [buf(null), disk(1166, 1000, { 0: "err", 1: "err" }), log(4)], out: ["T1 COMMIT", "!CRASH: isi buffer hilang"] });
  S.snap({ line: "t2", note: "CRASH! Isi buffer hilang. Disk: A punya ubahan T2 yang belum commit, B belum punya ubahan T1", tone: "alert", dur: 3000 });
  steps.push(S.take());

  // ---------- 4 · Analysis ----------
  S.s.sql = "aries";
  const anRows = [["T1", "sudah commit"], ["T2", "AKTIF saat crash → harus di-undo"], ["Halaman dirty", "A, B"]];
  put({ items: [disk(1166, 1000), log(4, { 0: "hl" }), xt([], {})], out: ["ARIES: Analysis"] });
  S.snap({ line: "an", note: "Fase 1: pindai log maju dari checkpoint terakhir (ilustrasi: sebelum LSN 1)", dur: 2200 });
  put({ items: [disk(1166, 1000), log(4, { 2: "ok" }), xt(anRows.slice(0, 1), { 0: "ok" })] });
  S.snap({ line: "an", note: "LSN 3: T1 punya record commit", dur: 1900 });
  put({ act: 1, items: [disk(1166, 1000), log(4, { 3: "err" }), xt(anRows.slice(0, 2), { 0: "ok", 1: "err" })] });
  S.snap({ line: "an", note: "LSN 4: T2 tidak pernah commit → T2 aktif saat crash", tone: "alert", dur: 2200 });
  put({ items: [disk(1166, 1000), log(4), xt(anRows, { 0: "ok", 1: "err", 2: "hl" })] });
  S.snap({ line: "an", note: "Halaman yang mungkin belum ada di disk (dirty): A dan B", dur: 2100 });
  steps.push(S.take());

  // ---------- 5 · Redo ----------
  const xtAll = xt(anRows, { 1: "err" });
  put({ out: ["ARIES: Analysis", "ARIES: Redo"], items: [disk(1166, 1000), log(4, { 0: "hl" }), xtAll] });
  S.snap({ line: "re", note: "Fase 2: ulangi update dari log agar semua yang tercatat benar-benar ada di disk", dur: 2300 });
  put({ items: [disk(1166, 1000, { 0: "hl" }), log(4, { 0: "hl" }), xtAll] });
  S.snap({ line: "re", note: "LSN 1 (A): halaman A di disk sudah memuat perubahan sampai LSN 4 → dilewati", dur: 2300 });
  put({ dB: 900, items: [disk(1166, 900, { 1: "ok" }), log(4, { 1: "hl" }), xtAll] });
  S.snap({ line: "re", note: "LSN 2 (B): perubahan ini belum ada di disk → redo, B = 900. Ubahan T1 kembali", tone: "done", dur: 2400 });
  put({ items: [disk(1166, 900, { 0: "hl" }), log(4, { 3: "hl" }), xtAll] });
  S.snap({ line: "re", note: "LSN 4 (A): sudah ada di disk → dilewati. A tetap 1166, termasuk ubahan T2", dur: 2300 });
  steps.push(S.take());

  // ---------- 6 · Undo ----------
  put({ out: ["ARIES: Analysis", "ARIES: Redo", "ARIES: Undo"], items: [disk(1166, 900), log(4, { 3: "err" }), xtAll] });
  S.snap({ line: "un", note: "Fase 3: batalkan tulisan T2, bergerak MUNDUR di log", dur: 2100 });
  put({ dA: 1100, act: 0, items: [disk(1100, 900, { 0: "ok", 1: "ok" }), log(4, { 3: "hl" }), xt([["T1", "sudah commit"], ["T2", "dibatalkan"], ["Halaman dirty", "A, B"]], { 1: "ok" })] });
  S.snap({ line: "un", note: "Undo LSN 4: A dikembalikan ke nilai lama 1100. Yang tersisa hanya efek T1", tone: "done", dur: 2600 });
  steps.push(S.take());

  // ---------- 7 · rangkuman ----------
  S.snap({ line: ["an", "re", "un"], note: "Keadaan konsisten: hanya efek transaksi yang sudah commit", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "log-recovery",
    renderer: "db",
    title: "Log & Recovery (ARIES)",
    subtitle: "DBMS mati mendadak di tengah transaksi. Ikuti bagaimana log yang ditulis lebih dulu (write-ahead) memungkinkan tiga fase ARIES mengembalikan database ke keadaan yang konsisten.",
    minutes: 20,
    level: "Menengah",
    lo: "LO 2",
    learn: [
      { text: "Isi log: nilai lama, nilai baru, commit/abort", at: 0 },
      { text: "Write-ahead logging (WAL)", at: 1 },
      { text: "Mengapa crash membuat disk tidak konsisten", at: 2 },
      { text: "Tiga fase ARIES: Analysis, Redo, Undo", at: 3 }
    ],
    metrics: [
      { key: "recs", label: "Record log", icon: "≡" },
      { key: "act", label: "Xact aktif", icon: "▶" },
      { key: "tot", label: "A + B di disk", icon: "Σ" }
    ],
    legend: [
      { color: "#f59e0b", label: "Sedang diproses" },
      { color: "#10b981", label: "Commit / pulih" },
      { color: "#e11d48", label: "Belum commit / rusak" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "TEKNIK", short: "Isi log", title: "Apa yang dicatat di log",
        text: [
          "Untuk membatalkan aksi transaksi yang abort, DBMS memelihara **log** yang mencatat setiap tulisan. Menurut slide, yang dicatat: saat Ti **menulis** objek, nilai **lama** dan nilai **baru**; saat Ti **commit/abort**, sebuah record yang menandainya.",
          "Record log **dirangkai per Xact id** (kolom prevLSN menunjuk record sebelumnya dari transaksi yang sama), sehingga mudah membatalkan satu transaksi tertentu. Log biasanya digandakan (*duplexed*) dan diarsipkan di penyimpanan yang stabil."
        ],
        callout: { type: "ANALOGI", text: "Seperti buku kas yang mencatat \"saldo sebelum\" dan \"saldo sesudah\" untuk setiap transaksi. Kalau ada yang salah, kita bisa menelusuri mundur dan mengembalikan saldo lama." },
        changed: [["+", "LSN 1–2: update T1"], ["+", "LSN 3: commit T1"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "WAL", title: "Write-ahead logging",
        text: [
          "T2 mulai dan mengubah A menjadi 1166. Perubahan ini terjadi di **buffer pool** (memori), belum di disk.",
          "Aturan penting di slide: **record log harus masuk ke disk sebelum halaman yang diubah**. Inilah *write-ahead logging* (WAL). Setelah LSN 4 aman di disk, barulah halaman A boleh ditulis ke disk. Semua urusan log, lock, dan deadlock ditangani DBMS secara otomatis."
        ],
        callout: { type: "IDE KUNCI", text: "Log lebih dulu, data kemudian. Dengan begitu, setiap perubahan di disk selalu punya catatan untuk dibatalkan atau diulang." },
        changed: [["+", "LSN 4: update T2"], ["~", "Disk A 1000 → 1166"]],
        frames: steps[1]
      },
      {
        kind: "KASUS", short: "Crash", title: "Kasus: crash",
        text: [
          "Listrik padam. Isi **buffer pool hilang**, sedangkan disk dan log di disk tetap ada.",
          "Disk kini tidak konsisten (skenario ilustrasi): A = 1166 berisi ubahan **T2 yang belum commit**, sedangkan B = 1000 **belum berisi ubahan T1** yang sudah commit (halaman B belum sempat ditulis). Total di disk 2166."
        ],
        changed: [["-", "Isi buffer pool"], ["+", "Disk: A = 1166, B = 1000"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Analysis", title: "ARIES fase 1: Analysis",
        text: [
          "Algoritma recovery **ARIES** punya tiga fase. **Analysis**: pindai log **maju** dari *checkpoint* terakhir untuk menemukan semua Xact yang **aktif** saat crash dan semua halaman **dirty** di buffer pool saat crash.",
          "Hasilnya: T1 punya record commit, sedangkan T2 tidak, jadi T2 aktif saat crash dan harus dibatalkan. Halaman dirty: A dan B."
        ],
        changed: [["+", "T1: commit"], ["+", "T2: aktif → undo"], ["+", "Halaman dirty: A, B"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Redo", title: "ARIES fase 2: Redo",
        text: [
          "**Redo**: ulangi update ke halaman dirty **seperlunya**, untuk memastikan semua update yang tercatat di log benar-benar terlaksana dan tertulis ke disk.",
          "Untuk setiap record update, DBMS memeriksa apakah perubahannya sudah ada di halaman disk. Halaman A sudah memuat perubahan sampai LSN 4, jadi LSN 1 dan 4 dilewati. Perubahan LSN 2 belum ada, jadi B diulang menjadi 900 dan ubahan T1 yang hilang kembali.",
          "Perhatikan: redo memulihkan keadaan persis saat crash, **termasuk** ubahan T2 yang belum commit (A = 1166). Pembatalannya urusan fase berikutnya."
        ],
        changed: [["~", "Disk B 1000 → 900 (redo LSN 2)"], ["~", "LSN 1 dan 4 dilewati"]],
        frames: steps[4]
      },
      {
        kind: "SOLUSI", short: "Undo", title: "ARIES fase 3: Undo",
        text: [
          "**Undo**: tulisan semua Xact yang aktif saat crash dibatalkan dengan mengembalikan **nilai lama** dari record log-nya, bergerak **mundur** di log.",
          "LSN 4 dibatalkan: A kembali ke 1100. Hasil akhir A = 1100 dan B = 900, total 2000: hanya efek T1 yang sudah commit. Slide juga mengingatkan, perlu kehati-hatian jika crash terjadi lagi di tengah proses recovery."
        ],
        changed: [["~", "Disk A 1166 → 1100"], ["~", "A + B di disk 2166 → 2000"]],
        frames: steps[5]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Kendali konkurensi dan recovery adalah dua fungsi terpenting yang disediakan DBMS."],
        bullets: [
          "Pengguna tidak perlu memikirkan konkurensi: DBMS menyisipkan lock/unlock dan mengatur urutan aksi agar setara dengan eksekusi satu per satu.",
          "Log mencatat nilai lama dan baru setiap tulisan, serta commit/abort, dirangkai per Xact id.",
          "Write-ahead logging: record log ke disk sebelum halaman yang diubah.",
          "WAL dipakai untuk undo transaksi yang abort dan memulihkan sistem setelah crash.",
          "ARIES: Analysis (maju), Redo (ulangi), Undo (mundur). Keadaan konsisten = hanya efek transaksi yang commit."
        ],
        quiz: [
          { q: "Menurut aturan WAL, mana yang harus ditulis ke disk lebih dulu?", options: ["Halaman data yang diubah", "Record log perubahan itu", "Keduanya bersamaan", "Tidak ada aturan"], answer: 1, why: "Log record must go to disk before the changed page." },
          { q: "Fase ARIES yang menentukan transaksi mana yang aktif saat crash adalah…", options: ["Analysis", "Redo", "Undo", "Checkpoint"], answer: 0, why: "Analysis memindai log maju dari checkpoint terakhir." },
          { q: "Setelah recovery, A = 1100 dan B = 900. Mengapa ubahan T2 tidak ada?", options: ["T2 belum commit saat crash, jadi di-undo", "Redo melewatkan T2", "Log T2 hilang", "T2 di-abort sebelum crash"], answer: 0, why: "Keadaan konsisten hanya memuat efek transaksi yang sudah commit." }
        ],
        changed: [],
        frames: steps[6]
      }
    ],
    next: "Modul Overview of Transaction Management selesai. Latihan dari slide: apa itu *application transactions*, dan bagaimana menangani transaksi untuk *checked exceptions*?"
  });
})();
