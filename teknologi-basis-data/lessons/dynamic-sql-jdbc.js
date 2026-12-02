/* Pelajaran: Dynamic SQL & JDBC (Modul 10 · Sesi 10 · LO 2, LO 3)
 * Mengikuti slide "Specifying Queries at Runtime Using Dynamic SQL", "Database Programming with Function Calls",
 * "JDBC: SQL Function Calls for Java Programming" (Connection, Statement, PreparedStatement, tanda ?, ResultSet).
 * Data: Sailors (R&G). Kode Java dikompilasi dengan javac 21 (java.sql); query yang dikirim, termasuk
 * input berisi SQL injection dan versi PREPARE/EXECUTE dengan parameter, dijalankan di PostgreSQL 16.
 */
(function () {
  const SAILORS = [[22, "Dustin", 7], [29, "Brutus", 1], [31, "Lubber", 8], [32, "Andy", 8], [58, "Rusty", 10],
    [64, "Horatio", 7], [71, "Zorba", 10], [74, "Horatio", 9], [85, "Art", 3], [95, "Bob", 3]];
  const T = (id, title, cols, rows, extra) => Object.assign({ id, type: "table", title, cols, rows }, extra || {});
  const wire = (msgs) => ({ id: "w", type: "wire", title: "Program ↔ Server", left: "Program Java", right: "Server DB", msgs });
  const R = (text, tone) => ({ dir: "r", text, tone });
  const Lm = (text, tone) => ({ dir: "l", text, tone });
  const input = (v, tone) => ({ id: "in", type: "str", title: "nama", cap: "diketik pengguna saat program berjalan", parts: [{ t: "\"" }, { t: v, tone: tone || "hl" }, { t: "\"" }] });
  const qstr = (v, tone) => ({ id: "q", type: "str", title: "String q", cap: "query disusun saat runtime", parts: [{ t: "SELECT sid, sname, rating FROM Sailors WHERE sname = '" }, { t: v, tone: tone || "hl" }, { t: "' ORDER BY sid" }] });
  const pstr = () => ({ id: "q", type: "str", title: "PreparedStatement ps", cap: "query tetap, ? diisi belakangan", parts: [{ t: "SELECT sid, sname, rating FROM Sailors WHERE sname = " }, { t: "?", tone: "ok" }, { t: " ORDER BY sid" }] });
  const rset = (rows, state, cap) => T("rs", "ResultSet rs", ["sid", "sname", "rating"], rows, { state, cap });
  const jdbc = (state) => T("j", "Objek JDBC", ["objek", "tugas"], [["Connection", "jalur ke database"], ["Statement", "pembawa perintah SQL"], ["ResultSet", "hasil query, dibaca baris demi baris"]], { state });
  const line = (r) => r[0] + " " + r[1] + " " + r[2];
  const H = SAILORS.filter((r) => r[1] === "Horatio");
  const INJ = "x' OR '1'='1";

  // ---------- kode ----------
  const TOP = [
    ["imp", "import java.sql.*;"],
    ["", ""],
    ["", "public class CariPelaut {"],
    ["", "    public static void main(String[] args) throws SQLException {"],
    ["in", "        String nama = args[0];        // diketik pengguna"],
    ["cn", "        Connection conn = DriverManager.getConnection("],
    ["cn", "            \"jdbc:postgresql://localhost/kampus\", \"dosen\", \"rahasia\");"]
  ];
  const LOOP = [
    ["nx", "        while (rs.next())"],
    ["pr", "            System.out.println(rs.getInt(1) + \" \""],
    ["pr", "                + rs.getString(2).trim() + \" \" + rs.getInt(3));"]
  ];
  const END = [["cl", "        conn.close();"], ["", "    }"], ["", "}"]];
  const CODE = {
    concat: [...TOP,
      ["st", "        Statement stmt = conn.createStatement();"],
      ["q", "        String q = \"SELECT sid, sname, rating FROM Sailors\""],
      ["q", "                 + \" WHERE sname = '\" + nama + \"' ORDER BY sid\";"],
      ["ex", "        ResultSet rs = stmt.executeQuery(q);"],
      ...LOOP, ...END],
    prep: [...TOP,
      ["+ps", "        PreparedStatement ps = conn.prepareStatement("],
      ["+ps", "            \"SELECT sid, sname, rating FROM Sailors WHERE sname = ? ORDER BY sid\");"],
      ["+set", "        ps.setString(1, nama);        // isi tanda ? pertama"],
      ["+ex", "        ResultSet rs = ps.executeQuery();"],
      ...LOOP, ...END],
    reuse: [...TOP,
      ["ps", "        PreparedStatement ps = conn.prepareStatement("],
      ["ps", "            \"SELECT sid, sname, rating FROM Sailors WHERE sname = ? ORDER BY sid\");"],
      ["+fo", "        for (String n : new String[] {\"Horatio\", \"Dustin\"}) {"],
      ["+set", "            ps.setString(1, n);"],
      ["+ex", "            ResultSet rs = ps.executeQuery();"],
      ["nx", "            while (rs.next())"],
      ["pr", "                System.out.println(rs.getInt(1) + \" \""],
      ["pr", "                    + rs.getString(2).trim() + \" \" + rs.getInt(3));"],
      ["", "        }"],
      ...END]
  };

  const metricsOf = (f) => {
    const w = (f.items || []).find((x) => x.type === "wire");
    const rs = (f.items || []).find((x) => x.id === "rs");
    return { trips: w ? w.msgs.filter((m) => m.dir === "r").length : 0, rows: rs ? rs.rows.length : undefined, out: (f.out || []).filter((l) => !/^[!(]/.test(l)).length };
  };
  const S = DBStory({ items: [], sql: "concat", out: [] }, metricsOf);
  const steps = [];

  // 1 — MASALAH: query baru diketahui saat runtime
  S.s.items = [input("Horatio")];
  S.snap({ line: "in", note: "Nama yang dicari baru diketahui saat program berjalan", dur: 2000 });
  S.s.items = [input("Horatio"), qstr("???", "err")];
  S.snap({ line: "in", note: "Query tidak bisa ditulis tetap di kode seperti embedded SQL", tone: "alert", dur: 2400 });
  steps.push(S.take());

  // 2 — JDBC: Connection dan Statement
  const W0 = [R("getConnection(kampus, dosen)"), Lm("Connection", "ok")];
  S.s.items = [wire([]), jdbc({ 0: "dim", 1: "dim", 2: "dim" })];
  S.snap({ line: "imp", note: "JDBC: pustaka fungsi Java untuk bicara dengan database", dur: 1900 });
  S.s.items = [wire(W0), jdbc({ 0: "new", 1: "dim", 2: "dim" })];
  S.snap({ line: "cn", note: "DriverManager.getConnection → objek Connection", tone: "done", dur: 2100 });
  S.s.items = [wire(W0), jdbc({ 0: "ok", 1: "new", 2: "dim" })];
  S.snap({ line: "st", note: "conn.createStatement() → objek Statement", dur: 1800 });
  steps.push(S.take());

  // 3 — dynamic SQL: menyambung string
  S.s.items = [input("Horatio"), wire(W0)];
  S.snap({ line: "in", note: "Pengguna mengetik: Horatio", dur: 1400 });
  S.s.items = [input("Horatio"), qstr("Horatio"), wire(W0)];
  S.snap({ line: "q", note: "Dynamic SQL: teks query disambung dari input pengguna", dur: 2400 });
  steps.push(S.take());

  // 4 — SOLUSI: executeQuery dan ResultSet
  const W1 = W0.concat([R("SELECT … sname = 'Horatio'"), Lm("2 baris", "ok")]);
  S.s.items = [input("Horatio"), qstr("Horatio"), wire(W1), rset(H, { 0: "dim", 1: "dim" }, "▸ sebelum baris 1")];
  S.snap({ line: "ex", note: "executeQuery(q): server menjawab dengan ResultSet", tone: "done", dur: 2200 });
  H.forEach((r, i) => {
    S.s.items[3] = rset(H, { 0: i ? "ok" : "hl", 1: i ? "hl" : "dim" }, "▸ baris " + (i + 1));
    S.s.out.push(line(r));
    S.snap({ line: ["nx", "pr"], note: "rs.next() maju satu baris, seperti FETCH pada cursor", dur: 1700 });
  });
  S.s.items[3] = rset(H, { 0: "ok", 1: "ok" }, "▸ habis: next() = false");
  S.s.items[2] = wire(W1.concat([R("close()")]));
  S.snap({ line: ["nx", "cl"], note: "next() bernilai false → selesai, koneksi ditutup", tone: "done", dur: 1900 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 5 — KASUS: SQL injection
  S.s.out = [];
  S.s.items = [input(INJ, "err"), wire(W0)];
  S.snap({ line: "in", note: "Pengguna jahil mengetik:  x' OR '1'='1", tone: "alert", dur: 2200 });
  S.s.items = [input(INJ, "err"), qstr(INJ, "err"), wire(W0)];
  S.snap({ line: "q", note: "Tanda kutip dari input ikut menjadi bagian perintah SQL", tone: "alert", dur: 2600 });
  S.s.items = [input(INJ, "err"), qstr(INJ, "err"), wire(W0.concat([R("SELECT … 'x' OR '1'='1'"), Lm("10 baris", "err")])), rset(SAILORS, Object.fromEntries(SAILORS.map((_, i) => [i, "err"])), "semua baris lolos")];
  S.s.out = SAILORS.map(line);
  S.snap({ line: ["ex", "pr"], note: "'1'='1' selalu benar: seluruh tabel bocor (SQL injection)", tone: "alert", dur: 2800 });
  steps.push(S.take());

  // 6 — PreparedStatement dengan ?
  S.s.sql = "prep";
  S.s.out = [];
  const WP = W0;
  S.s.items = [pstr(), wire(WP)];
  S.snap({ line: "ps", note: "Query ditulis dengan tanda ? sebagai tempat parameter", dur: 2400 });
  S.s.items.splice(1, 0, T("pa", "Parameter", ["#", "nilai", "diperlakukan sebagai"], [[1, INJ, "data (teks biasa)"]], { state: { 0: "new" } }));
  S.snap({ line: "set", note: "setString(1, nama): input diisi ke tanda ?, hanya sebagai data", dur: 2400 });
  S.s.items[2] = wire(WP.concat([R("… sname = ?  ·  ?₁ = x' OR …"), Lm("0 baris", "ok")]));
  S.s.items.push(rset([], {}, "tidak ada pelaut bernama x' OR '1'='1"));
  S.s.out = ["(tidak ada baris yang dicetak)"];
  S.snap({ line: "ex", note: "Dicari pelaut yang namanya persis x' OR '1'='1 → 0 baris. Aman", tone: "done", dur: 2700 });
  steps.push(S.take());

  // 7 — dipakai ulang
  S.s.sql = "reuse";
  S.s.out = [];
  let WR = W0;
  S.s.items = [pstr(), wire(WR)];
  S.snap({ line: "ps", note: "Satu PreparedStatement untuk banyak pencarian", dur: 1700 });
  const D = SAILORS.filter((r) => r[1] === "Dustin");
  [["Horatio", H], ["Dustin", D]].forEach(([n, rows]) => {
    WR = WR.concat([R("… sname = ?  ·  ?₁ = " + n), Lm(rows.length + " baris", "ok")]);
    S.s.items = [pstr(), T("pa", "Parameter", ["#", "nilai"], [[1, n]], { state: { 0: "new" } }), wire(WR), rset(rows, Object.fromEntries(rows.map((_, i) => [i, "ok"])))];
    rows.forEach((r) => S.s.out.push(line(r)));
    S.snap({ line: ["set", "ex", "pr"], note: "setString(1, \"" + n + "\") lalu execute: " + rows.length + " baris", tone: "done", dur: 2200 });
  });
  steps.push(S.take());

  // 8 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: "ex", note: "Query disusun saat runtime: isi parameter dengan ?, jangan disambung", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "dynamic-sql-jdbc",
    renderer: "db",
    codeLang: { concat: "java", prep: "java", reuse: "java" },
    title: "Dynamic SQL & JDBC",
    subtitle: "Program Java menyusun query dari ketikan pengguna. Lihat bagaimana satu tanda kutip bisa membocorkan seluruh tabel, dan bagaimana tanda ? menutup celah itu.",
    minutes: 15,
    level: "Menengah",
    lo: "LO 2, LO 3",
    learn: [
      { text: "Dynamic SQL: query disusun saat runtime", at: 0 },
      { text: "JDBC: Connection, Statement, ResultSet", at: 1 },
      { text: "ResultSet dan rs.next() bekerja seperti cursor", at: 3 },
      { text: "Bahaya SQL injection dari menyambung string", at: 4 },
      { text: "PreparedStatement dan parameter `?`", at: 5 }
    ],
    metrics: [
      { key: "trips", label: "Perintah ke server", icon: "→" },
      { key: "rows", label: "Baris ResultSet", icon: "≡" },
      { key: "out", label: "Baris dicetak", icon: "›" }
    ],
    legend: [
      { color: "#6366f1", label: "Program → server" },
      { color: "#14b8a6", label: "Server → program" },
      { color: "#fb7185", label: "Bocor / berbahaya" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Saat runtime", title: "Query yang baru diketahui saat runtime",
        text: [
          "Aplikasi pencarian pelaut: pengguna mengetik nama, program menampilkan datanya. Nama itu **baru diketahui saat program berjalan**.",
          "Embedded SQL diperiksa saat kompilasi, jadi bentuk query-nya harus sudah tetap. Untuk query yang disusun saat program berjalan dipakai **dynamic SQL**."
        ],
        changed: [["+", "Input pengguna: Horatio"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "JDBC", title: "JDBC: pustaka fungsi untuk Java",
        text: [
          "Pendekatan kedua dari slide: **library of function calls** (API). Untuk Java namanya **JDBC**. Kita tidak menulis `EXEC SQL`, melainkan memanggil method biasa.",
          "`DriverManager.getConnection(...)` membuka koneksi dan memberi objek **Connection**. `conn.createStatement()` memberi objek **Statement** untuk membawa perintah SQL."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Slide menulis `Class.forName(\"oracle.jdbc.driver.OracleDriver\")` untuk memuat driver. Sejak JDBC 4, driver dimuat otomatis selama file .jar-nya ada. Satu program juga bisa terhubung ke beberapa database sekaligus." },
        changed: [["+", "Connection"], ["+", "Statement"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Sambung", title: "Menyusun query dari input",
        text: [
          "Cara paling langsung: **sambung string**. Teks `\"… WHERE sname = '\"` + `nama` + `\"'\"` menghasilkan query lengkap `… WHERE sname = 'Horatio'`.",
          "Bagian yang diberi warna adalah ketikan pengguna. Ingat bagian ini; di langkah 5 kita akan melihat masalahnya."
        ],
        changed: [["+", "String q berisi query lengkap"]],
        frames: steps[2]
      },
      {
        kind: "SOLUSI", short: "ResultSet", title: "executeQuery dan ResultSet",
        text: [
          "`stmt.executeQuery(q)` mengirim query ke server dan mengembalikan objek **ResultSet** berisi 2 baris Horatio.",
          "`rs.next()` menggeser penunjuk satu baris, persis seperti `FETCH` pada cursor, dan bernilai `false` saat baris habis. `rs.getInt(1)` dan `rs.getString(2)` mengambil kolom ke-1 dan ke-2. Hasil: `64 Horatio 7` dan `74 Horatio 9`."
        ],
        callout: { type: "ANALOGI", text: "ResultSet seperti antrean nomor di bank. next() memanggil nomor berikutnya; kalau tidak ada lagi, loket ditutup." },
        changed: [["+", "ResultSet: 2 baris"], ["+", "Output: 64 Horatio 7, 74 Horatio 9"]],
        frames: steps[3]
      },
      {
        kind: "KASUS", short: "Injection", title: "Kasus: SQL injection",
        text: [
          "Pengguna mengetik `x' OR '1'='1`. Setelah disambung, query menjadi `WHERE sname = 'x' OR '1'='1'`. Tanda kutip dari ketikan pengguna **mengubah struktur perintah**.",
          "`'1'='1'` selalu benar, sehingga **10 baris** dikembalikan: seluruh tabel bocor. Serangan ini disebut **SQL injection**, dan pada tabel akun bisa dipakai untuk masuk tanpa password."
        ],
        callout: { type: "IDE KUNCI", text: "Jangan pernah menyusun query dengan menyambung ketikan pengguna. Input harus dikirim sebagai data, bukan sebagai bagian perintah." },
        changed: [["~", "Baris ResultSet 2 → 10"], ["+", "Seluruh tabel tercetak"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "Tanda ?", title: "PreparedStatement dan tanda ?",
        text: [
          "`conn.prepareStatement(\"… WHERE sname = ?\")`: query dikirim dengan **tanda tanya** sebagai tempat parameter. Slide: *question mark represents a statement parameter, determined at runtime*.",
          "`ps.setString(1, nama)` mengisi tanda `?` pertama. Nilainya selalu diperlakukan sebagai **data**, sehingga yang dicari adalah pelaut bernama persis `x' OR '1'='1`: **0 baris**. Celahnya tertutup."
        ],
        changed: [["-", "Statement + sambung string"], ["+", "PreparedStatement ps"], ["~", "Baris ResultSet 10 → 0"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "Pakai ulang", title: "Satu query, banyak nilai",
        text: [
          "PreparedStatement yang sama bisa dipakai berkali-kali; cukup ganti isi parameternya. `\"Horatio\"` menghasilkan 2 baris, `\"Dustin\"` menghasilkan 1 baris.",
          "Kodenya lebih rapi, dan database bisa memakai ulang hasil penguraian query-nya. Turunan lain dari Statement, yaitu **CallableStatement**, dipakai untuk memanggil stored procedure (pelajaran berikutnya)."
        ],
        changed: [["+", "Output: 64 Horatio 7, 74 Horatio 9, 22 Dustin 7"]],
        frames: steps[6]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Dynamic SQL memberi keleluasaan menyusun query saat runtime; PreparedStatement membuatnya aman."],
        bullets: [
          "Dynamic SQL: query disusun saat program berjalan.",
          "JDBC: Connection → Statement/PreparedStatement → ResultSet.",
          "`rs.next()` bekerja seperti FETCH pada cursor.",
          "Menyambung ketikan pengguna ke query membuka celah SQL injection.",
          "Tanda `?` + `setString` mengirim input sebagai data."
        ],
        quiz: [
          { q: "Objek JDBC yang menampung hasil query adalah…", options: ["Connection", "Statement", "ResultSet", "DriverManager"], answer: 2, why: "executeQuery mengembalikan ResultSet yang dibaca dengan next()." },
          { q: "Input `x' OR '1'='1` disambung ke `WHERE sname = '…'`. Akibatnya…", options: ["Error sintaks", "0 baris", "Semua baris dikembalikan", "Hanya Horatio"], answer: 2, why: "OR '1'='1' selalu benar sehingga setiap baris lolos." },
          { q: "Cara mencegah SQL injection pada JDBC adalah…", options: ["Memakai Statement biasa", "PreparedStatement dengan parameter ?", "Menambah ORDER BY", "Menutup koneksi lebih cepat"], answer: 1, why: "Parameter ? selalu diperlakukan sebagai data, bukan bagian perintah SQL." }
        ],
        changed: [],
        frames: steps[7]
      }
    ],
    next: "Pelajaran berikutnya: **Stored Procedure & Function**, yaitu memindahkan logika ke server agar 11 perjalanan cukup menjadi 1."
  });
})();
