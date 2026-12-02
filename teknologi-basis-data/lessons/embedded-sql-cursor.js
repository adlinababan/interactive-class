/* Pelajaran: Embedded SQL & Cursor (Modul 10 · Sesi 10 · LO 2, LO 3)
 * Mengikuti slide "Approaches to Database Programming", "Impedance Mismatch", "Typical Sequence of Interaction",
 * "Retrieving Single Tuples with Embedded SQL", "SQLCODE and SQLSTATE", "Retrieving Multiple Tuples ... Using Cursors" (termasuk FOR UPDATE OF).
 * Kode ditulis dalam C dengan embedded SQL (gaya buku Elmasri & Navathe). Data: Sailors (R&G).
 * Hasil query, FETCH maju/mundur, dan kondisi "no data" dicocokkan dengan PostgreSQL 16.
 */
(function () {
  const SAILORS = [[22, "Dustin", 7], [29, "Brutus", 1], [31, "Lubber", 8], [32, "Andy", 8], [58, "Rusty", 10],
    [64, "Horatio", 7], [71, "Zorba", 10], [74, "Horatio", 9], [85, "Art", 3], [95, "Bob", 3]];
  const HIGH = SAILORS.filter((r) => r[2] > 8).map((r) => [r[1], r[2]]);   // Rusty, Zorba, Horatio
  const T = (id, title, cols, rows, extra) => Object.assign({ id, type: "table", title, cols, rows }, extra || {});
  const sail = (state, cap) => T("s", "Sailors (di server)", ["sid", "sname", "rating"], SAILORS, { state, cap });
  const vars = (sid, sname, rating, state) => T("v", "Variabel program C", ["variabel", "tipe", "nilai"],
    [[":sid", "int", sid], [":sname", "char[11]", sname], [":rating", "int", rating]], { state });
  const cur = (state, cap) => T("c", "Kursor C", ["#", "sname", "rating"], HIGH.map((r, i) => [i + 1, r[0], r[1]]), { state, cap });
  const wire = (msgs) => ({ id: "w", type: "wire", title: "Program ↔ Server", left: "Program C", right: "Server DB", msgs });
  const badge = (code, tone) => ({ id: "b", type: "badge", title: "SQLCODE", value: code, unit: code === 0 ? "berhasil" : code === 100 ? "tidak ada data" : "", tone });
  const R = (text, tone) => ({ dir: "r", text, tone });
  const Lm = (text, tone) => ({ dir: "l", text, tone });

  // ---------- kode ----------
  const DECL = [
    ["ds", "EXEC SQL BEGIN DECLARE SECTION;"],
    ["hv", "    int  sid, rating;"],
    ["hv", "    char sname[11];"],
    ["hv2", "    int  SQLCODE;  char SQLSTATE[6];"],
    ["ds", "EXEC SQL END DECLARE SECTION;"],
    ["", ""],
    ["cn", "EXEC SQL CONNECT TO kampus AS c1"],
    ["cn", "         AUTHORIZATION dosen;"],
    ["", ""]
  ];
  const ONE = (sid, mark) => [
    [(mark ? "+" : "") + "set", "sid = " + sid + ";"],
    ["q", "EXEC SQL SELECT sname, rating"],
    ["q", "         INTO   :sname, :rating"],
    ["q", "         FROM   Sailors"],
    ["q", "         WHERE  sid = :sid;"],
    ["ck", "if (SQLCODE == 0)"],
    ["pr", "    printf(\"%s %d\\n\", sname, rating);"],
    ["el", "else"],
    ["el", "    printf(\"sid %d tidak ada\\n\", sid);"]
  ];
  const CURSOR = (scroll) => [
    ["d", "EXEC SQL DECLARE C " + (scroll ? "SCROLL " : "") + "CURSOR FOR"],
    ["d", "    SELECT sname, rating FROM Sailors"],
    ["d", "    WHERE  rating > 8 ORDER BY sid;"],
    ["op", "EXEC SQL OPEN C;"]
  ];
  const CODE = {
    one: [...DECL, ...ONE(31)],
    none: [...DECL, ...ONE(40, true)],
    cursor: [...CURSOR(false),
      ["f1", "EXEC SQL FETCH FROM C INTO :sname, :rating;"],
      ["wh", "while (SQLCODE == 0) {"],
      ["pr", "    printf(\"%s %d\\n\", sname, rating);"],
      ["f2", "    EXEC SQL FETCH FROM C INTO :sname, :rating;"],
      ["", "}"],
      ["cl", "EXEC SQL CLOSE C;"],
      ["dc", "EXEC SQL DISCONNECT c1;"]],
    scroll: [...CURSOR(true),
      ["+fl", "EXEC SQL FETCH LAST       FROM C INTO :sname, :rating;"],
      ["+fp", "EXEC SQL FETCH PRIOR      FROM C INTO :sname, :rating;"],
      ["+fa", "EXEC SQL FETCH ABSOLUTE 1 FROM C INTO :sname, :rating;"],
      ["cl", "EXEC SQL CLOSE C;"]],
    upd: [
      ["d", "EXEC SQL DECLARE C CURSOR FOR"],
      ["d", "    SELECT sname, rating FROM Sailors"],
      ["d", "    WHERE  rating < 5 ORDER BY sid"],
      ["+fu", "    FOR UPDATE OF rating;"],
      ["op", "EXEC SQL OPEN C;"],
      ["f1", "EXEC SQL FETCH FROM C INTO :sname, :rating;"],
      ["wh", "while (SQLCODE == 0) {"],
      ["+up", "    EXEC SQL UPDATE Sailors SET rating = rating + 2"],
      ["+up", "             WHERE CURRENT OF C;"],
      ["f2", "    EXEC SQL FETCH FROM C INTO :sname, :rating;"],
      ["", "}"],
      ["cl", "EXEC SQL CLOSE C;"]]
  };

  const metricsOf = (f) => {
    const w = (f.items || []).find((x) => x.type === "wire");
    return { trips: w ? w.msgs.filter((m) => m.dir === "r").length : 0, fetched: f.fetched || 0, code: f.sqlcode };
  };
  const S = DBStory({ items: [], sql: "one", out: [], fetched: 0 }, metricsOf);
  const steps = [];
  const at = (sid) => SAILORS.findIndex((r) => r[0] === sid);

  // 1 — MASALAH: impedance mismatch
  S.s.items = [T("h", "Hasil query di server", ["sname", "rating"], HIGH, { cap: "3 baris sekaligus" }), { id: "f0", type: "flow", text: "→ ?" }, vars("—", "—", "—")];
  S.snap({ line: "q", note: "Query SQL menghasilkan tabel; variabel C hanya menampung satu nilai", tone: "alert", dur: 2600 });
  S.s.items[2] = vars("—", "—", "—", { 1: "err", 2: "err" });
  S.snap({ line: "hv", note: "Tiga baris tidak muat di satu variabel sname: impedance mismatch", tone: "alert", dur: 2400 });
  steps.push(S.take());

  // 2 — embedded SQL + koneksi
  S.s.items = [wire([]), vars("—", "—", "—", { 0: "new", 1: "new", 2: "new" })];
  S.snap({ line: ["ds", "hv"], note: "Variabel bersama dideklarasikan di antara BEGIN/END DECLARE SECTION", dur: 2200 });
  S.s.items[0] = wire([R("CONNECT TO kampus"), Lm("koneksi c1 terbuka", "ok")]);
  S.snap({ line: "cn", note: "Langkah 1: buka koneksi ke server", tone: "done", dur: 2000 });
  steps.push(S.take());
  const W0 = [R("CONNECT TO kampus"), Lm("koneksi c1 terbuka", "ok")];

  // 3 — satu baris dengan SELECT INTO
  S.s.items = [wire(W0), sail(), vars("31", "—", "—", { 0: "hl" })];
  S.snap({ line: "set", note: "Program mengisi sid = 31", dur: 1500 });
  S.s.items = [wire(W0.concat([R("SELECT … WHERE sid = 31")])), sail({ [at(31)]: "hl" }), vars("31", "—", "—", { 0: "hl" })];
  S.snap({ line: "q", note: ":sid ditulis dengan titik dua: nilainya diambil dari variabel C", dur: 2200 });
  const W1 = W0.concat([R("SELECT … WHERE sid = 31"), Lm("1 baris: Lubber, 8", "ok")]);
  S.s.items = [wire(W1), sail({ [at(31)]: "ok" }), vars("31", "Lubber", "8", { 1: "ok", 2: "ok" }), badge(0, "ok")];
  S.s.sqlcode = 0;
  S.snap({ line: "q", note: "INTO :sname, :rating: kolom hasil masuk ke variabel C", tone: "done", dur: 2300 });
  S.s.out = ["Lubber 8"];
  S.snap({ line: ["ck", "pr"], note: "SQLCODE = 0: berhasil, data aman dicetak", tone: "done", dur: 1900 });
  steps.push(S.take());

  // 4 — KASUS: tidak ada data
  S.s.sql = "none";
  S.s.out = [];
  S.s.items = [wire(W1), sail(), vars("40", "Lubber", "8", { 0: "hl" }), badge(0)];
  S.snap({ line: "set", note: "sid = 40: pelaut ini tidak ada", dur: 1600 });
  S.s.items = [wire(W1.concat([R("SELECT … WHERE sid = 40"), Lm("0 baris", "err")])), sail(Object.fromEntries(SAILORS.map((_, i) => [i, "dim"]))), vars("40", "Lubber", "8", { 1: "err", 2: "err" }), badge(100, "bad")];
  S.s.sqlcode = 100;
  S.s.out = ["SQLSTATE = '02000' (no data)"];
  S.snap({ line: "q", note: "SQLCODE = 100: tidak ada data. sname masih berisi Lubber yang lama!", tone: "alert", dur: 2800 });
  S.s.out.push("sid 40 tidak ada");
  S.snap({ line: "el", note: "Karena SQLCODE diperiksa, data lama tidak ikut tercetak", tone: "done", dur: 2200 });
  steps.push(S.take());

  // 5 — DECLARE dan OPEN cursor
  S.s.sql = "cursor";
  S.s.out = [];
  S.s.sqlcode = undefined;
  const WC = [R("CONNECT TO kampus"), Lm("koneksi c1 terbuka", "ok")];
  const dim = { 0: "dim", 1: "dim", 2: "dim" };
  S.s.items = [wire(WC), vars("—", "—", "—")];
  S.snap({ line: "d", note: "Banyak baris? Deklarasikan cursor untuk query-nya", dur: 1900 });
  const WO = WC.concat([R("OPEN C"), Lm("3 baris siap", "ok")]);
  S.s.items = [wire(WO), cur(dim, "▸ posisi: sebelum baris 1"), vars("—", "—", "—")];
  S.snap({ line: "op", note: "OPEN: query dijalankan, kursor berdiri sebelum baris pertama", dur: 2500 });
  steps.push(S.take());

  // 6 — FETCH satu per satu
  let W = WO.slice();
  HIGH.forEach((r, i) => {
    W = W.concat([R("FETCH C"), Lm(r[0] + ", " + r[1], "ok")]);
    const state = {}; for (let k = 0; k < 3; k++) state[k] = k < i ? "ok" : k === i ? "hl" : "dim";
    S.s.items = [wire(W), cur(state, "▸ posisi: baris " + (i + 1)), vars("—", r[0], String(r[1]), { 1: "new", 2: "new" }), badge(0, "ok")];
    S.s.sqlcode = 0;
    S.s.fetched = i + 1;
    S.snap({ line: i ? "f2" : "f1", note: "FETCH " + (i + 1) + ": kursor maju satu baris, isinya masuk ke variabel", dur: i ? 1600 : 2300 });
    S.s.out.push(r[0] + " " + r[1]);
    S.snap({ line: ["wh", "pr"], note: "Cetak " + r[0] + ", lalu ulangi", tone: "done", dur: 1300 });
  });
  steps.push(S.take());

  // 7 — SOLUSI: akhir hasil, CLOSE, DISCONNECT
  W = W.concat([R("FETCH C"), Lm("tidak ada data", "err")]);
  S.s.items = [wire(W), cur({ 0: "ok", 1: "ok", 2: "ok" }, "▸ posisi: setelah baris terakhir"), vars("—", "Horatio", "9"), badge(100, "warn")];
  S.s.sqlcode = 100;
  S.snap({ line: ["f2", "wh"], note: "FETCH ke-4: SQLCODE = 100, perulangan berhenti", tone: "keep", dur: 2400 });
  W = W.concat([R("CLOSE C"), R("DISCONNECT c1"), Lm("koneksi ditutup", "ok")]);
  S.s.items[0] = wire(W);
  S.snap({ line: ["cl", "dc"], note: "Tutup cursor, lalu tutup koneksi: buka → kerjakan → tutup", tone: "done", dur: 2400 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 8 — scroll cursor
  S.s.sql = "scroll";
  S.s.out = [];
  S.s.fetched = 0;
  let WS = WO.slice();
  S.s.items = [wire(WS), cur(dim, "▸ posisi: sebelum baris 1"), vars("—", "—", "—")];
  S.s.sqlcode = undefined;
  S.snap({ line: ["d", "op"], note: "SCROLL CURSOR: kursor boleh bergerak ke mana saja", dur: 1900 });
  [["fl", "LAST", 2], ["fp", "PRIOR", 1], ["fa", "ABSOLUTE 1", 0]].forEach(([ln, how, k], j) => {
    WS = WS.concat([R("FETCH " + how), Lm(HIGH[k][0] + ", " + HIGH[k][1], "ok")]);
    S.s.items = [wire(WS), cur({ 0: "dim", 1: "dim", 2: "dim", [k]: "hl" }, "▸ posisi: baris " + (k + 1)), vars("—", HIGH[k][0], String(HIGH[k][1]), { 1: "new", 2: "new" }), badge(0, "ok")];
    S.s.sqlcode = 0;
    S.s.fetched = j + 1;
    S.s.out.push(HIGH[k][0] + " " + HIGH[k][1]);
    S.snap({ line: ln, note: "FETCH " + how + " → baris " + (k + 1) + ": " + HIGH[k][0], dur: 2000 });
  });
  steps.push(S.take());

  // 9 — cursor untuk UPDATE
  S.s.sql = "upd";
  S.s.out = [];
  S.s.fetched = 0;
  S.s.sqlcode = undefined;
  const LOW = SAILORS.filter((r) => r[2] < 5).map((r) => r.slice());
  const curU = (state, cap) => T("c", "Kursor C (FOR UPDATE)", ["#", "sname", "rating"], LOW.map((r, i) => [i + 1, r[1], r[2]]), { state, cap });
  let WU = WC.concat([R("OPEN C"), Lm("3 baris siap", "ok")]);
  S.s.items = [wire(WU), curU({ 0: "dim", 1: "dim", 2: "dim" }, "▸ posisi: sebelum baris 1")];
  S.snap({ line: ["d", "fu", "op"], note: "FOR UPDATE OF rating: baris yang ditunjuk kursor boleh diubah", dur: 2300 });
  LOW.forEach((r, i) => {
    WU = WU.concat([R("FETCH C"), Lm(r[1] + ", " + r[2], "ok"), R("UPDATE … WHERE CURRENT OF C")]);
    r[2] += 2;
    const state = {}; for (let k = 0; k < 3; k++) state[k] = k < i ? "ok" : k === i ? "new" : "dim";
    S.s.items = [wire(WU), curU(state, "▸ posisi: baris " + (i + 1))];
    S.s.fetched = i + 1;
    S.s.sqlcode = 0;
    S.s.out.push("UPDATE 1 · " + r[1] + " " + (r[2] - 2) + " → " + r[2]);
    S.snap({ line: i ? ["f2", "up"] : ["f1", "up"], note: r[1] + ": rating " + (r[2] - 2) + " → " + r[2] + " (baris yang sedang ditunjuk)", dur: i ? 1600 : 2300 });
  });
  WU = WU.concat([R("FETCH C"), Lm("tidak ada data", "err"), R("CLOSE C")]);
  S.s.items = [wire(WU), curU({ 0: "ok", 1: "ok", 2: "ok" }, "▸ selesai: 3 baris diubah")];
  S.s.sqlcode = 100;
  S.snap({ line: ["wh", "cl"], note: "WHERE CURRENT OF C: tidak perlu menulis ulang syarat WHERE", tone: "done", dur: 2200 });
  steps.push(S.take());

  // 10 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: ["cl", "dc"], note: "Embedded SQL + cursor: satu baris setiap FETCH", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "embedded-sql-cursor",
    renderer: "db",
    codeLang: { one: "c", none: "c", cursor: "c", scroll: "c" },
    title: "Embedded SQL & Cursor",
    subtitle: "Program C bertanya ke database, database menjawab dengan tabel. Lihat bagaimana jawaban itu masuk ke variabel program, satu baris setiap kali.",
    minutes: 18,
    level: "Menengah",
    lo: "LO 2, LO 3",
    learn: [
      { text: "Impedance mismatch: tabel vs variabel", at: 0 },
      { text: "Embedded SQL: EXEC SQL dan variabel bersama `:nama`", at: 1 },
      { text: "SQLCODE 0 dan 100, SQLSTATE '02000'", at: 3 },
      { text: "Cursor: DECLARE, OPEN, FETCH, CLOSE", at: 4 },
      { text: "Scroll cursor: LAST, PRIOR, ABSOLUTE", at: 7 },
      { text: "Mengubah data lewat cursor: FOR UPDATE OF & WHERE CURRENT OF", at: 8 }
    ],
    metrics: [
      { key: "trips", label: "Perintah ke server", icon: "→" },
      { key: "fetched", label: "Baris diambil", icon: "≡" },
      { key: "code", label: "SQLCODE", icon: "#" }
    ],
    legend: [
      { color: "#6366f1", label: "Program → server" },
      { color: "#14b8a6", label: "Server → program" },
      { color: "#f59e0b", label: "Posisi kursor" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Mismatch", title: "Tabel tidak muat di variabel",
        text: [
          "Aplikasi ditulis dalam bahasa pemrograman biasa (Java, C, COBOL), disebut **host language**. SQL hanya dipakai untuk bicara dengan database.",
          "Masalahnya, query SQL menjawab dengan **tabel** (bisa banyak baris), sedangkan variabel C seperti `sname` hanya menampung **satu nilai**. Tipe datanya juga berbeda (CHAR vs char[]). Perbedaan model ini disebut **impedance mismatch**."
        ],
        callout: { type: "ANALOGI", text: "Server mengirim satu truk berisi kardus, tetapi program hanya punya satu keranjang. Kardus harus dipindahkan satu per satu." },
        changed: [["+", "Hasil query 3 baris"], ["+", "Variabel :sname, :rating"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "EXEC SQL", title: "Embedded SQL & koneksi",
        text: [
          "**Embedded SQL**: perintah SQL ditulis langsung di dalam kode C dengan awalan `EXEC SQL`. Sebelum dikompilasi, **precompiler** memisahkan perintah-perintah itu dan menyerahkannya ke DBMS.",
          "Variabel yang dipakai bersama oleh C dan SQL (**shared variable**) dideklarasikan di antara `BEGIN` dan `END DECLARE SECTION`. Urutan kerja selalu sama: **buka koneksi** (`CONNECT`), kirim perintah, lalu **tutup koneksi**."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Contoh nyata: Pro*C (Oracle), ECPG (PostgreSQL). MySQL tidak mendukung embedded SQL. Untuk Java, standarnya disebut SQLJ." },
        changed: [["+", "Koneksi c1 terbuka"], ["~", "Perintah ke server 0 → 1"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "SELECT INTO", title: "Mengambil satu baris",
        text: [
          "Untuk satu baris cukup `SELECT … INTO`. Di dalam SQL, variabel C ditulis dengan **titik dua**: `:sid`, `:sname`, `:rating`. Nilai `:sid = 31` dikirim ke server, lalu kolom hasilnya dimasukkan ke `:sname` dan `:rating`.",
          "Setelah perintah, DBMS mengisi **SQLCODE**. Nilai `0` artinya berhasil, sehingga `Lubber 8` aman dicetak."
        ],
        changed: [["+", ":sname = Lubber, :rating = 8"], ["+", "SQLCODE = 0"]],
        frames: steps[2]
      },
      {
        kind: "KASUS", short: "Tidak ada", title: "Kasus: data tidak ditemukan",
        text: [
          "Dengan `sid = 40`, query menghasilkan **0 baris**. DBMS memberi tahu lewat `SQLCODE = 100` (tidak ada data lagi) atau `SQLSTATE = '02000'`. Nilai SQLCODE negatif berarti terjadi error.",
          "Perhatikan: `:sname` **masih berisi Lubber** dari perintah sebelumnya. Jika program langsung mencetak tanpa memeriksa SQLCODE, data yang salah ikut tampil."
        ],
        callout: { type: "IDE KUNCI", text: "Selalu periksa SQLCODE/SQLSTATE setelah setiap perintah SQL. Variabel tidak dikosongkan otomatis." },
        changed: [["~", "SQLCODE 0 → 100"], ["+", "SQLSTATE '02000'"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "OPEN cursor", title: "Cursor untuk banyak baris",
        text: [
          "Untuk hasil banyak baris dipakai **cursor**: penunjuk ke satu baris dalam hasil query. `DECLARE C CURSOR FOR …` hanya mendaftarkan query-nya.",
          "`OPEN C` menjalankan query di server. Kursor berdiri **sebelum baris pertama**, belum menunjuk data apa pun."
        ],
        callout: { type: "ANALOGI", text: "Kursor seperti jari yang menunjuk baris di daftar hadir. Setelah OPEN, jari diletakkan di atas baris pertama, belum menyentuh nama siapa pun." },
        changed: [["+", "Kursor C: 3 baris"], ["+", "Posisi: sebelum baris 1"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "FETCH", title: "FETCH satu per satu",
        text: [
          "`FETCH FROM C INTO :sname, :rating` menggeser kursor **satu baris ke depan** dan menyalin isinya ke variabel C. Perulangan `while (SQLCODE == 0)` mencetak lalu melakukan FETCH lagi.",
          "Tiga FETCH menghasilkan Rusty 10, Zorba 10, Horatio 9. Inilah jembatan antara tabel dan variabel: **satu baris setiap kali**."
        ],
        changed: [["+", "3 baris dicetak"], ["~", "Baris diambil 0 → 3"]],
        frames: steps[5]
      },
      {
        kind: "SOLUSI", short: "CLOSE", title: "Sampai habis, lalu tutup",
        text: [
          "FETCH keempat tidak menemukan baris lagi: `SQLCODE = 100`, sehingga perulangan berhenti. Pola yang sama dengan langkah 4.",
          "Program menutup cursor (`CLOSE C`), lalu menutup koneksi (`DISCONNECT`). Urutan lengkap dari slide: **buka koneksi → kirim perintah → tutup koneksi**."
        ],
        changed: [["~", "SQLCODE 0 → 100"], ["+", "CLOSE C, DISCONNECT c1"]],
        frames: steps[6]
      },
      {
        kind: "TEKNIK", short: "SCROLL", title: "Scroll cursor",
        text: [
          "FETCH biasa hanya maju (`NEXT`). Dengan `SCROLL CURSOR`, kita boleh menyebut arah: `FIRST`, `LAST`, `PRIOR`, `ABSOLUTE i`, atau `RELATIVE i`.",
          "`FETCH LAST` → Horatio (baris 3), `FETCH PRIOR` → Zorba (baris 2), `FETCH ABSOLUTE 1` → Rusty (baris 1)."
        ],
        changed: [["+", "FETCH LAST, PRIOR, ABSOLUTE 1"]],
        frames: steps[7]
      },
      {
        kind: "TEKNIK", short: "FOR UPDATE", title: "Mengubah baris lewat cursor",
        text: [
          "Contoh slide (program E2) menaikkan gaji karyawan satu per satu lewat cursor. Caranya: deklarasikan cursor dengan `FOR UPDATE OF <kolom>`, lalu ubah baris yang sedang ditunjuk dengan `UPDATE … WHERE CURRENT OF C`.",
          "Di sini, pelaut dengan rating < 5 (Brutus, Art, Bob) masing-masing dinaikkan 2: 1 → 3, 3 → 5, 3 → 5. Program tidak perlu menulis ulang syarat pencarian; yang diubah selalu **baris tempat kursor berdiri**."
        ],
        changed: [["+", "FOR UPDATE OF rating"], ["~", "Rating Brutus 1 → 3, Art 3 → 5, Bob 3 → 5"]],
        frames: steps[8]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Embedded SQL menyisipkan SQL ke dalam program; cursor menjembatani hasil berupa tabel dengan variabel yang hanya menampung satu nilai."],
        bullets: [
          "Impedance mismatch: SQL bekerja dengan tabel, bahasa pemrograman dengan nilai tunggal.",
          "`EXEC SQL` + variabel bersama berawalan `:`.",
          "SQLCODE 0 = berhasil, 100 = tidak ada data, negatif = error.",
          "Cursor: DECLARE → OPEN → FETCH berulang → CLOSE; FOR UPDATE OF + WHERE CURRENT OF untuk mengubah baris.",
          "Urutan interaksi: buka koneksi → kirim perintah → tutup koneksi."
        ],
        quiz: [
          { q: "Setelah `OPEN C`, kursor berada di…", options: ["Baris pertama", "Sebelum baris pertama", "Baris terakhir", "Belum ada hasil"], answer: 1, why: "OPEN menjalankan query dan meletakkan kursor sebelum baris pertama; FETCH pertama memindahkannya ke baris 1." },
          { q: "SQLCODE = 100 berarti…", options: ["Berhasil", "Error sintaks", "Tidak ada data lagi", "Koneksi putus"], answer: 2, why: "100 (atau SQLSTATE '02000') = no more data." },
          { q: "Kenapa variabel C ditulis `:sname` di dalam perintah SQL?", options: ["Agar menjadi komentar", "Menandai shared variable milik program", "Menandai kolom tabel", "Agar nilainya NULL"], answer: 1, why: "Titik dua membedakan variabel program dari nama kolom atau tabel." }
        ],
        changed: [],
        frames: steps[9]
      }
    ],
    next: "Pelajaran berikutnya: **Dynamic SQL & JDBC**, yaitu query yang baru disusun saat program berjalan, dan bahaya SQL injection."
  });
})();
