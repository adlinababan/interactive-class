/* Pelajaran: Lock & Strict 2PL (Modul 12 · Sesi 12 · LO 2)
 * Mengikuti slide "Lock-Based Concurrency Control" (S/X lock, Strict 2PL, non-strict 2PL) dan "Aborting a Transaction"
 * (cascading abort, lock dilepas saat commit). Schedule yang diuji ulang adalah Schedule 2 dan schedule WR dari slide
 * sebelumnya dengan T1 (transfer) dan T2 (bunga 6%); nilai awal A = B = 1000 adalah ilustrasi. Angka dihitung ulang dengan Python.
 */
(function () {
  const db = (a, b, state) => ({ id: "db", type: "table", title: "Database", cap: "nilai ilustrasi", cols: ["Objek", "Nilai"], rows: [["A", a], ["B", b]], state: state || {} });
  const locks = (rows, state) => ({ id: "lk", type: "table", title: "Tabel lock", cols: ["Objek", "Lock", "Dipegang", "Menunggu"], rows: rows.length ? rows : [["–", "–", "–", "–"]], state: state || {} });
  const sched = (title, rows, acts, upto, cur) => ({ id: "sc", type: "sched", title, rows, acts, upto, cur });
  const a1 = (t, tone) => ({ r: 0, t, tone }), a2 = (t, tone) => ({ r: 1, t, tone });

  // ---------- kode ----------
  const CODE = {
    rule: [
      ["s", "-- Sebelum MEMBACA objek  : minta S (shared) lock"],
      ["x", "-- Sebelum MENULIS objek  : minta X (exclusive) lock"],
      ["xx", "-- Jika T memegang X lock, transaksi lain tidak bisa mendapat S maupun X"],
      ["", ""],
      ["st", "-- Strict 2PL: semua lock dilepas saat transaksi selesai (commit/abort)"]
    ],
    s2: [
      ["", "-- Schedule 2 dari slide, kini di bawah Strict 2PL"],
      ["a", "T1:  A=A+100,                         B=B-100"],
      ["b", "T2:            A=1.06*A,  B=1.06*B"],
      ["", ""],
      ["c", "-- dengan lock:"],
      ["c1", "T1:  X(A) R(A) W(A)            X(B) R(B) W(B) C"],
      ["c2", "T2:                 X(A)?tunggu .................. X(A) R(A) W(A) X(B) R(B) W(B) C"]
    ],
    wr: [
      ["", "-- schedule WR (dirty read) dari slide, di bawah Strict 2PL"],
      ["a", "T1:  R(A), W(A),                    R(B), W(B), Abort"],
      ["b", "T2:              R(A), W(A), C"]
    ],
    np: [
      ["", "-- (Non-strict) 2PL: lock boleh dilepas kapan saja,"],
      ["n1", "--   tetapi setelah melepas satu lock, tidak boleh meminta lock lagi"],
      ["", ""],
      ["ok", "T1:  X(A) X(B) W(A) unlock(A) W(B) unlock(B) C      -- sah"],
      ["bad", "T1:  X(A) W(A) unlock(A) X(B) ...                  -- DILARANG"]
    ],
    casc: [
      ["", "-- Aborting a Transaction: cascading abort"],
      ["a", "T1:  X(A) W(A) unlock(A)                 Abort"],
      ["b", "T2:                      X(A) R(A) W(A)        → harus Abort juga"],
      ["", ""],
      ["st", "-- Strict 2PL: lock T1 baru dilepas saat commit/abort"],
      ["st", "--   jadi T2 hanya bisa membaca A setelah T1 selesai"]
    ]
  };

  const metricsOf = (f) => ({ held: f.held, wait: f.wait, tot: f.vA == null ? undefined : f.vA + f.vB });
  const S = DBStory({ items: [], sql: "rule", out: [], held: 0, wait: 0, vA: 1000, vB: 1000 }, metricsOf);
  const steps = [];
  // jalankan deretan frame: [upto, cur, A, B, lockRows, lockState, held, wait, note, tone, out, dbState, line]
  const play = (title, rows, acts, frames, extraItems) => frames.forEach(([upto, cur, a, b, lr, ls, held, wait, note, tone, out, dbs, line]) => {
    S.s.vA = a; S.s.vB = b; S.s.held = held; S.s.wait = wait;
    if (out) S.s.out = out;
    S.s.items = [db(a, b, dbs), sched(title, rows, acts, upto, cur), locks(lr, ls)].concat(extraItems || []);
    S.snap({ line, note, tone, dur: 1700 });
  });

  // ---------- 1 · S dan X lock ----------
  const compat = (state) => ({ id: "cp", type: "table", title: "Boleh diberikan?", cols: ["Sudah dipegang", "Minta S", "Minta X"], rows: [["S", "ya", "tunggu"], ["X", "tunggu", "tunggu"]], state: state || {} });
  S.s.items = [compat(), locks([])];
  S.snap({ line: ["s", "x"], note: "Membaca butuh S lock (shared), menulis butuh X lock (exclusive)", dur: 2400 });
  S.s.items = [compat({ 0: "ok" }), locks([["A", "S", "T1, T2", "–"]], { 0: "ok" })];
  S.s.held = 2;
  S.snap({ line: "s", note: "Banyak transaksi boleh memegang S lock pada objek yang sama: membaca bersama aman", tone: "done", dur: 2400 });
  S.s.items = [compat({ 1: "err" }), locks([["A", "X", "T1", "T2"]], { 0: "hl" })];
  S.s.held = 1; S.s.wait = 1;
  S.snap({ line: "xx", note: "Jika T1 memegang X lock, T2 tidak mendapat lock apa pun pada A: T2 menunggu", tone: "alert", dur: 2600 });
  steps.push(S.take());

  // ---------- 2 · Strict 2PL ----------
  const ST = [a1("X(A)", "lock"), a1("R(A)"), a1("W(A)"), a1("X(B)", "lock"), a1("R(B)"), a1("W(B)"), a1("C", "ok"), a1("lepas semua", "lock")];
  S.s.held = 0; S.s.wait = 0;
  play("Strict 2PL: T1", ["T1"], ST, [
    [1, 0, 1000, 1000, [["A", "X", "T1", "–"]], { 0: "new" }, 1, 0, "T1 minta X(A) sebelum menulis A", undefined, [], {}, "x"],
    [3, 2, 1100, 1000, [["A", "X", "T1", "–"]], {}, 1, 0, "T1 membaca dan menulis A = 1100", undefined, null, { 0: "hl" }, "x"],
    [4, 3, 1100, 1000, [["A", "X", "T1", "–"], ["B", "X", "T1", "–"]], { 1: "new" }, 2, 0, "T1 minta X(B). Lock A TIDAK dilepas dulu", undefined, null, {}, "st"],
    [6, 5, 1100, 900, [["A", "X", "T1", "–"], ["B", "X", "T1", "–"]], {}, 2, 0, "T1 menulis B = 900", undefined, null, { 1: "hl" }, "x"],
    [8, 7, 1100, 900, [], {}, 0, 0, "T1 commit. Baru sekarang SEMUA lock dilepas sekaligus", "done", ["T1 COMMIT"], { 0: "ok", 1: "ok" }, "st"]
  ]);
  steps.push(S.take());

  // ---------- 3 · Schedule 2 di bawah Strict 2PL ----------
  S.s.sql = "s2";
  const S2 = [a1("X(A)", "lock"), a1("A=A+100"), a2("X(A)?", "wait"), a1("X(B)", "lock"), a1("B=B-100"), a1("C", "ok"),
    a2("X(A)", "lock"), a2("A=1.06*A"), a2("X(B)", "lock"), a2("B=1.06*B"), a2("C", "ok")];
  S.s.out = [];
  play("Schedule 2 + Strict 2PL", ["T1", "T2"], S2, [
    [2, 1, 1100, 1000, [["A", "X", "T1", "–"]], { 0: "hl" }, 1, 0, "T1 mengunci A lalu A = 1100", undefined, [], { 0: "hl" }, "c1"],
    [3, 2, 1100, 1000, [["A", "X", "T1", "T2"]], { 0: "err" }, 1, 1, "T2 ingin menulis A, tetapi A dikunci T1: T2 MENUNGGU", "alert", null, {}, "c2"],
    [5, 4, 1100, 900, [["A", "X", "T1", "T2"], ["B", "X", "T1", "–"]], { 1: "new" }, 2, 1, "T1 lanjut: kunci B, B = 900", undefined, null, { 1: "hl" }, "c1"],
    [6, 5, 1100, 900, [], {}, 0, 1, "T1 commit, semua lock dilepas", "done", ["T1 COMMIT"], {}, "c1"],
    [8, 7, 1166, 900, [["A", "X", "T2", "–"]], { 0: "new" }, 1, 0, "T2 mendapat X(A) dan membaca A = 1100 yang SUDAH commit: A = 1166", undefined, null, { 0: "hl" }, "c2"],
    [10, 9, 1166, 954, [["A", "X", "T2", "–"], ["B", "X", "T2", "–"]], {}, 2, 0, "T2: B = 1,06 × 900 = 954", undefined, null, { 1: "hl" }, "c2"],
    [11, 10, 1166, 954, [], {}, 0, 0, "T2 commit. Total 2120: sama dengan serial T1 → T2", "done", ["T1 COMMIT", "T2 COMMIT"], { 0: "ok", 1: "ok" }, "c2"]
  ]);
  steps.push(S.take());

  // ---------- 4 · schedule WR di bawah Strict 2PL ----------
  S.s.sql = "wr";
  const WR = [a1("X(A)", "lock"), a1("A=A+100"), a2("X(A)?", "wait"), a1("X(B)", "lock"), a1("B=B-100"), a1("Abort", "err"), a2("X(A)", "lock"), a2("A=1.06*A"), a2("C", "ok")];
  S.s.out = [];
  play("Schedule WR + Strict 2PL", ["T1", "T2"], WR, [
    [2, 1, 1100, 1000, [["A", "X", "T1", "–"]], {}, 1, 0, "T1 mengunci A, A = 1100 (belum commit)", undefined, [], { 0: "hl" }, "a"],
    [3, 2, 1100, 1000, [["A", "X", "T1", "T2"]], { 0: "err" }, 1, 1, "T2 ingin membaca A: ditahan. Dirty read tidak mungkin terjadi", "alert", null, {}, "b"],
    [5, 4, 1100, 900, [["A", "X", "T1", "T2"], ["B", "X", "T1", "–"]], {}, 2, 1, "T1 mengunci B, B = 900", undefined, null, { 1: "hl" }, "a"],
    [6, 5, 1000, 1000, [], {}, 0, 1, "T1 abort: A dan B dikembalikan ke 1000, lalu lock dilepas", "alert", ["!T1 ABORT"], { 0: "ok", 1: "ok" }, "a"],
    [9, 8, 1060, 1000, [], {}, 0, 0, "T2 jalan dengan A = 1000 yang benar: A = 1060. Tidak ada yang perlu diperbaiki", "done", ["!T1 ABORT", "T2 COMMIT"], { 0: "ok" }, "b"]
  ]);
  steps.push(S.take());

  // ---------- 5 · non-strict 2PL ----------
  S.s.sql = "np";
  const NP = [a1("X(A)", "lock"), a1("X(B)", "lock"), a1("W(A)"), a1("unlock(A)", "lock"), a1("W(B)"), a1("unlock(B)", "lock"), a1("C", "ok")];
  const phase = (state) => ({ id: "ph", type: "table", title: "Dua fase", cols: ["Fase", "Boleh"], rows: [["1 · tumbuh (growing)", "meminta lock"], ["2 · menyusut (shrinking)", "hanya melepas lock"]], state: state || {} });
  S.s.out = [];
  S.s.held = 0; S.s.wait = 0; S.s.vA = 1000; S.s.vB = 1000;
  S.s.items = [db(1000, 1000), sched("(Non-strict) 2PL: T1", ["T1"], NP, 2, 1), phase({ 0: "hl" })];
  S.s.held = 2;
  S.snap({ line: ["n1", "ok"], note: "Fase 1: T1 mengumpulkan semua lock yang ia butuhkan", dur: 2200 });
  S.s.items = [db(1100, 1000), sched("(Non-strict) 2PL: T1", ["T1"], NP, 4, 3), phase({ 1: "hl" })];
  S.s.vA = 1100; S.s.held = 1;
  S.snap({ line: "ok", note: "Fase 2: lock A boleh dilepas lebih awal, sebelum commit", dur: 2300 });
  S.s.items = [db(1100, 900), sched("(Non-strict) 2PL: T1", ["T1"], NP, 7, 6), phase({ 1: "hl" })];
  S.s.vB = 900; S.s.held = 0;
  S.snap({ line: "ok", note: "Schedule ini sah menurut 2PL", tone: "done", dur: 2000 });
  const BAD = [a1("X(A)", "lock"), a1("W(A)"), a1("unlock(A)", "lock"), a1("X(B) ✕", "err")];
  S.s.items = [db(1100, 900), sched("Melanggar 2PL", ["T1"], BAD, 4, 3), phase({ 1: "err" })];
  S.snap({ line: "bad", note: "Setelah melepas satu lock, T1 tidak boleh meminta X(B) lagi", tone: "alert", dur: 2500 });
  steps.push(S.take());

  // ---------- 6 · cascading abort ----------
  S.s.sql = "casc";
  const CA = [a1("X(A)", "lock"), a1("A=A+100"), a1("unlock(A)", "lock"), a2("X(A)", "lock"), a2("A=1.06*A"), a1("Abort", "err"), a2("Abort", "err")];
  S.s.vA = 1000; S.s.vB = 1000;
  play("2PL tidak strict: lock dilepas sebelum commit", ["T1", "T2"], CA, [
    [2, 1, 1100, 1000, [["A", "X", "T1", "–"]], {}, 1, 0, "T1 mengunci A, A = 1100", undefined, [], { 0: "hl" }, "a"],
    [3, 2, 1100, 1000, [], {}, 0, 0, "T1 melepas lock A sebelum commit (boleh di 2PL non-strict)", undefined, null, {}, "a"],
    [5, 4, 1166, 1000, [["A", "X", "T2", "–"]], {}, 1, 0, "T2 mengunci A dan membaca 1100 milik T1: A = 1166", undefined, null, { 0: "hl" }, "b"],
    [6, 5, 1166, 1000, [["A", "X", "T2", "–"]], {}, 1, 0, "T1 abort! A harus kembali ke 1000…", "alert", ["!T1 ABORT"], { 0: "err" }, "a"],
    [7, 6, 1000, 1000, [], {}, 0, 0, "…dan T2 yang membaca tulisan T1 ikut di-abort: CASCADING ABORT", "alert", ["!T1 ABORT", "!T2 ABORT (ikut)"], { 0: "ok" }, "b"]
  ]);
  S.s.items = [db(1000, 1000, { 0: "ok" }), sched("Strict 2PL", ["T1", "T2"], [a1("X(A)", "lock"), a1("A=A+100"), a2("X(A)?", "wait"), a1("Abort", "err"), a2("X(A)", "lock"), a2("A=1.06*A"), a2("C", "ok")], 7, 6), locks([])];
  S.s.vA = 1060; S.s.out = ["!T1 ABORT", "T2 COMMIT"];
  S.s.items[0] = db(1060, 1000, { 0: "ok" });
  S.snap({ line: "st", note: "Strict 2PL: T2 menunggu sampai T1 selesai, jadi hanya T1 yang abort", tone: "done", dur: 2800 });
  steps.push(S.take());

  // ---------- 7 · rangkuman ----------
  const sum = { id: "sum", type: "table", title: "Strict 2PL vs 2PL", cols: ["", "Strict 2PL", "(Non-strict) 2PL"],
    rows: [["Lock dilepas", "saat commit/abort", "kapan saja, tapi tak boleh minta lagi"], ["Schedule", "hanya serializable", "hanya serializable"], ["Abort", "sederhana", "lebih rumit (cascading)"]], state: { 1: "ok" } };
  S.s.items = [sum];
  S.s.out = [];
  S.s.held = 0; S.s.wait = 0;
  S.snap({ line: [], note: "Strict 2PL: hanya schedule serializable, dan abort tetap sederhana", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "strict-2pl",
    renderer: "db",
    title: "Lock & Strict 2PL",
    subtitle: "Schedule bermasalah dari pelajaran sebelumnya dijalankan ulang dengan lock. Transaksi yang ingin menyentuh data milik transaksi lain harus menunggu, dan anomali pun hilang.",
    minutes: 25,
    level: "Menengah",
    lo: "LO 2",
    learn: [
      { text: "Shared (S) dan exclusive (X) lock", at: 0 },
      { text: "Protokol Strict Two-Phase Locking", at: 1 },
      { text: "Strict 2PL mencegah schedule bermasalah dan dirty read", at: 2 },
      { text: "Varian (non-strict) 2PL", at: 4 },
      { text: "Cascading abort dan cara menghindarinya", at: 5 }
    ],
    metrics: [
      { key: "held", label: "Lock dipegang", icon: "🔒" },
      { key: "wait", label: "Transaksi menunggu", icon: "⏳" },
      { key: "tot", label: "A + B", icon: "Σ" }
    ],
    legend: [
      { color: "#94a3b8", label: "Lock / unlock" },
      { color: "#f59e0b", label: "Menunggu lock" },
      { color: "#10b981", label: "Commit" },
      { color: "#e11d48", label: "Abort / dilarang" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "TEKNIK", short: "S & X lock", title: "Shared lock dan exclusive lock",
        text: [
          "Menurut slide, setiap transaksi harus mendapat **S (shared) lock** pada objek sebelum **membaca**, dan **X (exclusive) lock** sebelum **menulis**.",
          "Jika sebuah transaksi memegang X lock pada suatu objek, transaksi lain **tidak bisa** mendapat lock apa pun (S maupun X) pada objek itu dan harus menunggu. Beberapa S lock boleh dipegang bersamaan karena membaca bersama tidak saling mengganggu."
        ],
        callout: { type: "ANALOGI", text: "Seperti buku di perpustakaan: banyak orang boleh membaca salinan di ruang baca (S lock). Tetapi saat editor sedang merevisi naskahnya (X lock), tidak ada yang boleh membaca atau ikut mengedit sampai ia selesai." },
        changed: [["+", "S lock: untuk membaca"], ["+", "X lock: untuk menulis"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Strict 2PL", title: "Protokol Strict 2PL",
        text: [
          "**Strict Two-Phase Locking (Strict 2PL)** punya dua aturan: (1) minta S lock sebelum membaca dan X lock sebelum menulis, (2) **semua lock yang dipegang transaksi dilepas saat transaksi selesai** (commit atau abort).",
          "Lihat T1: ia mengunci A, lalu B. Lock A tidak dilepas meskipun A sudah selesai dipakai. Keduanya baru dilepas sekaligus ketika T1 commit."
        ],
        changed: [["+", "T1 memegang X(A), X(B)"], ["~", "Semua lock dilepas saat commit"]],
        frames: steps[1]
      },
      {
        kind: "SOLUSI", short: "Schedule 2", title: "Schedule 2 di bawah Strict 2PL",
        text: [
          "Ingat Schedule 2 yang membuat total menjadi 2126. Dengan Strict 2PL, saat T2 ingin menulis A, A masih dikunci T1, sehingga **T2 menunggu**.",
          "T1 menyelesaikan A dan B lalu commit. Baru setelah itu T2 berjalan. Hasilnya A = 1166, B = 954, total **2120**, sama dengan serial T1 → T2. Slide: *Strict 2PL hanya mengizinkan schedule yang serializable*."
        ],
        callout: { type: "IDE KUNCI", text: "Lock tidak melarang konkurensi. Ia hanya membuat transaksi yang ingin menyentuh data yang sama mengantre." },
        changed: [["+", "T2 menunggu X(A)"], ["~", "A + B 2126 → 2120"]],
        frames: steps[2]
      },
      {
        kind: "KASUS", short: "Tanpa dirty read", title: "Kasus: schedule WR di bawah Strict 2PL",
        text: [
          "Schedule WR dijalankan ulang: T1 mengubah A menjadi 1100, lalu T2 ingin membacanya. Karena T1 memegang X(A), **T2 ditahan**.",
          "T1 kemudian abort dan A kembali ke 1000. Baru setelah lock dilepas, T2 membaca A = 1000 dan menghasilkan **1060**, nilai yang benar. Dirty read tidak terjadi, dan tidak ada transaksi lain yang perlu diperbaiki."
        ],
        changed: [["+", "T2 ditahan sampai T1 selesai"], ["~", "A akhir 1166 → 1060 (benar)"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "2PL", title: "Varian (non-strict) 2PL",
        text: [
          "Varian **(non-strict) 2PL**: lock boleh dilepas kapan saja, **tetapi setelah melepas satu lock, transaksi tidak boleh meminta lock baru**.",
          "Karena itu transaksi punya dua fase: fase **tumbuh** (mengumpulkan lock) lalu fase **menyusut** (hanya melepas). Strict 2PL adalah kasus khusus yang melepas semuanya di akhir. Menurut slide, 2PL non-strict juga hanya mengizinkan schedule serializable."
        ],
        changed: [["+", "unlock(A) sebelum commit: sah"], ["+", "X(B) setelah unlock: dilarang"]],
        frames: steps[4]
      },
      {
        kind: "KASUS", short: "Cascading", title: "Kasus: cascading abort",
        text: [
          "Slide *Aborting a Transaction*: jika Ti abort, semua aksinya harus dibatalkan. Lebih dari itu, jika Tj membaca objek yang terakhir ditulis Ti, **Tj juga harus di-abort**. Inilah **cascading abort**.",
          "Pada 2PL non-strict, T1 melepas lock A sebelum commit, T2 membaca A, lalu T1 abort: T2 ikut abort. Kebanyakan sistem menghindarinya dengan melepas lock hanya saat commit (Strict 2PL): jika Ti menulis objek, Tj baru bisa membacanya setelah Ti commit."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Untuk membatalkan aksi transaksi yang abort, DBMS memelihara log yang mencatat setiap tulisan. Log yang sama dipakai untuk pulih dari crash (pelajaran berikutnya)." },
        changed: [["+", "2PL: T2 ikut abort"], ["+", "Strict 2PL: hanya T1 yang abort"]],
        frames: steps[5]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Lock membuat transaksi yang berebut data yang sama mengantre, sehingga hasilnya selalu serializable."],
        bullets: [
          "S lock sebelum membaca, X lock sebelum menulis; X lock menghalangi lock lain.",
          "Strict 2PL: semua lock dilepas saat transaksi selesai.",
          "Strict 2PL hanya mengizinkan schedule serializable dan menyederhanakan abort.",
          "2PL non-strict: lock boleh dilepas lebih awal, tetapi tidak boleh meminta lock lagi.",
          "2PL non-strict juga serializable, tetapi abort-nya lebih rumit (cascading abort)."
        ],
        quiz: [
          { q: "T1 memegang X lock pada A. T2 meminta S lock pada A. Apa yang terjadi?", options: ["Langsung diberikan", "T2 menunggu", "T1 di-abort", "T2 membaca nilai lama"], answer: 1, why: "X lock menghalangi S maupun X dari transaksi lain." },
          { q: "Kapan Strict 2PL melepas lock?", options: ["Setelah setiap aksi", "Saat transaksi commit atau abort", "Setiap 1 detik", "Setelah semua lock didapat"], answer: 1, why: "Itulah yang membuatnya strict." },
          { q: "Mengapa Strict 2PL mencegah cascading abort?", options: ["Karena tidak ada abort", "Karena transaksi lain hanya bisa membaca tulisan Ti setelah Ti commit", "Karena memakai S lock saja", "Karena log dihapus"], answer: 1, why: "Lock Ti baru dilepas saat Ti selesai." }
        ],
        changed: [],
        frames: steps[6]
      }
    ],
    next: "Pelajaran berikutnya: **Log & Recovery (ARIES)**, yaitu bagaimana DBMS pulih setelah crash."
  });
})();
