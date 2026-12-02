/* Pelajaran: Stored Procedure & Function (Modul 10 · Sesi 10 · LO 2, LO 3)
 * Mengikuti slide "Database Stored Procedures and SQL/PSM", "Declaring stored procedures", parameter IN/OUT/INOUT,
 * CALL, IF … ELSEIF … END IF, konstruksi perulangan, dan "Comparing the Three Approaches".
 * Data: Sailors dan Reserves (R&G). Kode ditulis dalam sintaks SQL/PSM seperti slide; perilakunya diuji
 * dengan fungsi dan prosedur PL/pgSQL yang setara di PostgreSQL 16 (hasil kategori dan rating setelah CALL).
 */
(function () {
  const SAILORS = [[22, "Dustin", 7], [29, "Brutus", 1], [31, "Lubber", 8], [32, "Andy", 8], [58, "Rusty", 10],
    [64, "Horatio", 7], [71, "Zorba", 10], [74, "Horatio", 9], [85, "Art", 3], [95, "Bob", 3]];
  const RES = [[22, 101], [22, 102], [22, 103], [22, 104], [31, 102], [31, 103], [31, 104], [64, 101], [64, 102], [74, 103]];
  const cnt = (sid) => RES.filter((r) => r[0] === sid).length;
  const kat = (sid) => (cnt(sid) >= 3 ? "SETIA" : cnt(sid) >= 1 ? "AKTIF" : "BARU");
  const T = (id, title, cols, rows, extra) => Object.assign({ id, type: "table", title, cols, rows }, extra || {});
  const st = (rows, fn) => Object.fromEntries(rows.map((r, i) => [i, fn(r, i)]).filter((e) => e[1]));
  const wire = (msgs, left) => ({ id: "w", type: "wire", title: "Program ↔ Server", left: left || "Program Java", right: "Server DB", msgs });
  const R = (text, tone) => ({ dir: "r", text, tone });
  const Lm = (text, tone) => ({ dir: "l", text, tone });
  const sail = (rows, fn, title) => T("s", title || "Sailors", ["sid", "sname", "rating"], rows || SAILORS, { state: fn ? st(rows || SAILORS, fn) : undefined });
  const res = (fn) => T("r", "Reserves", ["sid", "bid"], RES, { state: fn ? st(RES, fn) : undefined });
  const local = (rows, state) => T("v", "Variabel di dalam fungsi", ["nama", "nilai"], rows, { state });
  const KATROWS = SAILORS.map((s) => [s[1], kat(s[0])]);

  // ---------- kode ----------
  const FUNC = [
    ["f0", "CREATE FUNCTION Kategori (IN p_sid INTEGER)"],
    ["f0", "RETURNS VARCHAR(6)"],
    ["", "BEGIN"],
    ["dc", "    DECLARE n INTEGER;"],
    ["sc", "    SELECT COUNT(*) INTO n"],
    ["sc", "    FROM   Reserves WHERE sid = p_sid;"],
    ["i1", "    IF n >= 3 THEN RETURN 'SETIA';"],
    ["i2", "    ELSEIF n >= 1 THEN RETURN 'AKTIF';"],
    ["i3", "    ELSE RETURN 'BARU';"],
    ["", "    END IF;"],
    ["", "END;"]
  ];
  const CODE = {
    n1: [
      ["ps", "PreparedStatement ps = conn.prepareStatement("],
      ["ps", "    \"SELECT COUNT(*) FROM Reserves WHERE sid = ?\");"],
      ["q0", "ResultSet rs = stmt.executeQuery(\"SELECT sid, sname FROM Sailors ORDER BY sid\");"],
      ["lp", "while (rs.next()) {"],
      ["q1", "    ps.setInt(1, rs.getInt(1));"],
      ["q1", "    ResultSet r2 = ps.executeQuery();    // satu perjalanan lagi"],
      ["q2", "    r2.next();"],
      ["q2", "    int n = r2.getInt(1);"],
      ["k", "    String k = n >= 3 ? \"SETIA\" : n >= 1 ? \"AKTIF\" : \"BARU\";"],
      ["pr", "    System.out.println(rs.getString(2).trim() + \" \" + k);"],
      ["", "}"]
    ],
    func: FUNC,
    use: [...FUNC, ["", ""],
      ["+u", "SELECT sname, Kategori(sid) AS kategori"],
      ["+u", "FROM   Sailors ORDER BY sid;"]],
    proc: [
      ["p0", "CREATE PROCEDURE BeriBonus (OUT p_jumlah INTEGER)"],
      ["", "BEGIN"],
      ["z", "    SET p_jumlah = 0;"],
      ["fo", "    FOR s AS c CURSOR FOR"],
      ["fo", "        SELECT sid FROM Sailors"],
      ["fo", "        WHERE  Kategori(sid) = 'SETIA'"],
      ["", "    DO"],
      ["up", "        UPDATE Sailors SET rating = rating + 1"],
      ["up", "        WHERE  sid = s.sid;"],
      ["inc", "        SET p_jumlah = p_jumlah + 1;"],
      ["", "    END FOR;"],
      ["", "END;"],
      ["", ""],
      ["call", "CALL BeriBonus(?);       -- dari Java: CallableStatement"]
    ],
    cmp: [
      ["c1", "-- 1. Embedded SQL      : EXEC SQL … di dalam C / SQLJ"],
      ["c2", "-- 2. Function call     : JDBC, SQL/CLI (pustaka fungsi)"],
      ["c3", "-- 3. Bahasa basis data : SQL/PSM, PL/SQL, PL/pgSQL"]
    ]
  };

  const metricsOf = (f) => {
    const w = (f.items || []).find((x) => x.type === "wire");
    return { trips: w && w.left === "Program Java" ? w.msgs.filter((m) => m.dir !== "l").length : undefined, rows: f.result ? f.result.rows.length : undefined, upd: f.upd || 0 };
  };
  const S = DBStory({ items: [], sql: "n1", out: [], upd: 0 }, metricsOf);
  const steps = [];

  // 1 — MASALAH: 1 + 10 perjalanan
  let W = [R("SELECT sid, sname FROM Sailors"), Lm("10 baris", "ok")];
  S.s.items = [wire(W), sail(SAILORS, () => "hl")];
  S.snap({ line: "q0", note: "Ambil semua pelaut: 1 perjalanan", dur: 1800 });
  SAILORS.forEach((s, i) => {
    W = W.concat([{ dir: "rt", text: "⇄ COUNT(*) … sid = " + s[0] + "  →  " + cnt(s[0]) }]);
    S.s.out.push(s[1] + " " + kat(s[0]));
    if (i < 2 || i === SAILORS.length - 1) {
      S.s.items = [wire(W), sail(SAILORS, (r, k) => (k < i ? "ok" : k === i ? "hl" : "dim")), res((r) => (r[0] === s[0] ? "hl" : "dim"))];
      S.snap({ line: ["q1", "q2", "k"], note: i < 2 ? "Untuk " + s[1] + ": kirim query lagi, hitung reservasinya" : "… dan seterusnya sampai pelaut ke-10", dur: i < 2 ? 1700 : 1500 });
    }
  });
  S.s.items = [wire(W), sail(SAILORS, () => "ok"), res()];
  S.snap({ line: "pr", note: "Hasil benar, tetapi butuh 11 perjalanan ke server", tone: "alert", dur: 2600 });
  steps.push(S.take());

  // 2 — CREATE FUNCTION
  S.s.sql = "func";
  S.s.out = [];
  S.s.items = [wire([R("CREATE FUNCTION Kategori"), Lm("tersimpan di server", "ok")], "Dosen / admin"),
    T("m", "Modul tersimpan di server", ["nama", "jenis", "parameter", "hasil"], [["Kategori", "FUNCTION", "IN p_sid INTEGER", "VARCHAR(6)"]], { state: { 0: "new" } })];
  S.snap({ line: "f0", note: "Fungsi dibuat sekali dan disimpan di server basis data", tone: "done", dur: 2400 });
  steps.push(S.take());

  // 3 — jalannya fungsi
  [[22, "i1"], [64, "i2"], [29, "i3"]].forEach(([sid, br], j) => {
    const n = cnt(sid);
    const base = [res((r) => (r[0] === sid ? "hl" : "dim"))];
    S.s.items = [...base, local([["p_sid", sid], ["n", "—"]], { 0: "new" })];
    S.snap({ line: "f0", note: "Kategori(" + sid + "): p_sid = " + sid, dur: j ? 1100 : 1700 });
    S.s.items = [...base, local([["p_sid", sid], ["n", n]], { 1: "new" })];
    S.snap({ line: "sc", note: "SELECT COUNT(*) INTO n → n = " + n, dur: j ? 1300 : 2000 });
    S.s.items = [...base, local([["p_sid", sid], ["n", n], ["RETURN", kat(sid)]], { 2: "ok" })];
    S.snap({ line: br, note: (br === "i1" ? "n >= 3" : br === "i2" ? "n >= 1" : "selain itu") + " → RETURN '" + kat(sid) + "'", tone: "done", dur: j ? 1500 : 2100 });
  });
  steps.push(S.take());

  // 4 — SOLUSI: satu query
  S.s.sql = "use";
  S.s.items = [wire([R("SELECT sname, Kategori(sid) …"), Lm("10 baris", "ok")]), sail(SAILORS, () => "hl")];
  S.snap({ line: "u", note: "Program cukup mengirim satu query", dur: 1800 });
  S.s.result = { cols: ["sname", "kategori"], rows: KATROWS, state: st(KATROWS, (r) => (r[1] === "SETIA" ? "ok" : null)) };
  S.s.items[1] = sail(SAILORS, () => "ok");
  S.snap({ line: "u", note: "Kategori dihitung di server untuk setiap baris: 11 perjalanan → 1", tone: "done", dur: 2600 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 5 — PROCEDURE, OUT, FOR, CALL
  S.s.sql = "proc";
  S.s.result = null;
  let rows = SAILORS.map((r) => r.slice());
  const out = (v) => T("o", "Parameter OUT", ["nama", "nilai"], [["p_jumlah", v]], { state: { 0: "new" } });
  S.s.items = [wire([R("CALL BeriBonus(?)")]), sail(rows), out(0)];
  S.snap({ line: ["call", "z"], note: "CALL: prosedur dijalankan di server, p_jumlah = 0", dur: 2100 });
  S.s.items[1] = sail(rows, (r) => (kat(r[0]) === "SETIA" ? "hl" : "dim"));
  S.snap({ line: "fo", note: "FOR … CURSOR: telusuri pelaut yang SETIA (Dustin, Lubber)", dur: 2200 });
  [22, 31].forEach((sid, j) => {
    const k = rows.findIndex((r) => r[0] === sid);
    rows[k][2] += 1;
    S.s.upd = j + 1;
    S.s.items = [wire([R("CALL BeriBonus(?)")]), sail(rows, (r) => (r[0] === sid ? "new" : r[0] === 22 && sid === 31 ? "ok" : kat(r[0]) === "SETIA" ? "hl" : "dim")), out(j + 1)];
    S.snap({ line: ["up", "inc"], note: rows[k][1] + ": rating " + (rows[k][2] - 1) + " → " + rows[k][2] + ", p_jumlah = " + (j + 1), dur: 2000 });
  });
  S.s.items = [wire([R("CALL BeriBonus(?)"), Lm("p_jumlah = 2", "ok")]), sail(rows, (r) => (r[0] === 22 || r[0] === 31 ? "ok" : null)), out(2)];
  S.s.out = ["p_jumlah = 2"];
  S.snap({ line: "call", note: "Satu CALL: dua baris diperbarui, nilai OUT dikirim balik", tone: "done", dur: 2400 });
  steps.push(S.take());

  // 6 — tiga pendekatan
  S.s.sql = "cmp";
  S.s.out = [];
  S.s.upd = 0;
  const CMP = [["Embedded SQL", "ya", "kurang cocok", "ada", "query harus sudah tetap"], ["Function call (JDBC)", "tidak", "ya", "ada", "lebih rumit; error SQL saat runtime"], ["Bahasa basis data (PSM)", "saat CREATE", "ya", "tidak", "harus belajar bahasa baru"]];
  S.s.items = [T("cmp", "Tiga pendekatan pemrograman basis data", ["pendekatan", "SQL dicek saat kompilasi", "query disusun saat runtime", "impedance mismatch", "kekurangan"], CMP, { state: { 0: "hl" } })];
  S.snap({ line: "c1", note: "Embedded SQL: query diperiksa saat kompilasi", dur: 2000 });
  S.s.items[0].state = { 1: "hl" };
  S.snap({ line: "c2", note: "Function call: paling fleksibel, tetapi kesalahan SQL baru ketahuan saat runtime", dur: 2300 });
  S.s.items[0].state = { 2: "ok" };
  S.snap({ line: "c3", note: "Bahasa basis data: tidak ada impedance mismatch, tetapi harus belajar bahasa baru", dur: 2300 });
  steps.push(S.take());

  // 7 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: "u", note: "Logika di server: lebih sedikit perjalanan, dipakai banyak aplikasi", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "stored-procedure",
    renderer: "db",
    codeLang: { n1: "java" },
    title: "Stored Procedure & Function",
    subtitle: "Program yang bolak-balik ke server sebelas kali bisa dipangkas menjadi sekali, dengan memindahkan logikanya ke dalam database.",
    minutes: 15,
    level: "Menengah",
    lo: "LO 2, LO 3",
    learn: [
      { text: "Masalah banyak perjalanan program ↔ server", at: 0 },
      { text: "CREATE FUNCTION, RETURNS, dan IF … ELSEIF", at: 1 },
      { text: "Parameter IN, OUT, INOUT dan CALL", at: 4 },
      { text: "Perulangan FOR … CURSOR di dalam prosedur", at: 4 },
      { text: "Membandingkan tiga pendekatan pemrograman basis data", at: 5 }
    ],
    metrics: [
      { key: "trips", label: "Perjalanan ke server", icon: "→" },
      { key: "rows", label: "Baris hasil", icon: "≡" },
      { key: "upd", label: "Baris diperbarui", icon: "✎" }
    ],
    legend: [
      { color: "#6366f1", label: "Program → server" },
      { color: "#14b8a6", label: "Server → program" },
      { color: "#10b981", label: "Hasil / diperbarui" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "11 perjalanan", title: "Sebelas kali bolak-balik",
        text: [
          "Aplikasi ingin memberi label setiap pelaut menurut jumlah reservasinya: **SETIA** (≥ 3), **AKTIF** (≥ 1), atau **BARU**.",
          "Program Java mengambil 10 pelaut (1 perjalanan), lalu untuk **setiap** pelaut mengirim query `COUNT(*)` lagi (10 perjalanan). Hasilnya benar, tetapi butuh **11 perjalanan** ke server. Dengan 10.000 pelaut, menjadi 10.001."
        ],
        changed: [["+", "11 perjalanan program ↔ server"], ["+", "10 baris output"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "FUNCTION", title: "Fungsi yang disimpan di server",
        text: [
          "**Stored procedure/function** adalah modul program yang **disimpan dan dijalankan oleh DBMS di server**. Standarnya disebut **SQL/PSM** (Persistent Stored Modules): SQL ditambah variabel, IF, dan perulangan.",
          "`CREATE FUNCTION Kategori (IN p_sid INTEGER) RETURNS VARCHAR(6)`. Fungsi wajib menyebut tipe hasil dengan `RETURNS`; prosedur tidak."
        ],
        callout: { type: "ANALOGI", text: "Daripada menelepon gudang sepuluh kali untuk menanyakan stok setiap barang, kita titipkan daftar tugas ke petugas gudang. Ia mengerjakannya di tempat dan menelepon balik sekali." },
        changed: [["+", "FUNCTION Kategori tersimpan di server"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "IF ELSEIF", title: "Di dalam fungsi",
        text: [
          "`DECLARE n INTEGER` membuat variabel lokal. `SELECT COUNT(*) INTO n` mengisinya dengan jumlah reservasi. Lalu `IF … ELSEIF … ELSE … END IF` memilih label.",
          "Kategori(22): n = 4 → **SETIA**. Kategori(64): n = 2 → **AKTIF**. Kategori(29): n = 0 → **BARU**."
        ],
        changed: [["+", "Kategori(22) = SETIA, (64) = AKTIF, (29) = BARU"]],
        frames: steps[2]
      },
      {
        kind: "SOLUSI", short: "1 perjalanan", title: "Satu query cukup",
        text: [
          "Karena fungsi ada di server, program cukup mengirim `SELECT sname, Kategori(sid) FROM Sailors`. Fungsi dipanggil untuk setiap baris **di dalam server**.",
          "Hasilnya sama, 10 baris, tetapi perjalanannya turun dari **11 menjadi 1**. Slide menyebut manfaat ini: *mengurangi transfer data dan biaya komunikasi client–server*. Fungsi yang sama juga bisa dipakai aplikasi lain."
        ],
        callout: { type: "IDE KUNCI", text: "Pindahkan logika ke dekat data bila logika itu butuh banyak query kecil. Satu perjalanan besar lebih murah daripada banyak perjalanan kecil." },
        changed: [["~", "Perjalanan 11 → 1"], ["+", "Hasil 10 baris"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "PROCEDURE", title: "Prosedur, OUT, dan perulangan",
        text: [
          "`CREATE PROCEDURE BeriBonus (OUT p_jumlah INTEGER)` menaikkan rating pelaut SETIA. Setiap parameter punya **mode**: `IN` (masuk), `OUT` (keluar), atau `INOUT` (keduanya).",
          "`FOR s AS c CURSOR FOR …` menelusuri hasil query satu per satu, seperti cursor di pelajaran pertama. Dustin 7 → 8, Lubber 8 → 9. Prosedur dipanggil dengan `CALL BeriBonus(?)`, dan nilai `p_jumlah = 2` dikirim balik."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Perulangan SQL/PSM lainnya: `WHILE … DO … END WHILE` dan `REPEAT … UNTIL … END REPEAT`. PostgreSQL memakai PL/pgSQL (ELSIF, LOOP), Oracle memakai PL/SQL; idenya sama." },
        changed: [["+", "PROCEDURE BeriBonus"], ["~", "Rating Dustin 7 → 8, Lubber 8 → 9"], ["+", "OUT p_jumlah = 2"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "3 pendekatan", title: "Membandingkan tiga pendekatan",
        text: [
          "**Embedded SQL**: query diperiksa saat kompilasi, tetapi kurang cocok untuk query yang disusun saat runtime. **Function call** (JDBC): paling fleksibel, tetapi pemrogramannya lebih rumit dan sintaks SQL tidak diperiksa saat kompilasi.",
          "**Bahasa basis data** (SQL/PSM): tidak ada impedance mismatch karena tipe datanya sama dengan database, tetapi pemrogram harus mempelajari bahasa baru."
        ],
        changed: [["+", "Tabel perbandingan tiga pendekatan"]],
        frames: steps[5]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Stored procedure dan function memindahkan logika ke dalam database: lebih sedikit perjalanan, dan logika yang sama bisa dipakai banyak aplikasi."],
        bullets: [
          "Stored procedure/function disimpan dan dijalankan oleh DBMS di server.",
          "FUNCTION wajib RETURNS; PROCEDURE dipanggil dengan CALL.",
          "Mode parameter: IN, OUT, INOUT.",
          "SQL/PSM menambahkan DECLARE, IF/ELSEIF, WHILE, REPEAT, FOR.",
          "Tiga pendekatan: embedded SQL, function call (JDBC), bahasa basis data."
        ],
        quiz: [
          { q: "Apa beda utama FUNCTION dan PROCEDURE di SQL/PSM?", options: ["Function tidak boleh punya parameter", "Function wajib menyebut RETURNS tipe hasil", "Procedure tidak disimpan di server", "Procedure hanya untuk SELECT"], answer: 1, why: "Deklarasi fungsi memerlukan RETURNS <tipe>; prosedur dipanggil dengan CALL dan bisa mengirim nilai lewat parameter OUT." },
          { q: "Parameter yang membawa nilai masuk sekaligus keluar memakai mode…", options: ["IN", "OUT", "INOUT", "RETURNS"], answer: 2, why: "INOUT menerima nilai dari pemanggil dan mengembalikan nilai yang sudah diubah." },
          { q: "Pendekatan yang tidak mengalami impedance mismatch adalah…", options: ["Embedded SQL", "JDBC", "Bahasa basis data seperti SQL/PSM", "SQLJ"], answer: 2, why: "Bahasa basis data memakai tipe data yang sama dengan database." }
        ],
        changed: [],
        frames: steps[6]
      }
    ],
    next: "Latihan dari slide: **sebutkan dan jelaskan teknik-teknik pemrograman basis data**: embedded SQL, SQLJ, function call (SQL/CLI, JDBC), dan stored procedure (SQL/PSM)."
  });
})();
