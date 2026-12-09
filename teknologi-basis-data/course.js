// Kerangka kursus: COMP6799001 Database Technology (BINUS)
// Disusun dari slide "Physical Database Design and Tuning", "SQL: Queries, Programming and Triggers" (1 & 2),
// dan "Overview of Transaction Management" (Sesi 12).
// Angka halaman disk diukur langsung di PostgreSQL 16; semua query dijalankan pada data contoh buku acuan.
window.COURSE = {
  slug: "teknologi-basis-data",
  short: "TBD",
  code: "COMP6799001",
  title: "Database Technology",
  titleId: "Teknologi Basis Data",
  program: "BINUS University",
  description:
    "Lihat apa yang sebenarnya dikerjakan database: halaman disk mana yang dibaca, kenapa indeks mempercepat pencarian, dan bagaimana sebuah query SQL disaring, dikelompokkan, lalu dihitung, langkah demi langkah.",
  textbook: "R. Ramakrishnan & J. Gehrke. Database Management Systems, 3rd Edition. McGraw-Hill. · R. Elmasri & S. Navathe. Fundamentals of Database Systems, 7th Edition. Pearson.",
  outcomes: [
    { id: "LO 2", text: "Menjelaskan konsep aljabar relasional, bahasa manipulasi data, dan manajemen transaksi pada basis data" },
    { id: "LO 3", text: "Menerapkan pembuatan basis data dan manipulasi data di dalamnya" }
  ],
  modules: [
    {
      id: "08", title: "Physical Database Design & Tuning", lo: ["LO 2"],
      lessons: [
        { slug: "indeks-workload", title: "Indeks & Workload", goal: "Kenapa mencari 1 karyawan bisa membaca 830 halaman, dan bagaimana indeks memangkasnya menjadi 3.", sessions: "Sesi 8", ready: true },
        { slug: "clustered-index", title: "Clustered vs Unclustered", goal: "Indeks saja tidak cukup untuk rentang data: urutan penyimpanan di disk ikut menentukan.", sessions: "Sesi 8", ready: true },
        { slug: "indeks-komposit-tuning", title: "Indeks Komposit & Tuning Query", goal: "Urutan kolom indeks, index-only plan, dan menulis ulang query agar lebih ringan.", sessions: "Sesi 8", ready: true }
      ]
    },
    {
      id: "09", title: "SQL: Queries, Programming & Triggers", lo: ["LO 2", "LO 3"],
      lessons: [
        { slug: "query-himpunan", title: "Query Dasar & Operasi Himpunan", goal: "Urutan kerja SELECT–FROM–WHERE, lalu UNION, INTERSECT, dan EXCEPT.", sessions: "Sesi 9", ready: true },
        { slug: "nested-query", title: "Nested Query", goal: "Query di dalam query: IN, NOT IN, EXISTS, ANY, dan ALL.", sessions: "Sesi 9", ready: true },
        { slug: "agregasi-group-by", title: "Agregasi, GROUP BY & HAVING", goal: "Ikuti baris disaring, dikelompokkan, kelompok dibuang, lalu dihitung.", sessions: "Sesi 9", ready: true },
        { slug: "null-constraint-trigger", title: "NULL, Constraint & Trigger", goal: "Logika tiga nilai, aturan yang menolak data salah, dan prosedur yang berjalan otomatis.", sessions: "Sesi 9", ready: true }
      ]
    },
    {
      id: "10", title: "SQL: Pemrograman Basis Data", lo: ["LO 2", "LO 3"],
      lessons: [
        { slug: "embedded-sql-cursor", title: "Embedded SQL & Cursor", goal: "SQL di dalam program C, SQLCODE, dan cursor (termasuk FOR UPDATE) yang memindahkan hasil query satu baris setiap kali.", sessions: "Sesi 10", ready: true },
        { slug: "dynamic-sql-jdbc", title: "Dynamic SQL & JDBC", goal: "Query yang disusun saat runtime, bahaya SQL injection, dan PreparedStatement dengan tanda ?.", sessions: "Sesi 10", ready: true },
        { slug: "sqlj-sql-cli", title: "Dynamic SQL di C, SQLJ & SQL/CLI", goal: "PREPARE/EXECUTE di embedded C, iterator SQLJ, dan handle SQL/CLI.", sessions: "Sesi 10", ready: true },
        { slug: "stored-procedure", title: "Stored Procedure & Function", goal: "Program yang disimpan di server: 11 perjalanan menjadi 1, parameter IN/OUT, IF dan perulangan.", sessions: "Sesi 10", ready: true }
      ]
    },
    {
      id: "12", title: "Overview of Transaction Management", lo: ["LO 2"],
      lessons: [
        { slug: "transaksi-konkurensi", title: "Transaksi, Konkurensi & Schedule", goal: "Transfer $100 dan bunga 6% berjalan bersamaan: kapan selang-selingnya aman, kapan total uang berubah.", sessions: "Sesi 12", ready: true },
        { slug: "anomali-konkurensi", title: "Anomali: WR, RW, WW", goal: "Dirty read, unrepeatable read, dan menimpa data yang belum di-commit.", sessions: "Sesi 12", ready: true },
        { slug: "strict-2pl", title: "Lock & Strict 2PL", goal: "Shared dan exclusive lock, Strict 2PL vs 2PL, dan cascading abort.", sessions: "Sesi 12", ready: true },
        { slug: "log-recovery", title: "Log & Recovery (ARIES)", goal: "Write-ahead log, lalu tiga fase ARIES: analysis, redo, undo setelah crash.", sessions: "Sesi 12", ready: true }
      ]
    }
  ]
};
