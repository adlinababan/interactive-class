/* Pelajaran: Etika, Teknologi Baru & Budaya Keamanan (Modul 12 · Sesi 23–24 · Bab 13 · LO 4)
 * Mengikuti slide "Legal and Ethical Considerations (1–3)": cyberethics, kepatuhan perlindungan data (minimisasi, persetujuan,
 * penanganan kebocoran), ethical hacking & penetration testing, privasi (enkripsi, privacy by design, anonimisasi), HKI & DRM;
 * "Emerging Technologies and Security (1–3)": cloud (CASB), IoT, blockchain, AI, quantum/AR/VR; "Building a Resilient
 * Cybersecurity Culture (1–5)"; Knowledge Check 13-3 dan Self Assessment.
 * Kasus: MartKita. Hash blok adalah 8 karakter pertama SHA-256 (prev + isi), dihitung dengan Python hashlib.
 * Persentase simulasi phishing adalah ilustrasi.
 */
(function () {
  const S = NetStory({ nodes: [], edges: [], zones: [], flows: [] });
  const steps = [];
  const M = (ethics, tech, culture) => ({ ethics, tech, culture });

  // 1 — MASALAH
  S.s.nodes = [
    { id: "mk", kind: "server", label: "MartKita", u: 0, v: 0 },
    { id: "law", kind: "box", theme: "violet", label: "Hukum & etika", u: -5.0, v: -1.8 },
    { id: "tech", kind: "cloud", label: "Teknologi baru", u: 5.0, v: -1.8 },
    { id: "ppl", kind: "pc", label: "Budaya orang-orangnya", u: 0, v: 3.6 }
  ];
  S.s.edges = [{ a: "law", b: "mk", kind: "logic" }, { a: "tech", b: "mk", kind: "logic" }, { a: "ppl", b: "mk", kind: "logic" }];
  S.snap({ note: "Keamanan juga soal benar-salah, teknologi yang terus berubah, dan kebiasaan manusia", tone: "keep", metrics: M(0, 0, 0), dur: 2600 });
  steps.push(S.take());

  // 2 — cyberethics & kepatuhan perlindungan data
  S.s.edges = [];
  S.s.nodes = [
    { id: "form", kind: "phone", label: "Formulir member", sub: "nama, HP, tgl lahir, … ibu kandung?", subTone: "warn", u: -5.0, v: 0 },
    { id: "db", kind: "db", label: "Data member", u: 0, v: 0 },
    { id: "cons", kind: "box", theme: "teal", label: "Persetujuan", sub: "untuk promo via WA", u: 0, v: 3.2 },
    { id: "brk", kind: "box", theme: "rose", label: "Prosedur kebocoran", sub: "lapor ≤ 3 × 24 jam", u: 4.8, v: 0 }
  ];
  S.s.edges = [{ a: "form", b: "db" }, { a: "cons", b: "db", kind: "logic" }, { a: "db", b: "brk", kind: "logic" }];
  S.snap({ note: "Cyberethics: memakai teknologi dengan menghormati hak pengguna dan integritas data", flows: [{ path: ["form", "db"], kind: "data", dur: 1.2 }], metrics: M(1, 0, 0), dur: 2400 });
  S.set("form", { sub: "nama, HP, tgl lahir", subTone: "ok", state: "ok" });
  S.snap({ note: "Kepatuhan: minimisasi data (jangan minta yang tidak perlu), kelola persetujuan, siapkan prosedur kebocoran", tone: "done", flows: [{ path: ["cons", "db"], kind: "data", dur: 1 }], metrics: M(2, 0, 0), dur: 2700 });
  steps.push(S.take());

  // 3 — ethical hacking & pentest
  S.s.nodes = [
    { id: "wh", kind: "laptop", theme: "teal", label: "Pentester (white hat)", sub: "izin tertulis + kode etik", subTone: "ok", u: -5.4, v: 0 },
    { id: "fw", kind: "proxy", label: "Firewall", u: -1.6, v: 0 },
    { id: "srv", kind: "server", label: "Server MartKita", u: 1.8, v: 0 },
    { id: "rep", kind: "printer", label: "Laporan celah", u: 5.2, v: 2.4 }
  ];
  S.s.edges = [{ a: "wh", b: "fw", kind: "wan" }, { a: "fw", b: "srv" }, { a: "srv", b: "rep", kind: "logic" }];
  S.snap({ note: "Penetration testing: profesional mensimulasikan serangan, dengan izin", flows: [{ path: ["wh", "fw", "srv"], kind: "req", dur: 1.6, count: 2 }], metrics: M(3, 0, 0), dur: 2400 });
  S.set("srv", { state: "hl", sub: "2 celah ditemukan", subTone: "warn" });
  S.set("rep", { state: "ok", sub: "diperbaiki sebelum penjahat tahu", subTone: "ok" });
  S.snap({ note: "Celah ditemukan dan dilaporkan, bukan dimanfaatkan: menghormati privasi dan kerahasiaan data", tone: "done", flows: [{ path: ["srv", "rep"], kind: "data", dur: 1 }], metrics: M(3, 0, 0), dur: 2600 });
  steps.push(S.take());

  // 4 — privasi & HKI
  S.s.edges = [];
  S.s.nodes = [{ id: "db", kind: "db", label: "Data member", u: -4.0, v: 0 }, { id: "ana", kind: "app", theme: "teal", label: "Tim analitik", u: 3.6, v: 0 }];
  S.s.edges = [{ a: "db", b: "ana", kind: "logic" }];
  S.snap({
    note: "Anonimisasi: data tidak bisa lagi dikaitkan ke orang tertentu, tetapi tetap berguna untuk analisis", tone: "done", flows: [{ path: ["db", "ana"], kind: "data", dur: 1.4 }], metrics: M(4, 0, 0), dur: 2800,
    card: { type: "table", at: "right", title: "Sebelum dan sesudah anonimisasi (contoh)", cols: ["Kolom", "Asli", "Dianonimkan"], rows: [
      ["Nama", "Rina Siregar", "Pelanggan #A17"], ["No. HP", "0812-1234-5678", "(dihapus)"], ["Umur", "23", "20–29"], ["Kota", "Medan", "Medan"], ["Belanja/bulan", "Rp 640.000", "Rp 640.000"]],
      foot: "Privasi juga dijaga dengan **enkripsi**, **kontrol akses**, dan **privacy by design**. HKI dilindungi dengan **DRM**, enkripsi, kontrol akses, dan edukasi karyawan." }
  });
  steps.push(S.take());

  // 5 — cloud & IoT
  S.s.edges = [];
  S.s.nodes = [
    { id: "staff", kind: "laptop", label: "Staf", u: -5.4, v: 0 },
    { id: "casb", kind: "proxy", label: "CASB", sub: "visibilitas & kontrol cloud", u: -1.6, v: 0, sparkle: true },
    { id: "c1", kind: "cloud", label: "Email & dokumen", u: 2.8, v: -2.0 },
    { id: "c2", kind: "cloud", label: "Aplikasi tak resmi", u: 2.8, v: 2.2 },
    { id: "cam", kind: "ap", label: "Kamera CCTV IoT", sub: "kata sandi default!", subTone: "err", u: -4.8, v: 3.6 }
  ];
  S.s.edges = [{ a: "staff", b: "casb" }, { a: "casb", b: "c1", kind: "wan" }, { a: "casb", b: "c2", kind: "wan", state: "cut" }, { a: "cam", b: "staff", kind: "wifi" }];
  S.snap({ note: "Cloud: CASB memberi visibilitas dan kontrol atas layanan cloud yang dipakai staf", flows: [{ path: ["staff", "casb", "c1"], kind: "data", dur: 1.6 }, { path: ["staff", "casb"], kind: "err", dur: 1, delay: 0.4 }], metrics: M(4, 1, 0), dur: 2600 });
  S.set("cam", { sub: "update + kata sandi kuat + enkripsi", subTone: "ok", state: "ok" });
  S.snap({ note: "IoT: desain aman, update rutin, autentikasi kuat, dan enkripsi", tone: "done", metrics: M(4, 2, 0), dur: 2400 });
  steps.push(S.take());

  // 6 — blockchain & AI
  S.s.edges = [];
  const blk = (id, label, sub, u, tone, state) => ({ id, kind: "box", theme: "sand", label, sub, subTone: tone, u, v: -0.6, state });
  S.s.nodes = [
    blk("b1", "Blok 1: beras Rp 75.000", "hash bf756ba9", -5.2),
    blk("b2", "Blok 2: minyak Rp 38.000", "prev bf756ba9 · hash 20aa48f3", 0),
    blk("b3", "Blok 3: gula Rp 17.500", "prev 20aa48f3 · hash c241560b", 5.2)
  ];
  S.s.edges = [{ a: "b1", b: "b2" }, { a: "b2", b: "b3" }];
  S.snap({ note: "Blockchain: setiap blok menyimpan hash blok sebelumnya", flows: [{ path: ["b1", "b2", "b3"], kind: "data", dur: 2 }], metrics: M(4, 3, 0), dur: 2400 });
  S.s.nodes[0] = blk("b1", "Blok 1: beras Rp 7.500", "hash 4fd07699", -5.2, "err", "err");
  S.s.nodes[1] = blk("b2", "Blok 2: minyak Rp 38.000", "prev bf756ba9 ≠ 4fd07699", 0, "err", "err");
  S.snap({ note: "Ubah satu angka, hash-nya berubah dan rantainya tidak cocok lagi: pengubahan langsung ketahuan", tone: "alert", metrics: M(4, 3, 0), dur: 2800 });
  S.s.edges = [];
  S.s.nodes = [
    { id: "ai", kind: "app", theme: "teal", label: "AI pendeteksi", sub: "deteksi lebih cepat & akurat", subTone: "ok", u: -3.0, v: 0 },
    { id: "bad", kind: "laptop", theme: "rose", label: "Penyerang ber-AI", sub: "phishing lebih meyakinkan", subTone: "err", u: 3.0, v: 0 }
  ];
  S.s.edges = [{ a: "bad", b: "ai", kind: "wan" }];
  S.snap({ note: "AI bermata dua: mempercepat deteksi ancaman, tetapi juga dipakai penyerang", tone: "keep", flows: [{ path: ["bad", "ai"], kind: "err", dur: 1.2 }], metrics: M(4, 4, 0), dur: 2600 });
  steps.push(S.take());

  // 7 — teknologi masa depan
  S.s.edges = [];
  S.s.nodes = [
    { id: "q", kind: "box", theme: "violet", label: "Komputasi kuantum", sub: "bisa melemahkan enkripsi saat ini", subTone: "warn", u: -4.4, v: 0 },
    { id: "ar", kind: "box", theme: "blue", label: "AR / VR", sub: "data sensor & lokasi", subTone: "warn", u: 0, v: 0 },
    { id: "col", kind: "token", label: "Industri · akademisi · pemerintah", u: 4.6, v: 0 }
  ];
  S.snap({ note: "Analisis dan mitigasi ancaman sebelum teknologi baru dipakai luas, lewat kolaborasi", metrics: M(4, 5, 0), dur: 2600 });
  steps.push(S.take());

  // 8 — SOLUSI: budaya keamanan
  const CLICK = [30, 18, 9];
  S.s.nodes = [
    { id: "lead", kind: "server", label: "Pimpinan", sub: "mendukung & menegakkan", u: 0, v: -3.0 },
    { id: "s1", kind: "pc", label: "Staf toko", u: -4.6, v: 1.4 },
    { id: "s2", kind: "pc", label: "Staf gudang", u: 0, v: 2.4 },
    { id: "s3", kind: "pc", label: "Staf kantor", u: 4.6, v: 1.4 }
  ];
  S.s.edges = [{ a: "lead", b: "s1", kind: "logic" }, { a: "lead", b: "s2", kind: "logic" }, { a: "lead", b: "s3", kind: "logic" }];
  CLICK.forEach((p, k) => {
    S.s.nodes.forEach((n) => { if (n.id[0] === "s") { n.sub = "klik phishing simulasi: " + p + "%"; n.subTone = k === 2 ? "ok" : "warn"; } });
    S.snap({
      note: k === 0 ? "Simulasi phishing awal: 30% staf mengklik tautan (ilustrasi)" : k === 1 ? "Pelatihan rutin + gamifikasi + insentif" : "Ukur, minta umpan balik, perbaiki: budaya yang terus berkembang",
      tone: k === 2 ? "done" : "keep", flows: [{ path: ["lead", "s1"], kind: "data", dur: 1 }, { path: ["lead", "s2"], kind: "data", dur: 1, delay: 0.2 }, { path: ["lead", "s3"], kind: "data", dur: 1, delay: 0.4 }].concat(k === 2 ? [{ path: ["s2", "lead"], kind: "res", dur: 1, delay: 0.8 }] : []),
      metrics: M(4, 5, k + 1), dur: 2300
    });
  });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 9 — RANGKUMAN
  S.snap({
    note: null, metrics: M(4, 5, 3), dur: 900,
    card: { type: "table", at: "center", title: "Etika, teknologi baru, dan budaya", cols: ["Bagian", "Inti"], rows: [
      ["Hukum & etika", "Cyberethics, kepatuhan data (minimisasi, persetujuan, kebocoran), pentest berizin, privasi, HKI"],
      ["Cloud & IoT", "CASB untuk visibilitas cloud; IoT: desain aman, update, autentikasi, enkripsi"],
      ["Blockchain & AI", "Catatan anti-ubah; AI mempercepat deteksi tetapi juga dipakai penyerang"],
      ["Masa depan", "Kuantum, AR/VR: analisis risiko sebelum dipakai luas"],
      ["Budaya", "Dukungan pimpinan, security-first mindset, pelatihan, gamifikasi, metrik, umpan balik"]],
      foot: "Knowledge Check 13-3: cloud memberi **skalabilitas dan berbagi sumber daya**, tetapi menuntut **perlindungan data yang lebih kuat**." }
  });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "etika-budaya-keamanan",
    renderer: "net",
    title: "Etika, Teknologi Baru & Budaya Keamanan",
    subtitle: "Keamanan tidak berhenti di firewall: ada hukum yang harus dipatuhi, teknologi baru yang membawa risiko baru, dan kebiasaan orang yang menentukan segalanya.",
    minutes: 14,
    level: "Pemula",
    lo: "LO 4",
    learn: [
      { text: "Cyberethics dan kepatuhan perlindungan data", at: 1 },
      { text: "Ethical hacking dan penetration testing", at: 2 },
      { text: "Privasi, anonimisasi, dan HKI", at: 3 },
      { text: "Cloud, IoT, blockchain, AI, teknologi masa depan", at: 4 },
      { text: "Membangun budaya keamanan yang tangguh", at: 7 }
    ],
    metrics: [
      { key: "ethics", label: "Aspek hukum & etika", icon: "⚖" },
      { key: "tech", label: "Teknologi dibahas", icon: "☁" },
      { key: "culture", label: "Tahap budaya", icon: "♟", total: true }
    ],
    legend: [
      { color: "#6366f1", round: true, label: "Permintaan" },
      { color: "#10b981", round: true, label: "Data / umpan balik" },
      { color: "#e11d48", round: true, label: "Ditolak / tidak cocok" }
    ],
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Di luar teknis", title: "Keamanan di luar teknis",
        text: [
          "Pelajaran-pelajaran sebelumnya membahas teknologi dan prosedur. Bagian terakhir slide melihat tiga hal lain: **hukum dan etika**, **teknologi baru**, dan **budaya** orang-orang di organisasi.",
          "Ketiganya sering menentukan apakah pengamanan teknis benar-benar bekerja."
        ],
        changed: [["+", "Hukum, teknologi baru, budaya"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Etika & data", title: "Cyberethics dan kepatuhan data",
        text: [
          "**Cyberethics** mempelajari isu etika dalam pemakaian TI, dan menuntun pengembangan teknologi yang **menghormati hak pengguna dan integritas data**.",
          "Kepatuhan pada hukum perlindungan data berarti: **minimisasi data** (formulir member tidak perlu menanyakan nama ibu kandung), **pengelolaan persetujuan** (setuju dikirimi promo), dan **prosedur saat terjadi kebocoran**."
        ],
        changed: [["-", "Kolom yang tidak perlu"], ["+", "Persetujuan, prosedur kebocoran"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Pentest", title: "Ethical hacking & penetration testing",
        text: [
          "**Ethical hacking** dan **penetration testing**: profesional terlatih **mensimulasikan serangan** untuk menemukan celah sebelum dimanfaatkan penjahat.",
          "Bedanya dengan peretas jahat ada pada **izin** dan **kode etik**: menghormati privasi, kerahasiaan, dan integritas sistem serta data, lalu **melaporkan** celahnya."
        ],
        changed: [["+", "2 celah ditemukan dan dilaporkan"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Privasi", title: "Privasi dan HKI",
        text: [
          "Privasi dilindungi dengan **enkripsi kuat**, **kontrol akses**, dan **privacy by design** (privasi dirancang sejak awal). **Anonimisasi** membuat data tidak bisa lagi dikaitkan ke orang tertentu, sehingga aman dipakai tim analitik.",
          "**Hak kekayaan intelektual** (HKI) dilindungi dengan kombinasi hukum, teknis, dan organisasi: **DRM**, enkripsi, kontrol akses, serta edukasi karyawan."
        ],
        changed: [["+", "Data dianonimkan"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Cloud & IoT", title: "Cloud dan IoT",
        text: [
          "Cloud mengubah cara bisnis mengelola data. **CASB** (*cloud access security broker*) memberi **visibilitas dan kontrol** atas layanan cloud yang dipakai staf, termasuk memblokir aplikasi tak resmi.",
          "Perangkat **IoT** seperti kamera CCTV sering memakai kata sandi bawaan. Amankan dengan desain yang aman, update rutin, autentikasi kuat, dan enkripsi."
        ],
        changed: [["+", "CASB"], ["~", "CCTV: kata sandi default → kuat"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "Blockchain & AI", title: "Blockchain dan AI",
        text: [
          "**Blockchain** menyimpan catatan yang transparan dan **sulit diubah** memakai kriptografi: setiap blok menyimpan hash blok sebelumnya. Mengubah harga beras dari Rp 75.000 menjadi Rp 7.500 mengubah hash blok 1 (`bf756ba9` → `4fd07699`), sehingga blok 2 langsung tidak cocok.",
          "**AI** mempercepat dan mempertajam deteksi ancaman, tetapi penyerang juga memakainya, misalnya untuk membuat email phishing yang lebih meyakinkan."
        ],
        changed: [["+", "Rantai blok dengan hash"], ["+", "AI di dua sisi"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "Masa depan", title: "Teknologi masa depan",
        text: [
          "Komputasi kuantum, AR, dan VR kemungkinan membawa risiko baru. Contohnya, komputer kuantum diperkirakan bisa melemahkan sebagian enkripsi yang dipakai sekarang.",
          "Ancaman perlu dianalisis dan dimitigasi **sebelum** teknologinya dipakai luas, lewat **kolaborasi industri, akademisi, dan pemerintah**."
        ],
        changed: [["+", "Kuantum, AR/VR"]],
        frames: steps[6]
      },
      {
        kind: "SOLUSI", short: "Budaya", title: "Budaya keamanan yang tangguh",
        text: [
          "Keamanan harus menjadi **nilai inti** organisasi. **Pimpinan** mendukung dan menegakkan kebijakan, staf dibangun dengan **security-first mindset** lewat pelatihan rutin, **gamifikasi**, dan **insentif**.",
          "Ukur hasilnya: survei, umpan balik, dan jumlah insiden. Di contoh ini, simulasi phishing turun dari 30% ke 9% staf yang mengklik. Saluran umpan balik membuat budayanya terus beradaptasi."
        ],
        callout: { type: "IDE KUNCI", text: "Teknologi bisa dibeli; budaya harus dibangun. Staf yang waspada adalah lapisan keamanan yang paling sulit ditembus." },
        changed: [["~", "Klik phishing 30% → 9% (ilustrasi)"]],
        frames: steps[7]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Hukum dan etika memberi batas, teknologi baru membawa peluang sekaligus risiko, dan budaya menentukan apakah semuanya dijalankan."],
        bullets: [
          "Cyberethics & kepatuhan: minimisasi, persetujuan, prosedur kebocoran.",
          "Pentest: serangan simulasi yang berizin dan beretika.",
          "Privasi: enkripsi, privacy by design, anonimisasi; HKI: DRM.",
          "Cloud (CASB), IoT, blockchain, AI, kuantum: nilai risikonya sejak awal.",
          "Budaya: pimpinan, pelatihan, gamifikasi, metrik, umpan balik."
        ],
        quiz: [
          { q: "Bagaimana cloud computing memengaruhi keamanan sistem?", options: ["Membuat keamanan tidak diperlukan", "Memberi skalabilitas, tetapi menuntut perlindungan data yang lebih kuat", "Selalu lebih aman dari server sendiri", "Hanya memengaruhi biaya"], answer: 1, why: "Knowledge Check 13-3." },
          { q: "Mensimulasikan serangan dengan izin untuk menemukan celah disebut…", options: ["Phishing", "Penetration testing", "Anonimisasi", "Baiting"], answer: 1, why: "Ethical hacking / penetration testing." },
          { q: "Kenapa mengubah satu blok dalam blockchain mudah ketahuan?", options: ["Bloknya terkunci kata sandi", "Hash blok berubah sehingga tidak cocok dengan blok berikutnya", "Ada CCTV", "Data dihapus otomatis"], answer: 1, why: "Setiap blok menyimpan hash blok sebelumnya." }
        ],
        changed: [],
        frames: steps[8]
      }
    ],
    next: "Self assessment dari slide: sebutkan **dua profil penyerang** beserta motif utamanya, dan **satu unsur penting** dalam kebijakan backup yang efektif."
  });
})();
