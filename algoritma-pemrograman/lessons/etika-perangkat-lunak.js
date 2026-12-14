/* Pelajaran: Etika dalam Pengembangan Perangkat Lunak (Modul 07 · Teori 13 · LO 2)
 * Mengikuti slide Session 13 "Ethical Issues in Software Development" (sumber slide: x-team.com):
 * pengertian etika, delapan area (Data Privacy, Accessibility, Addictive Design, Algorithmic Bias, Software Security,
 * Environmental Impact, Software Transparency, Interoperability), dan "A Better World".
 * Isi kartu adalah ringkasan berbahasa Indonesia dari poin-poin slide.
 */
(function () {
  const S = NetStory({ nodes: [], edges: [], zones: [], flows: [] });
  const steps = [];
  const AREAS = [
    { id: "priv", kind: "db", label: "Data Privacy", u: -2.59, v: -5.6 },
    { id: "acc", kind: "pc", label: "Accessibility", u: 0.43, v: -6.6 },
    { id: "add", kind: "phone", label: "Addictive Design", u: 1.9, v: -4.8 },
    { id: "bias", kind: "app", label: "Algorithmic Bias", u: 1.9, v: -1.2 },
    { id: "sec", kind: "proxy", label: "Software Security", u: 1.3, v: 3.8 },
    { id: "env", kind: "cloud", label: "Environmental Impact", u: -0.43, v: 5.6 },
    { id: "tra", kind: "printer", label: "Transparency", u: -3.02, v: 4.0 },
    { id: "int", kind: "switch", label: "Interoperability", u: -3.6, v: -1.0 }
  ];
  const APP = { id: "app", kind: "server", label: "Software buatanmu", sub: "dipakai jutaan orang", u: 0, v: 0 };
  let shown = 0;
  const reveal = (i, card, note, extra) => {
    shown = i + 1;
    S.s.nodes = [APP, ...AREAS.slice(0, shown).map((a, k) => ({ ...a, state: k === i ? "hl" : "ok" }))];
    S.s.edges = AREAS.slice(0, shown).map((a) => ({ a: a.id, b: "app", kind: "logic" }));
    S.snap(Object.assign({ note, flows: [{ path: [AREAS[i].id, "app"], kind: "data", dur: 1.2 }], metrics: { n: shown }, card: Object.assign({ type: "table", at: "right" }, card), dur: 2800 }, extra || {}));
  };

  // 1 — MASALAH: mengapa etika
  S.s.nodes = [APP];
  S.snap({ note: "Software menyentuh hampir semua aspek kehidupan modern", tone: "keep", metrics: { n: 0 }, dur: 2200 });
  S.snap({
    note: "Segelintir engineer bisa menulis aplikasi yang menjangkau jutaan orang lintas negara", tone: "alert", metrics: { n: 0 }, dur: 2600,
    card: { type: "table", at: "right", title: "Etika dalam software", cols: ["", "Menurut slide"], rows: [
      ["Etika", "cabang filsafat tentang benar dan salah"], ["Dalam software", "prinsip agar software baik bagi dunia dan penggunanya"], ["Mengapa penting", "engineer punya pengaruh lebih besar dari sebelumnya"], ["Tanggung jawab", "etis sambil tetap memenuhi kebutuhan bisnis"]] }
  });
  steps.push(S.take());

  // 2 — Data privacy
  reveal(0, { title: "Data Privacy", cols: ["Elemen", "Artinya"], rows: [
    ["User consent", "jelaskan data apa, untuk apa, dibagi ke siapa; minta izin dulu"], ["Data minimization", "ambil hanya data yang benar-benar perlu"], ["Third-party sharing", "data dibagi ke pihak ketiga tetap tanggung jawabmu"], ["Akses, koreksi, hapus", "pengguna berhak; di banyak negara wajib hukum"]],
    foot: "Kerangka acuan: GDPR, CCPA" }, "Data yang dipercayakan pengguna harus dikumpulkan, diproses, dan disimpan dengan benar dan aman");
  steps.push(S.take());

  // 3 — Accessibility
  reveal(1, { title: "Accessibility", cols: ["Cara", "Contoh"], rows: [
    ["Teks alternatif", "alt text pada gambar"], ["Teknologi bantu", "kompatibel dengan screen reader"], ["", "kaca pembesar (magnifier)"], ["", "speech recognition"]],
    foot: "Semua orang berhak dan mampu memakai software-mu" }, "Dunia digital harus bisa diakses semua orang, termasuk penyandang disabilitas");
  steps.push(S.take());

  // 4 — Addictive design
  reveal(2, { title: "Addictive Design", cols: ["Fitur", "Risikonya"], rows: [
    ["Notifikasi berlebihan", "memancing pengguna terus kembali"], ["Feed tanpa akhir, autoplay", "sulit berhenti"], ["Validasi sosial", "like, jumlah pengikut"], ["Reward & gamifikasi", "dipakai karena mekanisme, bukan karena senang"]],
    foot: "Software etis memperkaya hidup pengguna, bukan menguasai waktunya" }, "Mekanisme yang membuat ketagihan mengorbankan kesejahteraan pengguna: tidak etis", { tone: "alert" });
  steps.push(S.take());

  // 5 — Algorithmic bias
  reveal(3, { title: "Algorithmic Bias", cols: ["Langkah", "Penjelasan"], rows: [
    ["Sadari bias data", "dataset bisa condong ke kelompok tertentu"], ["Dataset beragam", "melatih algoritma dengan data yang beragam"], ["Tim beragam", "libatkan orang yang beragam saat membangun dan meninjau"]],
    foot: "Sangat penting di bidang AI, yang perannya makin besar" }, "Software tidak punya moral sendiri, tetapi bisa memakai data yang bias");
  steps.push(S.take());

  // 6 — Software security
  reveal(4, { title: "Software Security", cols: ["", "Menurut slide"], rows: [
    ["\"Move fast and break things\"", "rilis cepat boleh, tetapi tetap stabil dan aman"], ["Industri kritis", "dirgantara, manufaktur, kesehatan"], ["Akibat bug", "bisa membahayakan nyawa"], ["Kewajiban", "praktik secure coding di semua industri"]] }, "Kerja cepat tidak boleh mengorbankan keamanan dan kestabilan");
  steps.push(S.take());

  // 7 — Environmental impact
  reveal(5, { title: "Environmental Impact", cols: ["Pertimbangan", "Contoh"], rows: [
    ["Cloud berkelanjutan", "auto-scaling saat trafik rendah"], ["Mode hemat daya", "sleep mode, power-saving"], ["CDN", "mengurangi transfer data"], ["Dorong perilaku ramah lingkungan", "adaptive bitrate streaming video"]],
    foot: "Slide: data center ≈ 1% emisi gas rumah kaca terkait energi" }, "Makin bergantung pada teknologi, makin besar dampaknya pada lingkungan");
  steps.push(S.take());

  // 8 — Software transparency
  reveal(6, { title: "Software Transparency", cols: ["Isi dokumentasi", "Untuk"], rows: [
    ["Kemampuan & batasan sistem", "developer, pemangku bisnis, pengguna"], ["Cara data diproses", "pengguna"], ["Change log", "semua pihak"], ["Potensi risiko", "terutama aplikasi keuangan dan kesehatan"]] }, "Jelaskan cara kerja sistem dan apa yang bisa diharapkan pengguna: membangun kepercayaan");
  steps.push(S.take());

  // 9 — Interoperability
  reveal(7, { title: "Interoperability", cols: ["Praktik", ""], rows: [
    ["Standar terbuka", "bila memungkinkan"], ["API & dokumentasi jelas", ""], ["Hindari lock-in", "ke sistem proprietary"], ["Portabilitas data", "pengguna bisa pindah sistem"], ["Backward compatibility", "sewajarnya"]] }, "Pengguna tidak boleh terjebak di satu ekosistem; kompetisi tetap sehat");
  steps.push(S.take());

  // 10 — RANGKUMAN
  S.s.nodes = [{ ...APP, state: "ok", sub: "baik untuk pengguna & dunia" }, ...AREAS.map((a) => ({ ...a, state: "ok" }))];
  S.snap({
    note: "Software etis: berjalan baik DAN berdampak baik bagi semua", tone: "done", metrics: { n: 8 }, dur: 1200,
    flows: AREAS.map((a, i) => ({ path: [a.id, "app"], kind: "data", dur: 1.2, delay: i * 0.12 })),
    card: { type: "table", at: "right", title: "Delapan area etika", cols: ["Area", "Satu kalimat"], rows: [
      ["Data Privacy", "izin, data secukupnya, hak pengguna"], ["Accessibility", "bisa dipakai semua orang"], ["Addictive Design", "jangan menjerat pengguna"], ["Algorithmic Bias", "data & tim yang beragam"],
      ["Software Security", "stabil dan aman"], ["Environmental Impact", "hemat energi dan data"], ["Transparency", "dokumentasi jujur"], ["Interoperability", "standar terbuka, data portabel"]] }
  });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "etika-perangkat-lunak",
    renderer: "net",
    title: "Etika dalam Pengembangan Perangkat Lunak",
    subtitle: "Kode yang berjalan benar belum tentu software yang baik. Delapan hal dari slide yang perlu dipikirkan engineer saat membangun aplikasi untuk banyak orang.",
    minutes: 20,
    level: "Pemula",
    lo: "LO 2",
    learn: [
      { text: "Pengertian etika dalam software", at: 0 },
      { text: "Data privacy dan accessibility", at: 1 },
      { text: "Addictive design dan algorithmic bias", at: 3 },
      { text: "Keamanan dan dampak lingkungan", at: 5 },
      { text: "Transparansi dan interoperabilitas", at: 7 }
    ],
    metrics: [{ key: "n", label: "Area etika dibahas (dari 8)", icon: "⚖" }],
    legend: [
      { color: "#f59e0b", round: true, label: "Area yang sedang dibahas" },
      { color: "#10b981", round: true, label: "Sudah dibahas" }
    ],
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Mengapa etika", title: "Mengapa engineer perlu etika",
        text: [
          "**Etika** adalah cabang filsafat tentang apa yang benar dan salah, untuk membimbing perilaku dan keputusan kita. Dalam pengembangan software, etika adalah prinsip yang dipakai engineer untuk menulis software yang baik bagi dunia dan orang-orang di dalamnya.",
          "Etika penting karena engineer kini punya pengaruh yang sangat besar: segelintir orang bisa menulis aplikasi yang dipakai jutaan orang lintas negara dan budaya. Slide membahas **delapan area** yang perlu dipertimbangkan."
        ],
        callout: { type: "ANALOGI", text: "Seperti insinyur jembatan: jembatan yang \"berdiri\" belum cukup. Ia juga harus aman, bisa dilalui kursi roda, dan tidak merusak sungai di bawahnya." },
        changed: [["+", "8 area etika"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Privasi", title: "1. Data Privacy",
        text: [
          "Saat pengguna mempercayakan datanya, kita wajib mengumpulkan, memproses, dan menyimpannya dengan benar dan aman, sesuai kerangka perlindungan data seperti **GDPR** dan **CCPA**.",
          "Empat elemen di slide: **persetujuan pengguna** (jelaskan data apa, untuk apa, dibagi ke siapa), **minimisasi data** (ambil seperlunya), **berbagi ke pihak ketiga** (tetap tanggung jawab kita), serta **hak mengakses, mengoreksi, dan menghapus** data."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Indonesia juga punya UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP). Ini tambahan, tidak disebut di slide." },
        changed: [["+", "Data Privacy"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Aksesibilitas", title: "2. Accessibility",
        text: [
          "Aksesibilitas berpusat pada keberagaman, inklusivitas, dan akses yang setara. Software menyentuh miliaran orang, jadi dunia digital harus bisa diakses semua orang, **termasuk penyandang disabilitas**.",
          "Caranya bermacam-macam: teks alternatif (alt text) pada gambar, serta dukungan untuk teknologi bantu seperti *screen reader*, kaca pembesar, dan pengenalan suara."
        ],
        changed: [["+", "Accessibility"]],
        frames: steps[2]
      },
      {
        kind: "KASUS", short: "Adiktif", title: "3. Addictive Design",
        text: [
          "Banyak aplikasi sengaja dirancang membuat ketagihan: pengguna terus membuka aplikasi bukan karena senang, tetapi karena mekanisme yang memancing keterlibatan terus-menerus. Menurut slide, ini **tidak etis**.",
          "Contohnya: notifikasi berlebihan, feed tanpa akhir dan autoplay, fitur validasi sosial, serta reward dan gamifikasi. Software yang etis memperkaya hidup pengguna, bukan menguasai waktunya."
        ],
        changed: [["+", "Addictive Design"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Bias", title: "4. Algorithmic Bias",
        text: [
          "Software tidak punya moral sendiri, tetapi bisa bekerja dengan dataset yang **condong ke kelompok tertentu**. Ini sangat penting di bidang AI yang perannya makin besar di masyarakat.",
          "Yang perlu dilakukan: sadari berbagai bias data, latih algoritma dengan dataset yang beragam, dan libatkan orang-orang yang beragam saat membangun dan meninjau algoritma."
        ],
        changed: [["+", "Algorithmic Bias"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "Keamanan", title: "5. Software Security",
        text: [
          "Budaya \"move fast and break things\" mendorong rilis fitur secepat mungkin. Ada benarnya, karena *done is better than perfect*, tetapi software tetap harus **stabil dan aman**.",
          "Di industri yang menyangkut keselamatan, seperti dirgantara, manufaktur, dan kesehatan, bug bisa membahayakan nyawa. Di semua industri, gunakan praktik *secure coding* untuk melindungi software dan penggunanya."
        ],
        changed: [["+", "Software Security"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "Lingkungan", title: "6. Environmental Impact",
        text: [
          "Makin besar ketergantungan kita pada teknologi, makin besar pula dampak lingkungannya. Slide menyebut data center menyumbang sekitar **1%** emisi gas rumah kaca terkait energi.",
          "Pertimbangannya: cloud yang berkelanjutan, mode tidur dan hemat daya, CDN untuk mengurangi transfer data, dan mendorong pengguna berperilaku ramah lingkungan. Contohnya *adaptive bitrate streaming* pada layanan video dan *auto-scaling* saat trafik sepi."
        ],
        changed: [["+", "Environmental Impact"]],
        frames: steps[6]
      },
      {
        kind: "TEKNIK", short: "Transparansi", title: "7. Software Transparency",
        text: [
          "Software yang etis **transparan** tentang cara kerjanya dan apa yang bisa diharapkan pengguna. Dokumentasinya jelas dan lengkap, bukan hanya untuk developer, tetapi juga untuk pemangku bisnis dan pengguna akhir.",
          "Isinya: kemampuan dan batasan sistem, cara data diproses, change log, dan potensi risiko. Transparansi membangun kepercayaan, terutama untuk aplikasi keuangan dan kesehatan."
        ],
        changed: [["+", "Software Transparency"]],
        frames: steps[7]
      },
      {
        kind: "TEKNIK", short: "Interoperabilitas", title: "8. Interoperability",
        text: [
          "Rancang sistem yang mendukung **kompetisi yang sehat**: dukung standar industri dan interoperabilitas yang wajar dengan sistem lain.",
          "Praktiknya: standar terbuka, API dan dokumentasi yang jelas, hindari *lock-in* ke sistem proprietary yang tidak perlu, dukung portabilitas data, dan jaga *backward compatibility*. Pengguna tidak boleh terjebak di satu ekosistem."
        ],
        changed: [["+", "Interoperability"]],
        frames: steps[8]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "A Better World",
        text: ["Pengembangan software yang etis lebih dari sekadar menulis kode yang berjalan dengan baik. Ia memikirkan dampak software pada pengguna, masyarakat, dan dunia. Menurut slide, sekadar menyadari kedelapan prinsip ini sudah bisa mengarahkan aplikasi ke desain yang lebih etis."],
        bullets: [
          "Data Privacy dan Accessibility: hormati data dan beri akses yang setara.",
          "Addictive Design dan Algorithmic Bias: jangan menjerat, jangan diskriminatif.",
          "Software Security: cepat boleh, tetapi tetap stabil dan aman.",
          "Environmental Impact: hemat energi dan transfer data.",
          "Transparency dan Interoperability: dokumentasi jujur, standar terbuka, data portabel."
        ],
        quiz: [
          { q: "Mengambil hanya data yang benar-benar dibutuhkan disebut…", options: ["User consent", "Data minimization", "Third-party sharing", "Interoperability"], answer: 1, why: "Salah satu elemen Data Privacy." },
          { q: "Feed tanpa akhir dan notifikasi berlebihan adalah contoh…", options: ["Accessibility", "Addictive design", "Transparency", "Security"], answer: 1, why: "Mekanisme yang memancing keterlibatan terus-menerus." },
          { q: "Menyediakan alt text dan dukungan screen reader termasuk area…", options: ["Accessibility", "Interoperability", "Environmental impact", "Algorithmic bias"], answer: 0, why: "Agar bisa dipakai semua orang, termasuk penyandang disabilitas." }
        ],
        changed: [],
        frames: steps[9]
      }
    ],
    next: "Modul Pemrograman Berorientasi Objek selesai."
  });
})();
