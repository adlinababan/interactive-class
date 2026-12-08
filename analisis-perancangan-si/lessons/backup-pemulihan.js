/* Pelajaran: Backup & Pemulihan (Modul 12 · Sesi 23–24 · Bab 13 · LO 4)
 * Mengikuti slide "Backup and Recovery Strategies (1–4 of 4)": full, differential, incremental, continuous backup (RAID),
 * media dan lokasi penyimpanan (tape, disk, cloud, offsite), ketahanan terhadap ransomware (air-gapped, immutable,
 * edukasi), Disaster Recovery Planning, dan menyalakan kembali operasi dari backup.
 * Kasus: MartKita, data 200 GB, berubah ±10 GB per hari (ilustrasi). Ukuran backup harian, total seminggu, dan jumlah
 * file yang dibutuhkan untuk memulihkan pada hari Sabtu dihitung di file ini.
 */
(function () {
  const S = NetStory({ nodes: [], edges: [], zones: [], flows: [] });
  const steps = [];
  const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const FULL = 200, CHG = 10, K = 0.018;                       // GB → tinggi batang
  const size = {
    full: DAYS.map(() => FULL),
    diff: DAYS.map((_, d) => (d === 0 ? FULL : d * CHG)),
    incr: DAYS.map((_, d) => (d === 0 ? FULL : CHG))
  };
  const need = { full: [6], diff: [0, 6], incr: [0, 1, 2, 3, 4, 5, 6] };   // file untuk restore hari Sabtu
  const total = (k) => size[k].reduce((a, b) => a + b, 0);
  const readGB = (k) => need[k].reduce((a, d) => a + size[k][d], 0);
  const NAME = { full: "Full", diff: "Differential", incr: "Incremental" };
  const M = (week, files, safe) => ({ week, files, safe });
  const fmtN = (n) => n.toLocaleString("id-ID");

  const bars = (k, hlRestore) => DAYS.map((d, i) => ({
    id: "d" + i, kind: "bar", n: Math.max(size[k][i] * K, 0.12), w: 1.2, label: d, sub: size[k][i] + " GB",
    theme: hlRestore && need[k].includes(i) ? "warm" : i === 0 || k === "full" ? "blue" : "teal", u: -6 + i * 2, v: 1.6
  }));

  // 1 — MASALAH
  S.s.nodes = [
    { id: "srv", kind: "server", label: "Server MartKita", sub: "data " + FULL + " GB", u: -2.0, v: -1.0 },
    { id: "disk", kind: "db", label: "Disk utama", u: 1.6, v: -1.0 }
  ];
  S.s.edges = [{ a: "srv", b: "disk" }];
  S.snap({ note: "Data " + FULL + " GB, berubah ±" + CHG + " GB setiap hari. Disk bisa rusak kapan saja", tone: "keep", metrics: M("—", "—", "—"), dur: 2400 });
  S.set("disk", { state: "err", sub: "rusak", subTone: "err" });
  S.set("srv", { state: "err", sub: "data hilang?", subTone: "err" });
  S.snap({ note: "Tanpa backup, data seluruh toko hilang", tone: "alert", metrics: M("—", "—", "tidak"), dur: 2000 });
  steps.push(S.take());

  // 2..4 — tiga jenis backup
  const kindStep = (k, note1, note2) => {
    S.s.edges = [];
    S.s.nodes = bars(k, false);
    S.snap({ note: note1, metrics: M(fmtN(total(k)) + " GB", "—", "ya"), dur: 2600 });
    S.s.nodes = bars(k, true);
    S.snap({ note: note2 + " · dibaca " + readGB(k) + " GB", tone: k === "incr" ? "alert" : "done", metrics: M(fmtN(total(k)) + " GB", need[k].length, "ya"), dur: 2800 });
    steps.push(S.take());
  };
  kindStep("full", "Full: salin semuanya setiap hari, " + FULL + " GB per hari", "Pulih paling mudah: cukup 1 file, tetapi boros tempat (" + fmtN(total("full")) + " GB)");
  kindStep("diff", "Differential: Minggu full, lalu semua perubahan sejak full terakhir (makin besar tiap hari)", "Pulihkan Sabtu: full Minggu + differential Sabtu = 2 file");
  kindStep("incr", "Incremental: hanya perubahan sejak backup terakhir, " + CHG + " GB per hari", "Paling hemat (" + total("incr") + " GB), tetapi pulih butuh 7 file berurutan. Satu hilang, rantainya putus");
  const afterTypes = JSON.parse(JSON.stringify(S.s));

  // 5 — continuous / RAID
  S.s.nodes = [
    { id: "srv", kind: "server", label: "Server MartKita", u: -3.0, v: 0 },
    { id: "r1", kind: "db", label: "Disk 1", u: 1.2, v: -1.6 },
    { id: "r2", kind: "db", label: "Disk 2 (cermin)", u: 1.2, v: 1.6 }
  ];
  S.s.zones = [{ id: "raid", label: "RAID 1 · MIRRORING", u0: -0.4, v0: -3.2, u1: 2.8, v1: 3.2, theme: "teal" }];
  S.s.edges = [{ a: "srv", b: "r1" }, { a: "srv", b: "r2" }];
  S.snap({ note: "Continuous: setiap penulisan langsung disalin ke dua disk (RAID)", flows: [{ path: ["srv", "r1"], kind: "data", dur: 1, count: 2 }, { path: ["srv", "r2"], kind: "data", dur: 1, count: 2 }], metrics: M("—", 0, "ya"), dur: 2400 });
  S.set("r1", { state: "err", sub: "rusak", subTone: "err" });
  S.s.edges[0].state = "cut";
  S.set("r2", { state: "ok", sub: "tetap melayani", subTone: "ok" });
  S.snap({ note: "Satu disk rusak, layanan jalan terus tanpa menunggu restore", tone: "done", flows: [{ path: ["srv", "r2"], kind: "data", dur: 1, count: 2 }], metrics: M("—", 0, "ya"), dur: 2400 });
  steps.push(S.take());

  // 6 — media & lokasi
  S.s.zones = [{ id: "dc", label: "KANTOR PUSAT MEDAN", u0: -6.2, v0: -3.2, u1: 0.6, v1: 3.2, theme: "blue" }];
  S.s.nodes = [
    { id: "srv", kind: "server", label: "Server", u: -4.4, v: 0 },
    { id: "dsk", kind: "db", label: "Disk backup", sub: "pulih cepat", u: -1.4, v: -1.6 },
    { id: "tape", kind: "stack", n: 4, label: "Tape", sub: "murah, tahan lama", u: -1.4, v: 1.8 },
    { id: "cloud", kind: "cloud", label: "Cloud", sub: "skalabel, akses jarak jauh", u: 4.6, v: -1.4 },
    { id: "off", kind: "box", theme: "sand", label: "Lokasi lain (offsite)", sub: "cabang Binjai", u: 4.8, v: 2.4 }
  ];
  S.s.edges = [{ a: "srv", b: "dsk" }, { a: "srv", b: "tape" }, { a: "srv", b: "cloud", kind: "wan" }, { a: "tape", b: "off", kind: "logic" }];
  S.snap({ note: "Media berbeda, kelebihan berbeda: disk cepat, tape murah, cloud skalabel", flows: [{ path: ["srv", "dsk"], kind: "data", dur: 1 }, { path: ["srv", "tape"], kind: "file", dur: 1, delay: 0.3 }, { path: ["srv", "cloud"], kind: "data", dur: 1.4, delay: 0.5 }], metrics: M("—", 0, "ya"), dur: 2600 });
  S.set("srv", { state: "err", sub: "banjir", subTone: "err" });
  S.set("dsk", { state: "err", sub: "ikut terendam", subTone: "err" });
  S.set("tape", { state: "err" });
  S.set("cloud", { state: "ok" });
  S.set("off", { state: "ok", sub: "selamat", subTone: "ok" });
  S.snap({ note: "Kantor pusat terendam: backup di lokasi yang sama ikut hilang, salinan offsite dan cloud selamat", tone: "alert", metrics: M("—", 0, "offsite"), dur: 2800 });
  steps.push(S.take());

  // 7 — KASUS ransomware
  S.s.zones = [{ id: "net", label: "JARINGAN MARTKITA", u0: -6.2, v0: -3.2, u1: 2.4, v1: 3.2, theme: "blue" }];
  S.s.nodes = [
    { id: "srv", kind: "server", label: "Server", u: -4.4, v: -0.8 },
    { id: "nas", kind: "db", label: "Backup di jaringan", u: -0.4, v: -1.8 },
    { id: "imm", kind: "db", label: "Backup immutable", sub: "tidak bisa diubah 30 hari", u: -0.4, v: 1.8 },
    { id: "air", kind: "stack", n: 3, label: "Backup air-gapped", sub: "terputus dari jaringan", u: 5.4, v: 0 },
    { id: "rw", kind: "laptop", theme: "rose", label: "Ransomware", u: -8.4, v: -0.8 }
  ];
  S.s.edges = [{ a: "rw", b: "srv", kind: "wan" }, { a: "srv", b: "nas" }, { a: "srv", b: "imm" }];
  S.set("srv", { state: "err", sub: "terenkripsi penyerang", subTone: "err" });
  S.set("nas", { state: "err", sub: "ikut terenkripsi", subTone: "err" });
  S.snap({ note: "Ransomware mengunci server, lalu mencari dan mengunci backup yang terhubung", tone: "alert", flows: [{ path: ["rw", "srv", "nas"], kind: "err", dur: 1.8 }, { path: ["srv", "imm"], kind: "err", dur: 1.2, delay: 0.6 }], metrics: M("—", 0, "terancam"), dur: 2800 });
  S.set("imm", { state: "ok", sub: "tidak bisa diubah", subTone: "ok" });
  S.set("air", { state: "ok", sub: "tidak terjangkau", subTone: "ok" });
  S.snap({ note: "Backup immutable menolak diubah; backup air-gapped tidak terjangkau sama sekali", tone: "done", metrics: M("—", 0, "ya"), dur: 2600 });
  steps.push(S.take());

  // 8 — DRP & restart
  S.s.zones = [];
  S.s.nodes = [
    { id: "air", kind: "stack", n: 3, label: "Backup bersih", u: -7.0, v: 0 },
    { id: "db", kind: "db", label: "1. Database", u: -3.4, v: 0 },
    { id: "app", kind: "server", label: "2. Server aplikasi", u: 0.2, v: 0 },
    { id: "pos", kind: "pc", label: "3. Kasir", u: 3.8, v: -1.6 },
    { id: "shop", kind: "app", label: "4. Toko online", u: 3.8, v: 1.8 }
  ];
  S.s.edges = [{ a: "air", b: "db", kind: "logic" }, { a: "db", b: "app" }, { a: "app", b: "pos" }, { a: "app", b: "shop" }];
  S.snap({ note: "DRP: urutan pemulihan yang sudah direncanakan, berdasarkan inventaris dan nilai aset IT", flows: [{ path: ["air", "db"], kind: "file", dur: 1.4 }], metrics: M("—", 1, "pulih"), dur: 2400 });
  ["db", "app", "pos", "shop"].forEach((id) => S.set(id, { state: "ok" }));
  S.snap({ note: "Dinyalakan bertahap, aman, dan teratur: data dulu, lalu aplikasi, lalu pengguna", tone: "done", flows: [{ path: ["db", "app", "pos"], kind: "res", dur: 1.6 }, { path: ["app", "shop"], kind: "res", dur: 1, delay: 0.8 }], metrics: M("—", 1, "normal"), dur: 2600 });
  steps.push(S.take());

  // 9 — RANGKUMAN
  Object.assign(S.s, afterTypes);
  S.snap({
    note: null, metrics: M("—", "—", "ya"), dur: 900,
    card: { type: "table", at: "center", title: "Perbandingan jenis backup (data 200 GB, berubah 10 GB/hari)", cols: ["Jenis", "Tersimpan seminggu", "File untuk pulih (Sabtu)", "Catatan"], rows: [
      ["Full", fmtN(total("full")) + " GB", String(need.full.length), "Pulih paling mudah, paling boros"],
      ["Differential", total("diff") + " GB", String(need.diff.length), "Makin besar sampai full berikutnya"],
      ["Incremental", total("incr") + " GB", String(need.incr.length), "Paling hemat, pulih berantai"],
      ["Continuous (RAID)", "real-time", "—", "Pulih seketika dari disk cermin"]],
      foot: "Tambahkan salinan **offsite/cloud**, **immutable**, dan **air-gapped**, lalu siapkan **DRP**. BCP menjaga bisnis tetap jalan; DRP memulihkan sistem IT." }
  });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "backup-pemulihan",
    renderer: "net",
    title: "Backup & Pemulihan",
    subtitle: "Full, differential, atau incremental? Hitung ukuran backup seminggu dan berapa file yang dibutuhkan saat harus memulihkan, lalu lindungi backup itu dari banjir dan ransomware.",
    minutes: 14,
    level: "Menengah",
    lo: "LO 4",
    learn: [
      { text: "Full, differential, incremental backup", at: 1 },
      { text: "Continuous backup dengan RAID", at: 4 },
      { text: "Media dan lokasi: tape, disk, cloud, offsite", at: 5 },
      { text: "Backup air-gapped dan immutable melawan ransomware", at: 6 },
      { text: "Disaster recovery planning dan urutan menyalakan ulang", at: 7 }
    ],
    metrics: [
      { key: "week", label: "Tersimpan seminggu", icon: "▤" },
      { key: "files", label: "File untuk pulih", icon: "⧉" },
      { key: "safe", label: "Data selamat?", icon: "✓", total: true }
    ],
    legend: [
      { color: "#3b82f6", label: "Backup full" },
      { color: "#14b8a6", label: "Backup perubahan" },
      { color: "#f59e0b", label: "Dibutuhkan saat pulih" }
    ],
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Disk rusak", title: "Saat disk rusak",
        text: [
          "Server MartKita menyimpan " + FULL + " GB data, dan sekitar " + CHG + " GB di antaranya berubah setiap hari. Disk bisa rusak, server bisa terkena ransomware, dan gedung bisa kebanjiran.",
          "Kebijakan backup yang baik menjawab tiga pertanyaan: **apa** yang disalin, **seberapa sering**, dan **di mana** salinannya disimpan."
        ],
        changed: [["+", "Data " + FULL + " GB"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Full", title: "Full backup",
        text: [
          "**Full backup** menyalin **seluruh** data, memberi potret lengkap sistem. Jika dilakukan setiap hari, seminggu menghabiskan **" + fmtN(total("full")) + " GB**.",
          "Kelebihannya: pemulihan paling sederhana, cukup **1 file** terakhir."
        ],
        changed: [["+", "7 × " + FULL + " GB = " + fmtN(total("full")) + " GB"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Differential", title: "Differential backup",
        text: [
          "**Differential** hanya menyalin perubahan **sejak full backup terakhir**. Full dilakukan hari Minggu; Senin menyalin 10 GB, Selasa 20 GB, dan seterusnya sampai Sabtu 60 GB.",
          "Seminggu hanya **" + total("diff") + " GB**. Untuk memulihkan hari Sabtu cukup **2 file**: full Minggu + differential Sabtu."
        ],
        changed: [["~", "Tersimpan " + fmtN(total("full")) + " → " + total("diff") + " GB"], ["~", "File untuk pulih 1 → 2"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Incremental", title: "Incremental backup",
        text: [
          "**Incremental** hanya menyalin perubahan **sejak backup terakhir apa pun**: 10 GB per hari. Paling cepat dan paling hemat: **" + total("incr") + " GB** seminggu.",
          "Harganya, pemulihan bertahap: full Minggu lalu **semua** incremental Senin sampai Sabtu, **7 file** berurutan. Satu file rusak, rantainya putus."
        ],
        callout: { type: "IDE KUNCI", text: "Hemat saat menyalin = repot saat memulihkan. Pilih berdasarkan seberapa cepat sistem harus kembali." },
        changed: [["~", "Tersimpan " + total("diff") + " → " + total("incr") + " GB"], ["~", "File untuk pulih 2 → 7"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "RAID", title: "Continuous backup (RAID)",
        text: [
          "**Continuous backup** menyalin setiap perubahan seketika. Slide menyebut **RAID** (*redundant array of independent disks*); misalnya RAID 1 menulis data yang sama ke dua disk sekaligus.",
          "Saat satu disk rusak, disk cerminnya langsung melayani tanpa menunggu proses restore."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "RAID melindungi dari disk rusak, bukan dari data yang terhapus atau terenkripsi ransomware: kesalahan itu ikut tersalin ke disk cermin. Backup terpisah tetap diperlukan." },
        changed: [["+", "Disk cermin"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "Media", title: "Media dan lokasi",
        text: [
          "**Tape** tahan lama dan murah untuk arsip jangka panjang. **Disk** memberi akses dan pemulihan cepat. **Cloud** skalabel dan bisa diakses dari jauh.",
          "Penyimpanan **offsite** atau cloud menambah perlindungan karena **memisahkan backup secara geografis** dari data center. Keamanan datanya tetap harus dijaga, misalnya dengan enkripsi."
        ],
        changed: [["+", "Disk, tape, cloud, offsite"]],
        frames: steps[5]
      },
      {
        kind: "KASUS", short: "Ransomware", title: "Kasus: ransomware",
        text: [
          "Ransomware tidak hanya mengunci server, tetapi juga **mencari backup** yang terhubung ke jaringan agar korban tidak punya pilihan selain membayar.",
          "Slide menyebut dua pertahanan: **backup air-gapped** (terputus secara fisik dari jaringan) dan **backup immutable** (tidak bisa diubah atau dihapus selama periode tertentu). Ditambah **edukasi karyawan** tentang cara ransomware masuk."
        ],
        changed: [["-", "Backup di jaringan ikut terkunci"], ["+", "Immutable & air-gapped selamat"]],
        frames: steps[6]
      },
      {
        kind: "SOLUSI", short: "DRP", title: "Disaster recovery planning",
        text: [
          "**DRP** berfokus memulihkan sistem IT, akses data, dan infrastruktur setelah bencana besar. Rencananya butuh **inventaris dan penilaian aset IT** agar tahu apa yang dipulihkan lebih dulu.",
          "Menyalakan ulang dari backup dilakukan **terkoordinasi, aman, dan teratur**: database, lalu server aplikasi, baru kasir dan toko online."
        ],
        callout: { type: "ANALOGI", text: "BCP seperti genset yang menjaga toko tetap buka saat listrik padam. DRP seperti teknisi yang memperbaiki jaringan listriknya sampai normal kembali." },
        changed: [["+", "Urutan pemulihan 1–4"]],
        frames: steps[7]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Backup yang baik menyeimbangkan ruang simpan dan kecepatan pulih, disimpan terpisah dari data aslinya, dan diuji lewat rencana pemulihan."],
        bullets: [
          "Full: 1 file untuk pulih, paling boros.",
          "Differential: full + 1 file terakhir.",
          "Incremental: paling hemat, pulih berantai.",
          "RAID untuk kerusakan disk; offsite/cloud untuk bencana lokasi.",
          "Air-gapped & immutable melawan ransomware; DRP untuk menyalakan ulang dengan teratur."
        ],
        quiz: [
          { q: "Backup yang hanya menyalin perubahan sejak backup terakhir apa pun disebut…", options: ["Full", "Differential", "Incremental", "Mirroring"], answer: 2, why: "Incremental: perubahan sejak backup sebelumnya, apa pun jenisnya." },
          { q: "Full hari Minggu + differential setiap hari. Untuk memulihkan hari Kamis dibutuhkan…", options: ["1 file", "2 file", "4 file", "5 file"], answer: 1, why: "Full Minggu + differential Kamis." },
          { q: "Backup yang terputus secara fisik dari jaringan disebut…", options: ["Immutable", "Air-gapped", "RAID", "Cloud"], answer: 1, why: "Air-gapped backup tidak terjangkau ransomware lewat jaringan." }
        ],
        changed: [],
        frames: steps[8]
      }
    ],
    next: "Pelajaran berikutnya: **Etika, Teknologi Baru & Budaya Keamanan**."
  });
})();
