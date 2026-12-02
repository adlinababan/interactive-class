/* Pelajaran: Dynamic SQL di C, SQLJ & SQL/CLI (Modul 10 · Sesi 10 · LO 2, LO 3)
 * Mengikuti slide "Specifying Queries at Runtime Using Dynamic SQL" (program E3: PREPARE … FROM, EXECUTE),
 * "SQLJ: Embedding SQL Commands in Java" (J1), "Retrieving Multiple Tuples in SQLJ Using Iterators" (named J2A,
 * positional J2B), dan "SQL/CLI: Using C as the Host Language" (environment, connection, statement, description record; CLI2).
 * Pemanggilan fungsi SQL/CLI ditulis ringkas seperti di buku Elmasri & Navathe. Semua query dan hasilnya dijalankan
 * di PostgreSQL 16 (UPDATE dinamis lewat EXECUTE, rating > 7, rating > 8); SQLJ dan SQL/CLI sendiri tidak dijalankan.
 */
(function () {
  const SAILORS = [[22, "Dustin", 7], [29, "Brutus", 1], [31, "Lubber", 8], [32, "Andy", 8], [58, "Rusty", 10],
    [64, "Horatio", 7], [71, "Zorba", 10], [74, "Horatio", 9], [85, "Art", 3], [95, "Bob", 3]];
  const T = (id, title, cols, rows, extra) => Object.assign({ id, type: "table", title, cols, rows }, extra || {});
  const st = (rows, fn) => Object.fromEntries(rows.map((r, i) => [i, fn(r, i)]).filter((e) => e[1]));
  const wire = (msgs, left) => ({ id: "w", type: "wire", title: "Program ↔ Server", left, right: "Server DB", msgs });
  const R = (text, tone) => ({ dir: "r", text, tone });
  const Lm = (text, tone) => ({ dir: "l", text, tone });
  const sail = (rows, fn) => T("s", "Sailors", ["sid", "sname", "rating"], rows, { state: fn ? st(rows, fn) : undefined });
  const it = (title, rows, state, cap) => T("it", title, ["#", "sname", "rating"], rows.map((r, i) => [i + 1, r[0], r[1]]), { state, cap });
  const vars = (title, rows, state) => T("v", title, ["variabel", "nilai"], rows, { state });
  const HIGH = SAILORS.filter((r) => r[2] > 8).map((r) => [r[1], r[2]]);
  const GT7 = SAILORS.filter((r) => r[2] > 7).map((r) => [r[1], r[2]]);
  const CMD = "UPDATE Sailors SET rating = 9 WHERE sid = 85";

  // ---------- kode ----------
  const CODE = {
    dyn: [
      ["ds", "EXEC SQL BEGIN DECLARE SECTION;"],
      ["ds", "    varchar teks[256];"],
      ["ds", "EXEC SQL END DECLARE SECTION;"],
      ["", ""],
      ["pr", "prompt(\"Masukkan perintah: \", teks);"],
      ["pp", "EXEC SQL PREPARE perintah FROM :teks;"],
      ["ex", "EXEC SQL EXECUTE perintah;"]
    ],
    j1: [
      ["sid", "int sid = 31;"],
      ["", "String nama;  int rating;"],
      ["try", "try {"],
      ["q", "    #sql { SELECT sname, rating INTO :nama, :rating"],
      ["q", "           FROM Sailors WHERE sid = :sid };"],
      ["pr", "    System.out.println(nama + \" \" + rating);"],
      ["ca", "} catch (SQLException se) {"],
      ["ca2", "    System.out.println(\"sid tidak ada: \" + sid);"],
      ["", "}"]
    ],
    j2a: [
      ["dec", "#sql iterator Pelaut (String sname, int rating);"],
      ["", ""],
      ["", "Pelaut p = null;"],
      ["q", "#sql p = { SELECT sname, rating FROM Sailors"],
      ["q", "           WHERE rating > 8 ORDER BY sid };"],
      ["nx", "while (p.next())"],
      ["pr", "    System.out.println(p.sname() + \" \" + p.rating());"],
      ["cl", "p.close();"]
    ],
    j2b: [
      ["dec", "#sql iterator PelautPos (String, int);"],
      ["", ""],
      ["", "PelautPos q = null;"],
      ["q", "#sql q = { SELECT sname, rating FROM Sailors"],
      ["q", "           WHERE rating > 8 ORDER BY sid };"],
      ["f1", "#sql { FETCH :q INTO :nama, :rating };"],
      ["wh", "while (!q.endFetch()) {"],
      ["pr", "    System.out.println(nama + \" \" + rating);"],
      ["f2", "    #sql { FETCH :q INTO :nama, :rating };"],
      ["", "}"],
      ["cl", "q.close();"]
    ],
    cli: [
      ["h", "SQLHENV env1;  SQLHDBC con1;  SQLHSTMT stmt1;  SQLRETURN ret;"],
      ["", ""],
      ["a1", "SQLAllocHandle(SQL_HANDLE_ENV, SQL_NULL_HANDLE, &env1);"],
      ["a2", "SQLAllocHandle(SQL_HANDLE_DBC, env1, &con1);"],
      ["cn", "SQLConnect(con1, \"kampus\", SQL_NTS, \"dosen\", SQL_NTS, \"rahasia\", SQL_NTS);"],
      ["a3", "SQLAllocHandle(SQL_HANDLE_STMT, con1, &stmt1);"],
      ["", ""],
      ["pp", "SQLPrepare(stmt1, \"SELECT sname, rating FROM Sailors WHERE rating > ? ORDER BY sid\", SQL_NTS);"],
      ["bp", "SQLBindParameter(stmt1, 1, SQL_INTEGER, &batas, 4, &len1);"],
      ["ex", "ret = SQLExecute(stmt1);"],
      ["bc", "SQLBindCol(stmt1, 1, SQL_CHAR, &sname, 11, &len2);"],
      ["bc", "SQLBindCol(stmt1, 2, SQL_INTEGER, &rating, 4, &len3);"],
      ["f1", "ret = SQLFetch(stmt1);"],
      ["wh", "while (!ret) {"],
      ["pr", "    printf(\"%s %d\\n\", sname, rating);"],
      ["f2", "    ret = SQLFetch(stmt1);"],
      ["", "}"]
    ],
    cmp: [
      ["c1", "-- Embedded SQL (C)  : EXEC SQL …      → dicek precompiler"],
      ["c2", "-- SQLJ (Java)       : #sql { … }       → dicek precompiler"],
      ["c3", "-- JDBC (Java)       : string ke method → dicek saat runtime"],
      ["c4", "-- SQL/CLI (C)       : string ke fungsi → dicek saat runtime"]
    ]
  };

  const metricsOf = (f) => {
    const w = (f.items || []).find((x) => x.type === "wire");
    return { trips: w ? w.msgs.filter((m) => m.dir === "r").length : 0, fetched: f.fetched || 0, out: (f.out || []).filter((l) => !/^[!(]/.test(l)).length };
  };
  const S = DBStory({ items: [], sql: "dyn", out: [], fetched: 0 }, metricsOf);
  const steps = [];
  const PC = "Program C", PJ = "Program Java (SQLJ)";

  // 1 — MASALAH: perintah diketik saat runtime (program C)
  const box = (tone) => ({ id: "t", type: "str", title: "teks", cap: "diketik pengguna saat program berjalan", parts: [{ t: CMD, tone }] });
  S.s.items = [box("hl"), wire([R("CONNECT TO kampus"), Lm("koneksi c1 terbuka", "ok")], PC)];
  S.snap({ line: "pr", note: "Program C: perintah UPDATE baru diketahui saat runtime", dur: 2300 });
  S.snap({ line: "ds", note: "EXEC SQL biasa harus ditulis tetap sebelum kompilasi. Bagaimana menjalankan isi variabel?", tone: "alert", dur: 2600 });
  steps.push(S.take());

  // 2 — PREPARE dan EXECUTE
  let W = [R("CONNECT TO kampus"), Lm("koneksi c1 terbuka", "ok"), R("PREPARE perintah FROM :teks"), Lm("sintaks OK", "ok")];
  const k85 = SAILORS.findIndex((r) => r[0] === 85);
  S.s.items = [box("ok"), wire(W, PC), sail(SAILORS, (r) => (r[0] === 85 ? "hl" : null))];
  S.snap({ line: "pp", note: "PREPARE: server memeriksa dan menyiapkan teks sebagai perintah SQL", dur: 2400 });
  W = W.concat([R("EXECUTE perintah"), Lm("UPDATE 1", "ok")]);
  const after = SAILORS.map((r) => (r[0] === 85 ? [85, "Art", 9] : r));
  S.s.items = [box("ok"), wire(W, PC), sail(after, (r) => (r[0] === 85 ? "new" : null))];
  S.s.out = ["UPDATE 1 baris"];
  S.snap({ line: "ex", note: "EXECUTE: rating Art 3 → 9", tone: "done", dur: 2300 });
  steps.push(S.take());

  // 3 — SQLJ satu baris
  S.s.sql = "j1";
  S.s.out = [];
  const WJ = [R("koneksi (default context)"), Lm("terhubung", "ok")];
  S.s.items = [wire(WJ, PJ), sail(SAILORS), vars("Variabel Java", [["sid", "31"], ["nama", "—"], ["rating", "—"]], { 0: "hl" })];
  S.snap({ line: "sid", note: "SQLJ: SQL ditulis langsung di dalam Java dengan awalan #sql", dur: 2000 });
  S.s.items = [wire(WJ.concat([R("SELECT … WHERE sid = 31"), Lm("1 baris", "ok")]), PJ), sail(SAILORS, (r) => (r[0] === 31 ? "ok" : null)), vars("Variabel Java", [["sid", "31"], ["nama", "Lubber"], ["rating", "8"]], { 1: "ok", 2: "ok" })];
  S.s.out = ["Lubber 8"];
  S.snap({ line: ["q", "pr"], note: ":nama dan :rating terisi, seperti embedded SQL di C", tone: "done", dur: 2300 });
  S.s.items = [wire(WJ.concat([R("SELECT … WHERE sid = 31"), Lm("1 baris", "ok"), R("SELECT … WHERE sid = 40"), Lm("SQLException: tidak ada data", "err")]), PJ), sail(SAILORS, () => "dim"), vars("Variabel Java", [["sid", "40"], ["nama", "Lubber"], ["rating", "8"]], { 0: "hl" })];
  S.s.out = ["Lubber 8", "sid tidak ada: 40"];
  S.snap({ line: ["ca", "ca2"], note: "Bila sid = 40: bukan SQLCODE, melainkan exception yang ditangkap catch", tone: "keep", dur: 2600 });
  steps.push(S.take());

  // 4 — named iterator
  S.s.sql = "j2a";
  S.s.out = [];
  const dim3 = { 0: "dim", 1: "dim", 2: "dim" };
  S.s.items = [wire(WJ, PJ), T("dc", "Iterator Pelaut", ["kolom", "tipe"], [["sname", "String"], ["rating", "int"]], { state: { 0: "new", 1: "new" } })];
  S.snap({ line: "dec", note: "Named iterator: kolom disebut dengan nama dan tipenya", dur: 2200 });
  let WN = WJ.concat([R("SELECT … rating > 8"), Lm("3 baris", "ok")]);
  S.s.items = [wire(WN, PJ), it("Iterator p", HIGH, dim3, "▸ sebelum baris 1")];
  S.snap({ line: "q", note: "Iterator p terikat ke hasil query", dur: 1800 });
  HIGH.forEach((r, i) => {
    const s2 = {}; for (let k = 0; k < 3; k++) s2[k] = k < i ? "ok" : k === i ? "hl" : "dim";
    S.s.items = [wire(WN, PJ), it("Iterator p", HIGH, s2, "▸ baris " + (i + 1))];
    S.s.fetched = i + 1;
    S.s.out.push(r[0] + " " + r[1]);
    S.snap({ line: ["nx", "pr"], note: i ? "p.next() lagi" : "p.next(), lalu ambil kolom lewat method p.sname() dan p.rating()", dur: i ? 1300 : 2400 });
  });
  steps.push(S.take());

  // 5 — positional iterator
  S.s.sql = "j2b";
  S.s.out = [];
  S.s.fetched = 0;
  S.s.items = [wire(WN, PJ), T("dc", "Iterator PelautPos", ["posisi", "tipe"], [[1, "String"], [2, "int"]], { state: { 0: "new", 1: "new" } })];
  S.snap({ line: "dec", note: "Positional iterator: hanya tipe, urutannya yang menentukan", dur: 2200 });
  HIGH.forEach((r, i) => {
    const s2 = {}; for (let k = 0; k < 3; k++) s2[k] = k < i ? "ok" : k === i ? "hl" : "dim";
    S.s.items = [wire(WN, PJ), it("Iterator q", HIGH, s2, "▸ baris " + (i + 1)), vars("Variabel Java", [["nama", r[0]], ["rating", String(r[1])]], { 0: "new", 1: "new" })];
    S.s.fetched = i + 1;
    S.s.out.push(r[0] + " " + r[1]);
    S.snap({ line: i ? ["f2", "pr"] : ["f1", "pr"], note: i ? "FETCH berikutnya" : "#sql { FETCH :q INTO :nama, :rating }: persis seperti cursor di C", dur: i ? 1300 : 2400 });
  });
  S.s.items = [wire(WN, PJ), it("Iterator q", HIGH, { 0: "ok", 1: "ok", 2: "ok" }, "▸ habis"), vars("Variabel Java", [["nama", "Horatio"], ["rating", "9"]])];
  S.snap({ line: ["wh", "cl"], note: "q.endFetch() bernilai true → perulangan berhenti", tone: "done", dur: 2000 });
  steps.push(S.take());

  // 6 — SQL/CLI: handle dan record
  S.s.sql = "cli";
  S.s.out = [];
  S.s.fetched = 0;
  const REC = [["Environment", "env1", "melacak koneksi-koneksi"], ["Connection", "con1", "info satu koneksi"], ["Statement", "stmt1", "info satu perintah SQL"], ["Description", "(dalam stmt1)", "info kolom hasil & parameter"]];
  const rec = (n, hl) => T("rec", "Record SQL/CLI", ["record", "handle", "menyimpan"], REC.slice(0, n), { state: hl });
  S.s.items = [rec(1, { 0: "new" }), wire([], "Program C (SQL/CLI)")];
  S.snap({ line: "a1", note: "SQL/CLI: semua lewat pemanggilan fungsi. Pertama, environment record", dur: 2100 });
  S.s.items = [rec(2, { 1: "new" }), wire([], "Program C (SQL/CLI)")];
  S.snap({ line: "a2", note: "Connection record di dalam environment", dur: 1600 });
  const WC = [R("SQLConnect(kampus, dosen)"), Lm("SQL_SUCCESS", "ok")];
  S.s.items = [rec(2, { 1: "ok" }), wire(WC, "Program C (SQL/CLI)")];
  S.snap({ line: "cn", note: "SQLConnect memakai handle con1", tone: "done", dur: 1700 });
  S.s.items = [rec(4, { 2: "new", 3: "new" }), wire(WC, "Program C (SQL/CLI)")];
  S.snap({ line: "a3", note: "Statement record (beserta description record) untuk satu perintah", dur: 2100 });
  steps.push(S.take());

  // 7 — SOLUSI: prepare, bind, execute, fetch
  const vC = (sn, rt, state) => vars("Variabel C (terikat)", [["batas", "7"], ["sname", sn], ["rating", rt]], state);
  let WX = WC.concat([R("SQLPrepare: … rating > ?"), Lm("siap", "ok")]);
  S.s.items = [wire(WX, "Program C (SQL/CLI)"), vC("—", "—", { 0: "new" })];
  S.snap({ line: ["pp", "bp"], note: "Query dengan ?, lalu SQLBindParameter mengikat ? ke variabel batas = 7", dur: 2500 });
  WX = WX.concat([R("SQLExecute(stmt1)"), Lm("5 baris", "ok")]);
  const dim5 = Object.fromEntries(GT7.map((_, i) => [i, "dim"]));
  S.s.items = [wire(WX, "Program C (SQL/CLI)"), it("Hasil di stmt1", GT7, dim5, "▸ sebelum baris 1"), vC("—", "—", { 1: "hl", 2: "hl" })];
  S.snap({ line: ["ex", "bc"], note: "SQLBindCol: kolom 1 → sname, kolom 2 → rating", dur: 2300 });
  GT7.forEach((r, i) => {
    const s2 = {}; for (let k = 0; k < GT7.length; k++) s2[k] = k < i ? "ok" : k === i ? "hl" : "dim";
    S.s.items = [wire(WX, "Program C (SQL/CLI)"), it("Hasil di stmt1", GT7, s2, "▸ baris " + (i + 1)), vC(r[0], String(r[1]), { 1: "new", 2: "new" })];
    S.s.fetched = i + 1;
    S.s.out.push(r[0] + " " + r[1]);
    if (i < 2 || i === GT7.length - 1) S.snap({ line: i ? ["f2", "pr"] : ["f1", "pr"], note: i < 2 ? "SQLFetch: kolom otomatis masuk ke variabel yang diikat" : "Sampai baris ke-5, lalu SQLFetch tidak lagi berhasil", tone: i === GT7.length - 1 ? "done" : undefined, dur: i ? 1400 : 2300 });
  });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 8 — perbandingan
  S.s.sql = "cmp";
  S.s.out = [];
  S.s.fetched = 0;
  const CMP = [["Embedded SQL", "C", "EXEC SQL …", "precompiler", "SQLCODE / SQLSTATE"], ["SQLJ", "Java", "#sql { … }", "precompiler", "SQLException"],
    ["JDBC", "Java", "string ke method", "saat runtime", "SQLException"], ["SQL/CLI", "C", "string ke fungsi", "saat runtime", "nilai SQLRETURN"]];
  const cmp = (state) => T("cmp", "Empat cara memanggil SQL dari program", ["cara", "bahasa", "SQL ditulis sebagai", "SQL diperiksa", "tanda error"], CMP, { state });
  S.s.items = [cmp({ 0: "hl", 1: "hl" })];
  S.snap({ line: ["c1", "c2"], note: "Tertanam (embedded): diperiksa sebelum program dijalankan", dur: 2300 });
  S.s.items = [cmp({ 2: "hl", 3: "hl" })];
  S.snap({ line: ["c3", "c4"], note: "Pustaka fungsi (API): lebih fleksibel, kesalahan SQL baru ketahuan saat runtime", dur: 2500 });
  steps.push(S.take());

  // 9 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: "f1", note: "Idenya sama: kirim SQL, ambil hasil satu baris setiap kali", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "sqlj-sql-cli",
    renderer: "db",
    codeLang: { dyn: "c", j1: "java", j2a: "java", j2b: "java", cli: "c" },
    title: "Dynamic SQL di C, SQLJ & SQL/CLI",
    subtitle: "Tiga variasi dari slide: menjalankan perintah yang diketik saat runtime di program C, SQL yang tertanam di Java, dan SQL lewat pemanggilan fungsi di C.",
    minutes: 15,
    level: "Menengah",
    lo: "LO 2, LO 3",
    learn: [
      { text: "Dynamic SQL di embedded C: PREPARE … FROM dan EXECUTE", at: 1 },
      { text: "SQLJ: #sql dan penanganan error dengan SQLException", at: 2 },
      { text: "Named iterator vs positional iterator", at: 3 },
      { text: "SQL/CLI: environment, connection, statement, description record", at: 5 },
      { text: "SQLPrepare, SQLBindParameter, SQLBindCol, SQLFetch", at: 6 }
    ],
    metrics: [
      { key: "trips", label: "Perintah ke server", icon: "→" },
      { key: "fetched", label: "Baris diambil", icon: "≡" },
      { key: "out", label: "Baris dicetak", icon: "›" }
    ],
    legend: [
      { color: "#6366f1", label: "Program → server" },
      { color: "#14b8a6", label: "Server → program" },
      { color: "#f59e0b", label: "Baris yang ditunjuk" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Perintah runtime", title: "Perintah yang diketik saat runtime",
        text: [
          "Di pelajaran JDBC, query disusun saat runtime di Java. Bagaimana di program C dengan embedded SQL? Contoh slide (program E3): pengguna mengetik **perintah UPDATE utuh** ke dalam variabel `teks`.",
          "Perintah `EXEC SQL` biasa sudah harus tertulis tetap saat kompilasi, sehingga isi variabel tidak bisa langsung dijalankan."
        ],
        changed: [["+", "teks = \"UPDATE Sailors SET rating = 9 WHERE sid = 85\""]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "PREPARE", title: "PREPARE … FROM lalu EXECUTE",
        text: [
          "`EXEC SQL PREPARE perintah FROM :teks` meminta server **memeriksa dan menyiapkan** isi variabel sebagai perintah SQL bernama `perintah`. `EXEC SQL EXECUTE perintah` lalu menjalankannya.",
          "Rating Art berubah 3 → 9. Konsekuensinya, kesalahan ketik di dalam `teks` baru ketahuan **saat runtime**, bukan saat kompilasi."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Slide menyebut dua jenis: dynamic update (seperti contoh ini) dan dynamic query. Dynamic query lebih rumit karena jumlah dan tipe kolom hasilnya belum diketahui saat program ditulis." },
        changed: [["+", "PREPARE, EXECUTE"], ["~", "Rating Art 3 → 9"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "SQLJ", title: "SQLJ: SQL tertanam di Java",
        text: [
          "**SQLJ** adalah standar untuk menanam SQL di dalam Java, mirip embedded SQL di C. Perintahnya diawali `#sql { … }`, variabel Java tetap ditulis dengan titik dua: `:nama`, `:rating`. Untuk sid 31 hasilnya `Lubber 8`.",
          "Bedanya: SQLJ memakai **exception** Java. Saat sid 40 tidak ditemukan, yang terjadi adalah `SQLException` yang ditangkap `catch`, bukan pemeriksaan SQLCODE."
        ],
        changed: [["+", "Output: Lubber 8"], ["+", "SQLException ditangkap: sid tidak ada: 40"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Named", title: "Named iterator",
        text: [
          "Untuk banyak baris, SQLJ memakai **iterator**, yaitu objek yang terhubung ke kumpulan baris hasil query. **Named iterator** dideklarasikan dengan nama dan tipe kolom: `#sql iterator Pelaut (String sname, int rating)`.",
          "`p.next()` maju satu baris, lalu kolom diambil dengan **method bernama sama**: `p.sname()`, `p.rating()`. Hasil: Rusty 10, Zorba 10, Horatio 9."
        ],
        callout: { type: "ANALOGI", text: "Named iterator seperti formulir berlabel: ambil isian kotak \"nama\" dan kotak \"rating\". Positional iterator seperti daftar tanpa label: isian pertama, isian kedua." },
        changed: [["+", "Iterator Pelaut (sname, rating)"], ["+", "3 baris dicetak"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Positional", title: "Positional iterator",
        text: [
          "**Positional iterator** hanya menyebut tipe kolom menurut urutannya: `#sql iterator PelautPos (String, int)`.",
          "Isinya diambil dengan `#sql { FETCH :q INTO :nama, :rating }`, persis seperti cursor di C, dan perulangan berhenti saat `q.endFetch()` bernilai true."
        ],
        changed: [["+", "Iterator PelautPos (String, int)"], ["+", "FETCH … INTO, endFetch()"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "CLI record", title: "SQL/CLI: handle dan record",
        text: [
          "**SQL/CLI** (Call Level Interface) adalah bagian standar SQL untuk pendekatan pustaka fungsi di C, berkerabat dekat dengan ODBC. Tidak ada `EXEC SQL`; semua lewat pemanggilan fungsi.",
          "Program menyiapkan empat **record**: *environment* (melacak koneksi), *connection* (satu koneksi), *statement* (satu perintah SQL), dan *description* (info kolom dan parameter). Program memegangnya lewat **handle**, yaitu penunjuk C: `env1`, `con1`, `stmt1`."
        ],
        changed: [["+", "env1 → con1 → stmt1"], ["+", "SQLConnect berhasil"]],
        frames: steps[5]
      },
      {
        kind: "SOLUSI", short: "Bind & fetch", title: "Prepare, bind, execute, fetch",
        text: [
          "`SQLPrepare` mengirim query dengan tanda `?`. `SQLBindParameter` **mengikat** tanda `?` ke variabel `batas` (= 7), lalu `SQLExecute` menjalankannya: 5 baris.",
          "`SQLBindCol` mengikat kolom hasil ke variabel C. Setiap `SQLFetch` otomatis mengisi `sname` dan `rating`: Lubber 8, Andy 8, Rusty 10, Zorba 10, Horatio 9. Polanya sama dengan PreparedStatement di JDBC."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Pemanggilan fungsi di sini diringkas seperti di buku Elmasri & Navathe. Fungsi aslinya (misalnya SQLBindParameter) punya beberapa parameter tambahan." },
        changed: [["+", "Parameter ? = 7"], ["+", "5 baris dicetak"]],
        frames: steps[6]
      },
      {
        kind: "TEKNIK", short: "Bandingkan", title: "Empat cara memanggil SQL",
        text: [
          "**Embedded SQL** dan **SQLJ** menanam SQL di dalam kode, sehingga precompiler bisa memeriksanya sebelum program dijalankan. Error ditandai lewat SQLCODE (C) atau SQLException (Java).",
          "**JDBC** dan **SQL/CLI** mengirim SQL sebagai string ke fungsi pustaka. Lebih fleksibel untuk query yang disusun saat runtime, tetapi kesalahan SQL baru ketahuan saat program berjalan."
        ],
        changed: [["+", "Tabel perbandingan 4 cara"]],
        frames: steps[7]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Bentuk penulisannya berbeda-beda, tetapi polanya sama: siapkan perintah, kirim ke server, lalu ambil hasilnya satu baris setiap kali."],
        bullets: [
          "Dynamic SQL di C: `PREPARE nama FROM :teks`, lalu `EXECUTE nama`.",
          "SQLJ: `#sql { … }`, error lewat SQLException.",
          "Named iterator: akses kolom lewat nama; positional iterator: lewat FETCH … INTO.",
          "SQL/CLI: environment → connection → statement (+ description) record, dipegang lewat handle.",
          "SQLPrepare → SQLBindParameter → SQLExecute → SQLBindCol → SQLFetch."
        ],
        quiz: [
          { q: "Di SQLJ, data yang tidak ditemukan pada SELECT … INTO ditandai dengan…", options: ["SQLCODE = 100", "SQLException", "Nilai NULL", "Program berhenti tanpa pesan"], answer: 1, why: "SQLJ memakai mekanisme exception Java; contoh slide menangkapnya dengan catch (SQLException se)." },
          { q: "Iterator yang mengambil kolom lewat method seperti `p.sname()` adalah…", options: ["Positional iterator", "Named iterator", "Scroll cursor", "Statement record"], answer: 1, why: "Named iterator mendeklarasikan nama kolom sehingga tersedia method dengan nama yang sama." },
          { q: "Record SQL/CLI yang menyimpan informasi satu perintah SQL adalah…", options: ["Environment record", "Connection record", "Statement record", "Handle record"], answer: 2, why: "Statement record dialokasikan dengan SQL_HANDLE_STMT di dalam sebuah koneksi." }
        ],
        changed: [],
        frames: steps[8]
      }
    ],
    next: "Pelajaran berikutnya: **Stored Procedure & Function**, yaitu memindahkan logika ke dalam database agar 11 perjalanan cukup menjadi 1."
  });
})();
