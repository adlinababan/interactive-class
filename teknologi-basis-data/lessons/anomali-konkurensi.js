/* Pelajaran: Anomali Eksekusi Bersamaan — WR, RW, WW (Modul 12 · Sesi 12 · LO 2)
 * Urutan aksi ketiga schedule persis slide "Anomalies with Interleaved Execution" dan "Anomalies (Continued)".
 * Slide hanya memberi R/W tanpa nilai. Nilai dan makna aksi adalah ilustrasi: WR dan RW memakai T1 (transfer) dan
 * T2 (bunga 6%) dari contoh slide sebelumnya; WW memakai contoh gaji dua karyawan yang harus sama dari buku acuan
 * (Ramakrishnan & Gehrke). Semua angka dihitung ulang dengan Python.
 */
(function () {
  const db = (a, b, state, cap) => ({ id: "db", type: "table", title: "Database", cap: cap || "nilai ilustrasi", cols: ["Objek", "Nilai"], rows: [["A", a], ["B", b]], state: state || {} });
  const sched = (title, acts, upto, cur) => ({ id: "sc", type: "sched", title, rows: ["T1", "T2"], acts, upto, cur });
  const a1 = (t, tone) => ({ r: 0, t, tone }), a2 = (t, tone) => ({ r: 1, t, tone });
  const mem = (rows, state) => ({ id: "mem", type: "table", title: "Nilai yang dibaca transaksi", cols: ["Transaksi", "Baca", "Nilai"], rows, state: state || {} });

  // ---------- kode (urutan slide) ----------
  const CODE = {
    all: [
      ["wr", "-- WR: Reading Uncommitted Data (\"dirty read\")"],
      ["wr", "T1:  R(A), W(A),                    R(B), W(B), Abort"],
      ["wr", "T2:              R(A), W(A), C"],
      ["", ""],
      ["rw", "-- RW: Unrepeatable Reads"],
      ["rw", "T1:  R(A),                   R(A), W(A), C"],
      ["rw", "T2:        R(A), W(A), C"],
      ["", ""],
      ["ww", "-- WW: Overwriting Uncommitted Data"],
      ["ww", "T1:  W(A),                   W(B), C"],
      ["ww", "T2:        W(A), W(B), C"]
    ],
    wr: [
      ["", "-- WR: Reading Uncommitted Data (\"dirty read\")"],
      ["a", "T1:  R(A), W(A),                    R(B), W(B), Abort"],
      ["b", "T2:              R(A), W(A), C"],
      ["", ""],
      ["", "-- ilustrasi: T1 = transfer (A=A+100, B=B-100)"],
      ["", "--            T2 = bunga 6% untuk A (A=1.06*A)"]
    ],
    rw: [
      ["", "-- RW: Unrepeatable Reads"],
      ["a", "T1:  R(A),                   R(A), W(A), C"],
      ["b", "T2:        R(A), W(A), C"],
      ["", ""],
      ["", "-- ilustrasi: T2 = bunga 6% untuk A (A=1.06*A)"],
      ["", "--            T1 membaca A dua kali, lalu A=A+100"]
    ],
    ww: [
      ["", "-- WW: Overwriting Uncommitted Data"],
      ["a", "T1:  W(A),                   W(B), C"],
      ["b", "T2:        W(A), W(B), C"],
      ["", ""],
      ["", "-- ilustrasi (buku acuan): A dan B = gaji dua karyawan, harus sama"],
      ["", "--            T1 menetapkan keduanya 2000, T2 menetapkan keduanya 1000"]
    ]
  };

  const metricsOf = (f) => ({ A: f.vA, B: f.vB, anom: f.anom });
  const S = DBStory({ items: [], sql: "all", out: [], vA: 1000, vB: 1000, anom: 0 }, metricsOf);
  const steps = [];
  const set = (a, b, items, extra) => { S.s.vA = a; S.s.vB = b; S.s.items = items; Object.assign(S.s, extra || {}); };

  // ---------- 1 · tiga konflik ----------
  const kinds = (state) => ({ id: "k", type: "table", title: "Tiga anomali (slide)", cols: ["Konflik", "Urutan pada objek yang sama", "Nama"],
    rows: [["WR", "T1 menulis, lalu T2 membaca", "Reading uncommitted data (dirty read)"], ["RW", "T1 membaca, lalu T2 menulis", "Unrepeatable read"], ["WW", "T1 menulis, lalu T2 menulis", "Overwriting uncommitted data"]], state: state || {} });
  set(1000, 1000, [kinds()]);
  S.snap({ line: ["wr", "rw", "ww"], note: "Selang-seling yang salah bisa menimbulkan tiga jenis anomali", dur: 2400 });
  S.s.items = [kinds({ 0: "hl", 1: "hl", 2: "hl" })];
  S.snap({ line: ["wr", "rw", "ww"], note: "Konflik terjadi saat dua transaksi memakai objek yang sama dan salah satunya MENULIS", tone: "alert", dur: 2600 });
  steps.push(S.take());

  // ---------- 2 · WR: dirty read ----------
  S.s.sql = "wr";
  const WR = [a1("R(A)"), a1("W(A)"), a2("R(A)"), a2("W(A)"), a2("C", "ok"), a1("R(B)"), a1("W(B)"), a1("Abort", "err")];
  const wr = (i, a, b, dbs, memRows, memState, note, tone, extra) => {
    set(a, b, [db(a, b, dbs), sched("Schedule WR", WR, i + 1, i), mem(memRows, memState)], extra);
    S.snap({ line: WR[i].r ? "b" : "a", note, tone, dur: 1800 });
  };
  set(1000, 1000, [db(1000, 1000), sched("Schedule WR", WR, 0), mem([])], { anom: 0, out: [] });
  S.snap({ line: ["a", "b"], note: "Ilustrasi: T1 = transfer $100 dari B ke A, T2 = bunga 6% untuk A", dur: 2000 });
  wr(0, 1000, 1000, { 0: "hl" }, [["T1", "R(A)", 1000]], { 0: "new" }, "T1 membaca A = 1000");
  wr(1, 1100, 1000, { 0: "hl" }, [["T1", "R(A)", 1000]], {}, "T1 menulis A = 1100. T1 BELUM commit");
  wr(2, 1100, 1000, { 0: "err" }, [["T1", "R(A)", 1000], ["T2", "R(A)", 1100]], { 1: "err" }, "T2 membaca A = 1100: nilai yang belum di-commit (dirty read)", "alert", { anom: 1 });
  wr(3, 1166, 1000, { 0: "hl" }, [["T1", "R(A)", 1000], ["T2", "R(A)", 1100]], { 1: "err" }, "T2 menulis A = 1,06 × 1100 = 1166");
  wr(4, 1166, 1000, { 0: "hl" }, [["T1", "R(A)", 1000], ["T2", "R(A)", 1100]], { 1: "err" }, "T2 commit: A = 1166 dianggap permanen", undefined, { out: ["T2 COMMIT"] });
  steps.push(S.take());

  // ---------- 3 · WR: T1 abort ----------
  wr(5, 1166, 1000, { 1: "hl" }, [["T1", "R(A)", 1000], ["T2", "R(A)", 1100], ["T1", "R(B)", 1000]], { 1: "err" }, "T1 membaca B = 1000");
  wr(6, 1166, 900, { 1: "hl" }, [["T1", "R(A)", 1000], ["T2", "R(A)", 1100], ["T1", "R(B)", 1000]], { 1: "err" }, "T1 menulis B = 900");
  wr(7, 1166, 900, { 0: "err", 1: "err" }, [["T1", "R(A)", 1000], ["T2", "R(A)", 1100], ["T1", "R(B)", 1000]], { 1: "err" }, "T1 ABORT: semua aksinya harus dibatalkan…", "alert", { out: ["T2 COMMIT", "!T1 ABORT"] });
  const dilema = { id: "dl", type: "table", title: "Dilema setelah T1 abort", cols: ["Pilihan", "A", "Masalah"],
    rows: [["Kembalikan A ke 1000", 1000, "bunga T2 (sudah commit) hilang"], ["Biarkan A = 1166", 1166, "+100 milik T1 tetap ada"], ["Yang benar (hanya T2)", 1060, "T2 seharusnya baca 1000"]], state: { 0: "err", 1: "err", 2: "ok" } };
  set(1166, 1000, [db(1166, 1000, { 0: "err", 1: "ok" }), sched("Schedule WR", WR, 8), dilema], { out: ["T2 COMMIT", "!T1 ABORT", "undo T1: B dikembalikan ke 1000"] });
  S.snap({ line: ["a", "b"], note: "…tetapi A sudah dipakai T2 yang terlanjur commit. Tidak ada nilai A yang benar", tone: "alert", dur: 3200 });
  steps.push(S.take());

  // ---------- 4 · RW: unrepeatable read ----------
  S.s.sql = "rw";
  const RW = [a1("R(A)"), a2("R(A)"), a2("W(A)"), a2("C", "ok"), a1("R(A)"), a1("W(A)"), a1("C", "ok")];
  const rw = (i, a, dbs, memRows, memState, note, tone, extra) => {
    set(a, 1000, [db(a, 1000, dbs), sched("Schedule RW", RW, i + 1, i), mem(memRows, memState)], extra);
    S.snap({ line: RW[i].r ? "b" : "a", note, tone, dur: 1800 });
  };
  set(1000, 1000, [db(1000, 1000), sched("Schedule RW", RW, 0), mem([])], { anom: 1, out: [] });
  S.snap({ line: ["a", "b"], note: "Ilustrasi: T2 = bunga 6% untuk A; T1 membaca A dua kali", dur: 1900 });
  rw(0, 1000, { 0: "hl" }, [["T1", "R(A) pertama", 1000]], { 0: "new" }, "T1 membaca A = 1000");
  rw(1, 1000, { 0: "hl" }, [["T1", "R(A) pertama", 1000], ["T2", "R(A)", 1000]], {}, "T2 membaca A = 1000");
  rw(2, 1060, { 0: "hl" }, [["T1", "R(A) pertama", 1000], ["T2", "R(A)", 1000]], {}, "T2 menulis A = 1060 selagi T1 masih berjalan");
  rw(3, 1060, { 0: "hl" }, [["T1", "R(A) pertama", 1000], ["T2", "R(A)", 1000]], {}, "T2 commit", undefined, { out: ["T2 COMMIT"] });
  rw(4, 1060, { 0: "err" }, [["T1", "R(A) pertama", 1000], ["T2", "R(A)", 1000], ["T1", "R(A) kedua", 1060]], { 0: "err", 2: "err" }, "T1 membaca A lagi = 1060. Bacaan yang sama memberi nilai berbeda!", "alert", { anom: 2 });
  rw(5, 1160, { 0: "hl" }, [["T1", "R(A) pertama", 1000], ["T2", "R(A)", 1000], ["T1", "R(A) kedua", 1060]], { 0: "err", 2: "err" }, "T1 menulis A = 1160");
  rw(6, 1160, {}, [["T1", "R(A) pertama", 1000], ["T2", "R(A)", 1000], ["T1", "R(A) kedua", 1060]], { 0: "err", 2: "err" }, "T1 commit. Jika T1 memakai bacaan pertama (1000), bunga T2 akan hilang", "alert", { out: ["T2 COMMIT", "T1 COMMIT"] });
  steps.push(S.take());

  // ---------- 5 · WW: menimpa data yang belum di-commit ----------
  S.s.sql = "ww";
  const WW = [a1("W(A)"), a2("W(A)"), a2("W(B)"), a2("C", "ok"), a1("W(B)"), a1("C", "ok")];
  const ww = (i, a, b, dbs, note, tone, extra) => {
    set(a, b, [db(a, b, dbs, "gaji (ilustrasi buku acuan)"), sched("Schedule WW", WW, i + 1, i)], extra);
    S.snap({ line: WW[i].r ? "b" : "a", note, tone, dur: 1800 });
  };
  set(1500, 1500, [db(1500, 1500, {}, "gaji (ilustrasi buku acuan)"), sched("Schedule WW", WW, 0)], { anom: 2, out: [] });
  S.snap({ line: ["a", "b"], note: "Aturan: gaji A dan B harus sama. T1 ingin 2000, T2 ingin 1000", dur: 2200 });
  ww(0, 2000, 1500, { 0: "hl" }, "T1 menulis A = 2000 (belum commit)");
  ww(1, 1000, 1500, { 0: "err" }, "T2 menimpa A = 1000: data T1 yang belum commit tertimpa", "alert", { anom: 3 });
  ww(2, 1000, 1000, { 1: "hl" }, "T2 menulis B = 1000");
  ww(3, 1000, 1000, {}, "T2 commit: A = B = 1000", undefined, { out: ["T2 COMMIT"] });
  ww(4, 1000, 2000, { 1: "hl" }, "T1 menulis B = 2000");
  ww(5, 1000, 2000, { 0: "err", 1: "err" }, "T1 commit: A = 1000, B = 2000. Tidak cocok dengan urutan serial mana pun", "alert", { out: ["T2 COMMIT", "T1 COMMIT"] });
  steps.push(S.take());

  // ---------- 6 · rangkuman ----------
  S.s.sql = "all";
  const sum = { id: "k", type: "table", title: "Ringkasan (nilai ilustrasi)", cols: ["Anomali", "Yang terjadi", "Seharusnya"],
    rows: [["WR · dirty read", "T2 memakai A milik T1 yang abort", "A = 1060"], ["RW · unrepeatable read", "T1 membaca A: 1000, lalu 1060", "bacaan sama"], ["WW · overwrite", "A = 1000, B = 2000", "A = B (2000 atau 1000)"]],
    state: { 0: "err", 1: "err", 2: "err" } };
  set(1000, 2000, [sum], { out: [] });
  S.snap({ line: ["wr", "rw", "ww"], note: "Ketiganya membuat schedule tidak serializable. Solusinya: lock (pelajaran berikutnya)", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "anomali-konkurensi",
    renderer: "db",
    title: "Anomali: WR, RW, WW",
    subtitle: "Tiga schedule dari slide, dijalankan aksi demi aksi: membaca data yang belum di-commit, bacaan yang berubah sendiri, dan tulisan yang saling menimpa.",
    minutes: 20,
    level: "Menengah",
    lo: "LO 2",
    learn: [
      { text: "Tiga jenis konflik: WR, RW, WW", at: 0 },
      { text: "Dirty read dan masalahnya saat transaksi abort", at: 1 },
      { text: "Unrepeatable read", at: 3 },
      { text: "Overwriting uncommitted data", at: 4 }
    ],
    metrics: [
      { key: "A", label: "A", icon: "A" },
      { key: "B", label: "B", icon: "B" },
      { key: "anom", label: "Anomali ditemukan", icon: "!" }
    ],
    legend: [
      { color: "#6366f1", label: "Aksi T1" },
      { color: "#db2777", label: "Aksi T2" },
      { color: "#10b981", label: "Commit" },
      { color: "#e11d48", label: "Abort / anomali" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "3 anomali", title: "Tiga anomali eksekusi bersamaan",
        text: [
          "Slide menyebut tiga anomali yang bisa muncul saat aksi transaksi diselang-seling. Namanya diambil dari urutan aksi pada **objek yang sama**: **WR** (T1 menulis lalu T2 membaca), **RW** (T1 membaca lalu T2 menulis), dan **WW** (keduanya menulis).",
          "Dua aksi *membaca* tidak pernah bermasalah. Masalah selalu melibatkan setidaknya satu aksi **menulis**."
        ],
        callout: { type: "ANALOGI", text: "Seperti dua orang mengedit satu file Excel bersama tanpa saling tahu: yang satu membaca angka yang belum disimpan, yang lain menimpa isian temannya." },
        changed: [["+", "WR, RW, WW"]],
        frames: steps[0]
      },
      {
        kind: "KASUS", short: "WR (1)", title: "WR: membaca data yang belum di-commit",
        text: [
          "Schedule WR di slide: `T1: R(A), W(A)`, lalu `T2: R(A), W(A), C`, lalu `T1: R(B), W(B), Abort`. Ilustrasinya memakai T1 transfer dan T2 bunga dari pelajaran sebelumnya.",
          "T1 menulis A = 1100 tetapi **belum commit**. T2 langsung membaca 1100 itu, menghitung bunga menjadi 1166, lalu **commit**. Membaca data yang belum di-commit disebut **dirty read**."
        ],
        changed: [["+", "T2 membaca A = 1100 (dirty)"], ["~", "A 1000 → 1166"], ["+", "T2 COMMIT"]],
        frames: steps[1]
      },
      {
        kind: "KASUS", short: "WR (2)", title: "WR: lalu T1 abort",
        text: [
          "T1 melanjutkan dengan mengubah B, lalu **abort**. Semua aksi T1 harus dibatalkan: B kembali ke 1000. Tetapi bagaimana dengan A?",
          "Mengembalikan A ke 1000 akan menghapus bunga T2 yang sudah commit. Membiarkan A = 1166 menyisakan +100 dari T1 yang dibatalkan. Hasil yang benar seolah hanya T2 yang jalan adalah **A = 1060**. Kesalahannya sudah terjadi sejak T2 membaca nilai yang belum di-commit."
        ],
        callout: { type: "IDE KUNCI", text: "Nilai yang belum di-commit belum tentu jadi. Transaksi lain sebaiknya tidak membacanya." },
        changed: [["+", "T1 ABORT"], ["~", "B 900 → 1000 (undo)"], ["+", "A tidak bisa diperbaiki"]],
        frames: steps[2]
      },
      {
        kind: "KASUS", short: "RW", title: "RW: unrepeatable read",
        text: [
          "Schedule RW: `T1: R(A)`, lalu `T2: R(A), W(A), C`, lalu `T1: R(A), W(A), C`. T1 membaca A = 1000. Di tengah jalan T2 mengubah A menjadi 1060 dan commit.",
          "Saat T1 membaca A lagi, nilainya sudah **1060**. Bacaan yang sama di dalam satu transaksi memberi hasil berbeda: **unrepeatable read**. Jika T1 menghitung dari bacaan pertamanya, bunga dari T2 akan tertimpa dan hilang."
        ],
        changed: [["+", "T1 R(A) pertama = 1000"], ["+", "T1 R(A) kedua = 1060"]],
        frames: steps[3]
      },
      {
        kind: "KASUS", short: "WW", title: "WW: menimpa data yang belum di-commit",
        text: [
          "Schedule WW: `T1: W(A)`, lalu `T2: W(A), W(B), C`, lalu `T1: W(B), C`. Ilustrasi dari buku acuan: A dan B adalah gaji dua karyawan yang **harus sama**. T1 menetapkan keduanya 2000, T2 menetapkan keduanya 1000.",
          "T2 menimpa A milik T1 yang belum commit, lalu T1 menimpa B milik T2. Hasilnya A = 1000 dan B = 2000. Serial T1→T2 menghasilkan 1000/1000, serial T2→T1 menghasilkan 2000/2000. Hasil ini **tidak cocok dengan keduanya**."
        ],
        changed: [["~", "A = 1000 (dari T2)"], ["~", "B = 2000 (dari T1)"], ["+", "Aturan A = B dilanggar"]],
        frames: steps[4]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Ketiga anomali muncul karena transaksi menyentuh data milik transaksi lain yang belum selesai."],
        bullets: [
          "WR (dirty read): membaca nilai yang ditulis transaksi lain yang belum commit.",
          "RW (unrepeatable read): nilai yang dibaca berubah karena transaksi lain menulis lalu commit.",
          "WW (overwriting uncommitted data): menimpa tulisan transaksi lain yang belum commit.",
          "Akibatnya schedule tidak serializable dan database tidak konsisten.",
          "DBMS mencegahnya dengan lock, yaitu Strict 2PL."
        ],
        quiz: [
          { q: "T2 membaca A yang baru ditulis T1, padahal T1 belum commit. Ini anomali…", options: ["WR (dirty read)", "RW (unrepeatable read)", "WW (overwrite)", "Bukan anomali"], answer: 0, why: "T1 menulis, lalu T2 membaca sebelum T1 commit." },
          { q: "Dalam satu transaksi, membaca A dua kali menghasilkan nilai berbeda. Ini…", options: ["Dirty read", "Unrepeatable read", "Overwrite", "Deadlock"], answer: 1, why: "Ada transaksi lain yang menulis A di antara kedua bacaan." },
          { q: "Mengapa dua aksi R(A) dari transaksi berbeda tidak menimbulkan anomali?", options: ["Karena dijalankan cepat", "Karena tidak ada yang mengubah A", "Karena selalu di-lock", "Karena A di-cache"], answer: 1, why: "Konflik butuh setidaknya satu aksi menulis." }
        ],
        changed: [],
        frames: steps[5]
      }
    ],
    next: "Pelajaran berikutnya: **Lock & Strict 2PL**, cara DBMS mencegah ketiga anomali ini."
  });
})();
