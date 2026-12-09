/* Pelajaran: Transaksi, Konkurensi & Schedule (Modul 12 · Sesi 12 · LO 2)
 * Mengikuti slide "Overview of Transaction Management": Transactions, Concurrency in a DBMS, Atomicity of Transactions,
 * Example (T1 transfer $100 dari B ke A, T2 bunga 6%), Example (Contd.) dua schedule, dan Scheduling Transactions.
 * Slide tidak memberi nilai awal A dan B; nilai A = B = 1000 adalah ilustrasi. Semua hasil dihitung ulang dengan Python.
 */
(function () {
  const A0 = 1000, B0 = 1000;
  const db = (a, b, state, title) => ({ id: "db", type: "table", title: title || "Database", cap: "nilai awal ilustrasi: 1000", cols: ["Objek", "Nilai"], rows: [["A", a], ["B", b]], state: state || {} });
  const total = (a, b, tone) => ({ id: "tot", type: "badge", title: "A + B", value: a + b, tone });
  const sched = (title, acts, upto, cur, cap) => ({ id: "sc", type: "sched", title, cap, rows: ["T1", "T2"], acts, upto, cur });
  const a1 = (t, tone) => ({ r: 0, t, tone }), a2 = (t, tone) => ({ r: 1, t, tone });

  // ---------- kode (notasi slide) ----------
  const T1 = ["t1", "T1:  BEGIN   A=A+100,   B=B-100   END"];
  const T2 = ["t2", "T2:  BEGIN   A=1.06*A,  B=1.06*B  END"];
  const CODE = {
    t1: [["", "-- program pengguna (transfer $100 dari B ke A)"], T1, ["", ""], ["", "-- yang dilihat DBMS: urutan read dan write"], ["rw", "T1:  R(A), W(A), R(B), W(B)"]],
    both: [T1, T2, ["", ""], ["", "-- DBMS menyelang-nyeling (interleave) aksi keduanya"], ["rw1", "T1:  R(A), W(A),             R(B), W(B)"], ["rw2", "T2:              R(A), W(A),             R(B), W(B)"]],
    abort: [["", "-- T1 berhenti di tengah jalan"], ["t1", "T1:  BEGIN   A=A+100,   ...   ABORT"]],
    ex: [T1, T2, ["", ""], ["", "-- T1: transfer $100 dari rekening B ke rekening A"], ["", "-- T2: bunga 6% untuk kedua rekening"]],
    s1: [["", "-- schedule 1 (slide: \"This is OK\")"], ["s1a", "T1:  A=A+100,              B=B-100"], ["s1b", "T2:            A=1.06*A,            B=1.06*B"]],
    s2: [["", "-- schedule 2 (slide: \"But what about\")"], ["s2a", "T1:  A=A+100,                         B=B-100"], ["s2b", "T2:            A=1.06*A,  B=1.06*B"], ["", ""],
      ["", "-- pandangan DBMS atas schedule 2"], ["v1", "T1:  R(A), W(A),                         R(B), W(B)"], ["v2", "T2:              R(A), W(A), R(B), W(B)"]],
    def: [["d1", "-- Serial schedule      : aksi transaksi tidak diselang-seling"], ["d2", "-- Equivalent schedules : efek keduanya identik untuk keadaan DB apa pun"], ["d3", "-- Serializable schedule: ekuivalen dengan suatu eksekusi serial"]]
  };

  const metricsOf = (f) => ({ A: f.vA, B: f.vB, tot: f.vA == null ? undefined : f.vA + f.vB });
  const S = DBStory({ items: [], sql: "t1", out: [], vA: A0, vB: B0 }, metricsOf);
  const steps = [];
  const set = (a, b, items, extra) => { S.s.vA = a; S.s.vB = b; S.s.items = items; Object.assign(S.s, extra || {}); };

  // ---------- 1 · Transaksi ----------
  const RW1 = [a1("R(A)"), a1("W(A)"), a1("R(B)"), a1("W(B)")];
  set(A0, B0, [db(A0, B0)]);
  S.snap({ line: "t1", note: "Program pengguna: transfer $100 dari B ke A", dur: 2000 });
  S.s.items = [db(A0, B0), { id: "sc", type: "sched", title: "Pandangan DBMS", cap: "transaksi = urutan read & write", rows: ["T1"], acts: RW1, upto: 4 }];
  S.snap({ line: "rw", note: "DBMS hanya peduli data apa yang DIBACA dan DITULIS: R(A), W(A), R(B), W(B)", dur: 2600 });
  steps.push(S.take());

  // ---------- 2 · Konkurensi ----------
  S.s.sql = "both";
  const IL = [a1("R(A)"), a1("W(A)"), a2("R(A)"), a2("W(A)"), a1("R(B)"), a1("W(B)"), a2("R(B)"), a2("W(B)")];
  S.s.items = [db(A0, B0), sched("Interleaving oleh DBMS", IL, 0)];
  S.snap({ line: ["t1", "t2"], note: "Dua pengguna mengirim transaksi pada saat yang sama", dur: 1900 });
  S.s.items = [db(A0, B0), sched("Interleaving oleh DBMS", IL, 8)];
  S.snap({ line: ["rw1", "rw2"], note: "DBMS menyelang-nyeling aksi T1 dan T2 agar CPU tetap sibuk saat menunggu disk", dur: 2800 });
  steps.push(S.take());

  // ---------- 3 · Atomicity ----------
  S.s.sql = "abort";
  const AB = [a1("R(A)"), a1("W(A)"), a1("Abort", "err")];
  const logT = (rows, state) => ({ id: "log", type: "table", title: "Log DBMS", cols: ["Xact", "Aksi", "Objek", "Lama", "Baru"], rows, state });
  set(A0, B0, [db(A0, B0), { id: "sc", type: "sched", title: "T1", rows: ["T1"], acts: AB, upto: 2 }, logT([])]);
  S.snap({ line: "t1", note: "T1 mulai: A = A + 100", dur: 1500 });
  set(1100, B0, [db(1100, B0, { 0: "hl" }), { id: "sc", type: "sched", title: "T1", rows: ["T1"], acts: AB, upto: 2, cur: 1 }, logT([["T1", "W", "A", 1000, 1100]], { 0: "new" })]);
  S.snap({ line: "t1", note: "Setiap tulisan dicatat di log: nilai lama 1000 dan nilai baru 1100", dur: 2400 });
  set(1100, B0, [db(1100, B0, { 0: "hl" }), { id: "sc", type: "sched", title: "T1", rows: ["T1"], acts: AB, upto: 3, cur: 2 }, logT([["T1", "W", "A", 1000, 1100]])], { out: ["!T1 ABORT"] });
  S.snap({ line: "t1", note: "T1 dibatalkan (abort) sebelum sempat mengurangi B", tone: "alert", dur: 2200 });
  set(A0, B0, [db(A0, B0, { 0: "ok" }), { id: "sc", type: "sched", title: "T1", rows: ["T1"], acts: AB, upto: 3 }, logT([["T1", "W", "A", 1000, 1100]], { 0: "hl" })], { out: ["!T1 ABORT", "undo: A dikembalikan ke 1000 (nilai lama dari log)"] });
  S.snap({ line: "t1", note: "Atomic: semua aksi T1 dibatalkan memakai nilai lama di log. Seolah T1 tidak pernah jalan", tone: "done", dur: 2800 });
  steps.push(S.take());

  // ---------- 4 · Contoh: serial T1 lalu T2 ----------
  S.s.sql = "ex";
  S.s.out = [];
  const SER = [a1("A=A+100"), a1("B=B-100"), a2("A=1.06*A"), a2("B=1.06*B")];
  const run = (acts, title, vals, cap) => vals.forEach(([a, b, hl, note, tone], i) => {
    set(a, b, [db(a, b, hl), sched(title, acts, i + 1, i, cap), total(a, b, tone === "alert" ? "bad" : tone === "done" ? "ok" : undefined)]);
    S.snap({ line: acts[i].r ? "t2" : "t1", note, tone, dur: 1700 });
  });
  set(A0, B0, [db(A0, B0), sched("Serial: T1 lalu T2", SER, 0), total(A0, B0)]);
  S.snap({ line: ["t1", "t2"], note: "T1 memindahkan $100 dari B ke A; T2 memberi bunga 6% ke kedua rekening", dur: 2300 });
  run(SER, "Serial: T1 lalu T2", [
    [1100, 1000, { 0: "hl" }, "T1: A = 1000 + 100 = 1100"],
    [1100, 900, { 1: "hl" }, "T1: B = 1000 − 100 = 900"],
    [1166, 900, { 0: "hl" }, "T2: A = 1,06 × 1100 = 1166"],
    [1166, 954, { 1: "hl" }, "T2: B = 1,06 × 900 = 954. Total 2120", "done"]
  ]);
  steps.push(S.take());

  // ---------- 5 · urutan sebaliknya ----------
  const SER2 = [a2("A=1.06*A"), a2("B=1.06*B"), a1("A=A+100"), a1("B=B-100")];
  set(A0, B0, [db(A0, B0), sched("Serial: T2 lalu T1", SER2, 0), total(A0, B0)]);
  S.snap({ line: ["t1", "t2"], note: "Tidak ada jaminan T1 jalan lebih dulu. Bagaimana jika T2 dulu?", dur: 2000 });
  run(SER2, "Serial: T2 lalu T1", [
    [1060, 1000, { 0: "hl" }, "T2: A = 1,06 × 1000 = 1060"],
    [1060, 1060, { 1: "hl" }, "T2: B = 1,06 × 1000 = 1060"],
    [1160, 1060, { 0: "hl" }, "T1: A = 1060 + 100 = 1160"],
    [1160, 960, { 1: "hl" }, "T1: B = 1060 − 100 = 960. Total tetap 2120", "done"]
  ]);
  steps.push(S.take());

  // ---------- 6 · schedule 1 (OK) ----------
  S.s.sql = "s1";
  const SC1 = [a1("A=A+100"), a2("A=1.06*A"), a1("B=B-100"), a2("B=1.06*B")];
  set(A0, B0, [db(A0, B0), sched("Schedule 1", SC1, 0), total(A0, B0)]);
  S.snap({ line: ["s1a", "s1b"], note: "Schedule 1: aksi T1 dan T2 diselang-seling", dur: 1800 });
  const S1V = [[1100, 1000, { 0: "hl" }, "T1: A = 1100"], [1166, 1000, { 0: "hl" }, "T2: A = 1,06 × 1100 = 1166"], [1166, 900, { 1: "hl" }, "T1: B = 900"],
    [1166, 954, { 0: "ok", 1: "ok" }, "T2: B = 954. Hasil SAMA dengan serial T1 lalu T2", "done"]];
  S1V.forEach(([a, b, hl, note, tone], i) => {
    set(a, b, [db(a, b, hl), sched("Schedule 1", SC1, i + 1, i), total(a, b, tone ? "ok" : undefined)]);
    S.snap({ line: i % 2 ? "s1b" : "s1a", note, tone, dur: 1700 });
  });
  steps.push(S.take());

  // ---------- 7 · schedule 2 (bermasalah) ----------
  S.s.sql = "s2";
  const SC2 = [a1("A=A+100"), a2("A=1.06*A"), a2("B=1.06*B"), a1("B=B-100")];
  set(A0, B0, [db(A0, B0), sched("Schedule 2", SC2, 0), total(A0, B0)]);
  S.snap({ line: ["s2a", "s2b"], note: "Schedule 2: T2 menyelesaikan kedua aksinya di tengah-tengah T1", dur: 1900 });
  const S2V = [[1100, 1000, { 0: "hl" }, "T1: A = 1100"], [1166, 1000, { 0: "hl" }, "T2: A = 1,06 × 1100 = 1166"], [1166, 1060, { 1: "hl" }, "T2: B = 1,06 × 1000 = 1060 (B belum dikurangi T1!)"],
    [1166, 960, { 0: "err", 1: "err" }, "T1: B = 960. Total 2126: bank membayar bunga $6 terlalu banyak", "alert"]];
  S2V.forEach(([a, b, hl, note, tone], i) => {
    set(a, b, [db(a, b, hl), sched("Schedule 2", SC2, i + 1, i), total(a, b, tone ? "bad" : undefined)]);
    S.snap({ line: SC2[i].r ? "s2b" : "s2a", note, tone, dur: i === 3 ? 2800 : 1800 });
  });
  const V2 = [a1("R(A)"), a1("W(A)"), a2("R(A)"), a2("W(A)"), a2("R(B)"), a2("W(B)"), a1("R(B)"), a1("W(B)")];
  set(1166, 960, [db(1166, 960, { 0: "err", 1: "err" }), sched("Pandangan DBMS atas schedule 2", V2, 8), total(1166, 960, "bad")]);
  S.snap({ line: ["v1", "v2"], note: "DBMS hanya melihat R dan W; ia tidak mengerti makna transfer atau bunga", tone: "alert", dur: 2600 });
  steps.push(S.take());

  // ---------- 8 · definisi ----------
  S.s.sql = "def";
  const cmp = (state) => ({ id: "cmp", type: "table", title: "Perbandingan (nilai awal ilustrasi 1000)", cols: ["Schedule", "A", "B", "A + B", "Serializable?"],
    rows: [["Serial T1 → T2", 1166, 954, 2120, "serial"], ["Serial T2 → T1", 1160, 960, 2120, "serial"], ["Schedule 1", 1166, 954, 2120, "ya (= T1 → T2)"], ["Schedule 2", 1166, 960, 2126, "tidak"]], state });
  set(1166, 960, [cmp({ 0: "hl", 1: "hl" })]);
  S.snap({ line: "d1", note: "Serial schedule: transaksi dijalankan satu per satu, tanpa selang-seling", dur: 2200 });
  S.s.items = [cmp({ 0: "hl", 2: "ok" })];
  S.snap({ line: ["d2", "d3"], note: "Schedule 1 ekuivalen dengan serial T1 → T2, jadi serializable", tone: "done", dur: 2400 });
  S.s.items = [cmp({ 2: "ok", 3: "err" })];
  S.snap({ line: "d3", note: "Schedule 2 tidak sama dengan urutan serial mana pun: tidak serializable", tone: "alert", dur: 2400 });
  steps.push(S.take());

  // ---------- 9 · rangkuman ----------
  S.s.items = [cmp({ 0: "ok", 1: "ok", 2: "ok", 3: "err" })];
  S.snap({ line: ["d1", "d2", "d3"], note: "DBMS boleh menyelang-nyeling, asal hasilnya setara dengan suatu urutan serial", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "transaksi-konkurensi",
    renderer: "db",
    title: "Transaksi, Konkurensi & Schedule",
    subtitle: "Dua transaksi bank berjalan bersamaan: transfer $100 dan bunga 6%. Lihat kapan selang-seling aksinya aman dan kapan uang bank bertambah tanpa sebab.",
    minutes: 25,
    level: "Menengah",
    lo: "LO 2",
    learn: [
      { text: "Transaksi sebagai urutan read dan write", at: 0 },
      { text: "Konkurensi: DBMS menyelang-nyeling aksi transaksi", at: 1 },
      { text: "Atomicity: commit atau abort, semua atau tidak sama sekali", at: 2 },
      { text: "Contoh T1 (transfer) dan T2 (bunga) dari slide", at: 3 },
      { text: "Serial, equivalent, dan serializable schedule", at: 7 }
    ],
    metrics: [
      { key: "A", label: "Rekening A", icon: "A" },
      { key: "B", label: "Rekening B", icon: "B" },
      { key: "tot", label: "A + B", icon: "Σ" }
    ],
    legend: [
      { color: "#6366f1", label: "Aksi T1" },
      { color: "#db2777", label: "Aksi T2" },
      { color: "#f59e0b", label: "Aksi yang sedang jalan" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Transaksi", title: "Transaksi di mata DBMS",
        text: [
          "Sebuah program pengguna bisa melakukan banyak hal dengan data, tetapi DBMS hanya peduli pada data apa yang **dibaca** dari dan **ditulis** ke database.",
          "Karena itu, menurut slide, **transaksi** adalah pandangan abstrak DBMS terhadap program pengguna: *sebuah urutan read dan write*. Transfer `A=A+100, B=B-100` dilihat DBMS sebagai `R(A), W(A), R(B), W(B)`."
        ],
        callout: { type: "ANALOGI", text: "Seperti petugas gudang yang tidak peduli barang itu untuk hadiah ulang tahun atau dijual lagi. Yang ia catat hanya: barang apa yang diambil dan barang apa yang ditaruh." },
        changed: [["+", "T1 = R(A), W(A), R(B), W(B)"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Konkurensi", title: "Konkurensi dalam DBMS",
        text: [
          "Akses disk sering terjadi dan relatif lambat. Agar CPU tetap sibuk, DBMS menjalankan beberapa program pengguna secara **bersamaan** (concurrent) dengan menyelang-nyeling (*interleave*) aksi read/write dari berbagai transaksi.",
          "Pengguna boleh menganggap transaksinya berjalan sendirian. Syaratnya, setiap transaksi harus membiarkan database dalam keadaan **konsisten** jika database konsisten saat transaksi dimulai. DBMS menegakkan constraint (IC) yang dideklarasikan di CREATE TABLE, tetapi tidak memahami makna data, misalnya cara menghitung bunga."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Dua masalah yang dibahas slide: efek dari aksi yang diselang-seling (pelajaran Anomali dan Strict 2PL), dan crash (pelajaran Log & Recovery)." },
        changed: [["+", "T2 berjalan bersamaan dengan T1"], ["+", "8 aksi diselang-seling"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Atomicity", title: "Atomicity: semua atau tidak sama sekali",
        text: [
          "Transaksi bisa **commit** setelah semua aksinya selesai, atau **abort** (dibatalkan sendiri atau oleh DBMS) setelah menjalankan sebagian aksi.",
          "DBMS menjamin transaksi **atomic**: pengguna boleh menganggap seluruh aksinya terjadi dalam satu langkah, atau tidak terjadi sama sekali. Caranya, DBMS mencatat semua aksi di **log** sehingga aksi transaksi yang abort bisa dibatalkan (*undo*)."
        ],
        callout: { type: "ANALOGI", text: "Seperti transfer di ATM yang terputus listrik: uang tidak boleh hilang dari rekening A tanpa sampai ke rekening B. Kalau gagal di tengah, semuanya dikembalikan." },
        changed: [["+", "Log: T1 W(A) 1000 → 1100"], ["+", "T1 ABORT"], ["~", "A 1100 → 1000 (undo)"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "T1 lalu T2", title: "Contoh: T1 lalu T2",
        text: [
          "Slide memberi dua transaksi. **T1** memindahkan $100 dari rekening B ke rekening A. **T2** memberi bunga 6% ke kedua rekening.",
          "Jika dijalankan serial T1 lalu T2 (nilai awal ilustrasi A = B = 1000): A = 1100 → 1166, B = 900 → 954. Totalnya **2120**, yaitu 2000 × 1,06."
        ],
        changed: [["~", "A 1000 → 1166"], ["~", "B 1000 → 954"], ["+", "A + B = 2120"]],
        frames: steps[3]
      },
      {
        kind: "KASUS", short: "T2 lalu T1", title: "Kasus: T2 lalu T1",
        text: [
          "Jika keduanya dikirim bersamaan, **tidak ada jaminan** T1 dijalankan sebelum T2 atau sebaliknya. Dengan T2 lebih dulu: A = 1060 → 1160, B = 1060 → 960.",
          "Nilai A dan B berbeda dari urutan sebelumnya, tetapi **keduanya dapat diterima** dan totalnya tetap 2120. Slide: efek akhir harus setara dengan kedua transaksi berjalan serial *dalam suatu urutan*."
        ],
        changed: [["~", "A = 1160, B = 960"], ["~", "A + B tetap 2120"]],
        frames: steps[4]
      },
      {
        kind: "SOLUSI", short: "Schedule 1", title: "Schedule 1: diselang-seling, tetap benar",
        text: [
          "**Schedule** adalah urutan aksi dari beberapa transaksi. Schedule 1 di slide: T1 mengubah A, T2 mengubah A, T1 mengubah B, T2 mengubah B.",
          "Hasilnya A = 1166 dan B = 954, **persis sama** dengan serial T1 lalu T2. Slide menyebut schedule ini *OK*."
        ],
        changed: [["+", "Schedule 1: A = 1166, B = 954"], ["~", "A + B = 2120"]],
        frames: steps[5]
      },
      {
        kind: "KASUS", short: "Schedule 2", title: "Kasus: Schedule 2",
        text: [
          "Schedule 2: T2 menjalankan kedua aksinya di antara dua aksi T1. T2 memberi bunga pada B = 1000, padahal $100 dari B sudah dipindahkan ke A dan ikut berbunga di A.",
          "Hasilnya A = 1166, B = 960, total **2126**: bunga $6 terhitung dua kali. Di mata DBMS, schedule ini hanya deretan `R` dan `W`, sehingga DBMS sendiri harus mencegahnya."
        ],
        changed: [["~", "A + B 2120 → 2126"], ["+", "Database tidak konsisten"]],
        frames: steps[6]
      },
      {
        kind: "TEKNIK", short: "Serializable", title: "Serial, ekuivalen, serializable",
        text: [
          "**Serial schedule**: schedule yang tidak menyelang-nyeling aksi transaksi yang berbeda. **Equivalent schedules**: untuk keadaan database apa pun, efek schedule pertama identik dengan efek schedule kedua.",
          "**Serializable schedule**: schedule yang ekuivalen dengan suatu eksekusi serial. Schedule 1 serializable, Schedule 2 tidak. Catatan slide: jika setiap transaksi menjaga konsistensi, setiap schedule yang serializable juga menjaga konsistensi."
        ],
        callout: { type: "IDE KUNCI", text: "DBMS boleh menyelang-nyeling aksi demi kecepatan, asalkan hasilnya serializable." },
        changed: [["+", "Schedule 1: serializable"], ["+", "Schedule 2: tidak serializable"]],
        frames: steps[7]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Konkurensi membuat DBMS cepat, tetapi hanya schedule yang serializable yang menjaga database tetap konsisten."],
        bullets: [
          "Transaksi = pandangan DBMS atas program pengguna: urutan read dan write.",
          "DBMS menyelang-nyeling aksi transaksi agar CPU tidak menganggur menunggu disk.",
          "Atomicity: transaksi commit seluruhnya atau abort seluruhnya; log dipakai untuk undo.",
          "Efek akhir harus setara dengan suatu urutan serial (T1→T2 atau T2→T1).",
          "Serializable schedule = ekuivalen dengan suatu eksekusi serial."
        ],
        quiz: [
          { q: "Menurut slide, transaksi di mata DBMS adalah…", options: ["Satu perintah SQL", "Urutan read dan write", "Satu tabel", "Program Java"], answer: 1, why: "DBMS hanya peduli data apa yang dibaca dan ditulis." },
          { q: "Schedule 1 disebut serializable karena…", options: ["Tidak ada selang-seling", "Hasilnya sama dengan serial T1 lalu T2", "T2 berjalan lebih dulu", "Totalnya 2126"], answer: 1, why: "Ekuivalen dengan suatu eksekusi serial." },
          { q: "Apa yang dipakai DBMS untuk membatalkan aksi transaksi yang abort?", options: ["Index", "Log", "Trigger", "View"], answer: 1, why: "Log menyimpan nilai lama setiap tulisan sehingga bisa di-undo." }
        ],
        changed: [],
        frames: steps[8]
      }
    ],
    next: "Pelajaran berikutnya: **Anomali Eksekusi Bersamaan**, yaitu tiga jenis konflik (WR, RW, WW) yang membuat schedule tidak serializable."
  });
})();
