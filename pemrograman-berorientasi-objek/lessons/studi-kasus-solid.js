/* Pelajaran: Studi Kasus SOLID II — Notifikasi Nilai (Modul 12 · Sesi 12 · LO 3, LO 4)
 * Contoh tambahan (bukan dari slide) yang menggabungkan Interface Segregation dan Dependency Injection:
 * Notifier/LampiranNotifier, EmailNotifier, SmsNotifier, NilaiService, TranskripService, dan FakeNotifier untuk pengujian.
 * Semua kode dikompilasi dan dijalankan dengan javac/java 21; output dan pesan error dicocokkan.
 */
(function () {
  const BUDI = "budi@binus.ac.id", SARI = "081298765432";

  // ---------- kode ----------
  const SPLIT_I = [
    ["i_not", "interface Notifier {"],
    ["i_kirim", "    void kirim(String ke, String pesan);"],
    ["", "}"],
    ["i_lamp", "interface LampiranNotifier {"],
    ["i_klamp", "    void kirimLampiran(String ke, String namaFile);"],
    ["", "}"],
    ["", ""]
  ];
  const EMAIL = (ifs) => [
    ["e_cls", "class EmailNotifier implements " + ifs + " {"],
    ["e_kirim", "    public void kirim(String ke, String pesan) { System.out.println(\"[Email] \" + ke + \": \" + pesan); }"],
    ["e_lamp", "    public void kirimLampiran(String ke, String f) { System.out.println(\"[Email] \" + ke + \": lampiran \" + f); }"],
    ["", "}"],
    ["", ""]
  ];
  const SMS_OK = [
    ["s_cls", "class SmsNotifier implements Notifier {"],
    ["s_kirim", "    public void kirim(String ke, String pesan) { System.out.println(\"[SMS] \" + ke + \": \" + pesan); }"],
    ["", "}"],
    ["", ""]
  ];
  const NILAI_DI = [
    ["n_cls", "class NilaiService {"],
    ["n_field", "    private Notifier notifier;"],
    ["n_ctor", "    public NilaiService(Notifier notifier) { this.notifier = notifier; }"],
    ["n_umum", "    public void umumkan(String ke, String matkul, String nilai) {"],
    ["n_call", "        notifier.kirim(ke, \"Nilai \" + matkul + \" Anda: \" + nilai);"],
    ["", "    }"],
    ["", "}"],
    ["", ""]
  ];
  const TRANSKRIP = [
    ["t_cls", "class TranskripService {"],
    ["t_field", "    private LampiranNotifier lampiran;"],
    ["t_ctor", "    public TranskripService(LampiranNotifier lampiran) { this.lampiran = lampiran; }"],
    ["t_kirim", "    public void kirimTranskrip(String ke) { lampiran.kirimLampiran(ke, \"transkrip.pdf\"); }"],
    ["", "}"],
    ["", ""]
  ];
  const mark = (rows) => rows.map(([id, t]) => [id ? "+" + id : "+", t]);
  const MAIN = (...rows) => [["m_cls", "public class Main {"], ["", "    public static void main(String[] args) {"], ...rows, ["", "    }"], ["", "}"]];
  const RAKIT = [
    ["m_email", "        EmailNotifier email = new EmailNotifier();"],
    ["m_sms", "        SmsNotifier sms = new SmsNotifier();"],
    ["", ""],
    ["m_budi", "        new NilaiService(email).umumkan(\"" + BUDI + "\", \"PBO\", \"A\");     // Budi memilih email"],
    ["m_sari", "        new NilaiService(sms).umumkan(\"" + SARI + "\", \"PBO\", \"B+\");      // Sari memilih SMS"],
    ["m_trans", "        new TranskripService(email).kirimTranskrip(\"" + BUDI + "\");"]
  ];

  const CODE = {
    lama: [
      ["i_not", "interface Notifier {"],
      ["i_kirim", "    void kirim(String ke, String pesan);"],
      ["i_klamp", "    void kirimLampiran(String ke, String namaFile);"],
      ["", "}"],
      ["", ""],
      ...EMAIL("Notifier"),
      ["s_cls", "class SmsNotifier implements Notifier {"],
      ["s_kirim", "    public void kirim(String ke, String pesan) { System.out.println(\"[SMS] \" + ke + \": \" + pesan); }"],
      ["s_lamp", "    public void kirimLampiran(String ke, String f) {"],
      ["s_lamp", "        throw new UnsupportedOperationException(\"SMS tidak bisa mengirim lampiran\");"],
      ["s_lamp", "    }"],
      ["", "}"],
      ["", ""],
      ["n_cls", "class NilaiService {"],
      ["n_new", "    private Notifier notifier = new EmailNotifier();   // terkunci ke email"],
      ["n_umum", "    public void umumkan(String ke, String matkul, String nilai) {"],
      ["n_call", "        notifier.kirim(ke, \"Nilai \" + matkul + \" Anda: \" + nilai);"],
      ["", "    }"],
      ["", "}"],
      ["", ""],
      ...MAIN(["m_sari", "        new NilaiService().umumkan(\"" + SARI + "\", \"PBO\", \"B+\");   // Sari memilih SMS"])
    ],
    isp: [...mark(SPLIT_I), ["+e_cls", "class EmailNotifier implements Notifier, LampiranNotifier {"], ...EMAIL("").slice(1), ...mark(SMS_OK)],
    di: [...SPLIT_I, ...EMAIL("Notifier, LampiranNotifier"), ...SMS_OK, ...mark(NILAI_DI), ...mark(TRANSKRIP)],
    jalan: [...SPLIT_I, ...EMAIL("Notifier, LampiranNotifier"), ...SMS_OK, ...NILAI_DI, ...TRANSKRIP, ...MAIN(...mark(RAKIT))],
    salah: [...SPLIT_I, ...EMAIL("Notifier, LampiranNotifier"), ...SMS_OK, ...NILAI_DI, ...TRANSKRIP, ...MAIN(...RAKIT,
      ["+m_bad", "        new TranskripService(sms).kirimTranskrip(\"" + SARI + "\");"])],
    tes: [...SPLIT_I, ...NILAI_DI,
      ["+f_cls", "class FakeNotifier implements Notifier {   // mock untuk pengujian"],
      ["+f_last", "    String terakhir;"],
      ["+f_kirim", "    public void kirim(String ke, String pesan) { terakhir = pesan; }   // dicatat saja"],
      ["+", "}"],
      ["", ""],
      ["u_cls", "public class NilaiServiceTest {"],
      ["", "    public static void main(String[] args) {"],
      ["+u_fake", "        FakeNotifier fake = new FakeNotifier();"],
      ["+u_run", "        new NilaiService(fake).umumkan(\"" + BUDI + "\", \"PBO\", \"A\");"],
      ["+u_print", "        System.out.println(\"Pesan: \" + fake.terakhir);"],
      ["+u_cek", "        System.out.println(fake.terakhir.equals(\"Nilai PBO Anda: A\") ? \"TES LULUS\" : \"TES GAGAL\");"],
      ["", "    }"],
      ["", "}"]]
  };
  const lineOf = (ver, id) => CODE[ver].findIndex((l) => l[0].replace(/^\+/, "") === id) + 1;

  // ---------- panggung ----------
  const m = (id, label, kind) => ({ id, label, kind: kind || "method" });
  const A = (id, label) => ({ id, label, kind: "abstract" });
  const P = { NOT: { u: -4.4, v: -5.4 }, LMP: { u: 0.8, v: -5.4 }, EM: { u: -5.4, v: -0.8 }, SM: { u: -1.6, v: -0.8 },
    NS: { u: 4.6, v: -4.6 }, TS: { u: 4.6, v: -0.4 }, FK: { u: -1.6, v: -0.8 } };
  const fatNot = () => ({ id: "NOT", title: "Notifier", u: -2.6, v: -5.4, theme: "teal", kind: "interface", members: [A("kirim", "kirim(ke, pesan);"), A("lamp", "kirimLampiran(ke, file);")] });
  const notI = () => ({ id: "NOT", title: "Notifier", ...P.NOT, theme: "teal", kind: "interface", members: [A("kirim", "kirim(ke, pesan);")] });
  const lmpI = () => ({ id: "LMP", title: "LampiranNotifier", ...P.LMP, theme: "blue", kind: "interface", members: [A("lamp", "kirimLampiran(ke, file);")] });
  const email = (split) => ({ id: "EM", title: "EmailNotifier", ...P.EM, theme: "sand", impl: split ? ["NOT", "LMP"] : ["NOT"], implLabel: false, members: [m("kirim", "kirim()"), m("lamp", "kirimLampiran()")] });
  const sms = (split) => ({ id: "SM", title: "SmsNotifier", ...P.SM, theme: "warm", impl: ["NOT"], implLabel: false, members: [m("kirim", "kirim()"), ...(split ? [] : [m("lamp", "kirimLampiran() ✕ throw")])] });
  const nilaiOld = () => ({ id: "NS", title: "NilaiService", ...P.NS, theme: "violet", members: [m("new", "notifier = new EmailNotifier()", "attr"), m("umum", "umumkan()")] });
  const nilai = () => ({ id: "NS", title: "NilaiService", ...P.NS, theme: "violet", members: [m("field", "Notifier notifier", "attr"), m("ctor", "NilaiService(Notifier)"), m("umum", "umumkan()")] });
  const trans = () => ({ id: "TS", title: "TranskripService", ...P.TS, theme: "rose", members: [m("field", "LampiranNotifier lampiran", "attr"), m("ctor", "TranskripService(LampiranNotifier)"), m("kirim", "kirimTranskrip()")] });
  const ALL = () => [notI(), lmpI(), email(true), sms(true), nilai(), trans()];

  // ---------- metrik ----------
  const metricsOf = (f) => {
    const out = f.out || [];
    return {
      dummy: (f.classes || []).reduce((n, c) => n + c.members.filter((x) => /throw/.test(x.label)).length, 0),
      hard: (f.classes || []).reduce((n, c) => n + c.members.filter((x) => /= new /.test(x.label) && c.id === "NS").length, 0),
      sent: out.filter((l) => /^\[(Email|SMS)\]/.test(l)).length,
      cerr: out.filter((l) => /^!\S+\.java:\d+: error/.test(l)).length
    };
  };
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], links: [], out: [], code: "lama" }, metricsOf);
  const steps = [];
  const O = (id, title, u, v, theme, attrs) => ({ id, title, u, v, theme, attrs: attrs || [] });

  // 1 — MASALAH: desain lama
  S.s.classes = [fatNot(), email(false), sms(false), nilaiOld()];
  S.snap({ line: ["i_not", "i_kirim", "i_klamp"], note: "Kebutuhan: nilai dikirim lewat email ATAU SMS, transkrip PDF lewat email", marks: { "c:NOT": "new" }, dur: 2500 });
  S.snap({ line: ["s_cls", "s_lamp"], note: "Gejala ISP: SMS tidak bisa mengirim lampiran, tetapi dipaksa menulis method itu", tone: "alert", marks: { "c:SM.m:lamp": "err" }, dur: 2500 });
  S.snap({ line: ["n_cls", "n_new"], note: "Gejala DI: NilaiService mengunci dirinya ke EmailNotifier", tone: "alert", marks: { "c:NS.m:new": "err" }, dur: 2400 });
  S.s.objects = [O("ns", "NilaiService", 4.6, 4.0, "violet", [["notifier", "●"]]), O("em", "EmailNotifier", -5.4, 4.0, "sand")];
  S.s.links = [{ from: "o:ns.a:notifier", to: "o:em", label: "new di dalam" }];
  S.s.out = ["[Email] " + SARI + ": Nilai PBO Anda: B+"];
  S.snap({ line: ["m_sari", "n_call"], note: "Akibatnya: nilai Sari \"dikirim lewat email\" ke nomor HP. Pesan tidak pernah sampai", tone: "alert", flow: { path: ["o:ns", "o:em"], kind: "err" }, marks: { "o:em": "err" }, dur: 2900 });
  steps.push(S.take());

  // 2 — TEKNIK: ISP
  S.s.code = "isp";
  S.s.objects = []; S.s.links = []; S.s.out = [];
  S.s.classes = [notI(), lmpI(), email(true), sms(true), nilaiOld()];
  S.snap({ line: ["i_not", "i_lamp"], note: "ISP: pisahkan kemampuan \"kirim teks\" dan \"kirim lampiran\"", marks: { "c:NOT": "chg", "c:LMP": "new" }, dur: 2300 });
  S.snap({ line: ["e_cls", "s_cls"], note: "Email punya dua kemampuan, SMS cukup satu. Method palsu hilang", tone: "done", marks: { "c:EM": "ok", "c:SM": "ok" }, dur: 2400 });
  steps.push(S.take());

  // 3 — TEKNIK: DI
  S.s.code = "di";
  S.s.classes = ALL();
  S.snap({ line: ["n_cls", "n_field", "n_ctor"], note: "DI: NilaiService menerima Notifier apa pun lewat constructor", marks: { "c:NS": "new", "c:NS.m:ctor": "hl" }, dur: 2400 });
  S.snap({ line: ["t_cls", "t_field", "t_ctor"], note: "TranskripService hanya mau menerima LampiranNotifier", marks: { "c:TS": "new", "c:TS.m:field": "hl" }, dur: 2400 });
  steps.push(S.take());

  // 4 — SOLUSI: rakit dan jalankan
  S.s.code = "jalan";
  S.s.objects = [O("em", "EmailNotifier", -5.4, 3.8, "sand"), O("sm", "SmsNotifier", -1.6, 3.8, "warm")];
  S.snap({ line: ["m_email", "m_sms"], note: "Main membuat layanan, sekali saja", marks: { "o:em": "new", "o:sm": "new" }, dur: 1900 });
  S.s.objects.push(O("n1", "NilaiService", -6.6, 7.6, "violet", [["notifier", "●"]]));
  S.s.links = [{ from: "o:n1.a:notifier", to: "o:em", label: "disuntikkan" }];
  S.s.out = ["[Email] " + BUDI + ": Nilai PBO Anda: A"];
  S.snap({ line: ["m_budi", "n_call"], note: "Budi memilih email → suntikkan EmailNotifier", tone: "done", flow: { path: ["o:n1", "o:em"] }, marks: { "o:n1": "new" }, dur: 2300 });
  S.s.objects.push(O("n2", "NilaiService", -2.4, 7.6, "violet", [["notifier", "●"]]));
  S.s.links.push({ from: "o:n2.a:notifier", to: "o:sm", label: "disuntikkan" });
  S.s.out.push("[SMS] " + SARI + ": Nilai PBO Anda: B+");
  S.snap({ line: ["m_sari", "n_call"], note: "Sari memilih SMS → class yang SAMA, layanan berbeda. Pesan sampai", tone: "done", flow: { path: ["o:n2", "o:sm"] }, marks: { "o:n2": "new" }, dur: 2400 });
  S.s.objects.push(O("t1", "TranskripService", 2.2, 7.6, "rose", [["lampiran", "●"]]));
  S.s.links.push({ from: "o:t1.a:lampiran", to: "o:em" });
  S.s.out.push("[Email] " + BUDI + ": lampiran transkrip.pdf");
  S.snap({ line: ["m_trans", "t_kirim"], note: "Objek EmailNotifier yang sama dipakai ulang untuk transkrip", tone: "done", flow: { path: ["o:t1", "o:em"] }, marks: { "o:t1": "new" }, dur: 2400 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 5 — KASUS: salah suntik
  S.s.code = "salah";
  S.s.out = ["!Main.java:" + lineOf("salah", "m_bad") + ": error: incompatible types: SmsNotifier cannot be converted to LampiranNotifier"];
  S.snap({ line: "m_bad", note: "Menyuntikkan SMS ke TranskripService ditolak compiler, bukan crash di tengah malam", tone: "alert", flow: { path: ["o:sm", "c:TS.m:field"], kind: "err" }, marks: { "o:sm": "err", "c:LMP": "miss" }, dur: 2900 });
  steps.push(S.take());

  // 6 — KASUS: uji dengan mock
  S.s.code = "tes";
  S.s.classes = [notI(), nilai(), { id: "FK", title: "FakeNotifier", ...P.FK, theme: "slate", impl: ["NOT"], implLabel: false, members: [m("last", "terakhir", "attr"), m("kirim", "kirim() → catat")] }];
  S.s.objects = [O("fk", "FakeNotifier", -1.6, 3.8, "slate", [["terakhir", "null"]])];
  S.s.links = [];
  S.s.out = [];
  S.snap({ line: ["f_cls", "u_fake"], note: "Notifier palsu: menyimpan pesan terakhir, tidak mengirim apa pun", marks: { "c:FK": "new", "o:fk": "new" }, dur: 2200 });
  S.s.objects.push(O("n1", "NilaiService", 4.6, 3.8, "violet", [["notifier", "●"]]));
  S.s.links = [{ from: "o:n1.a:notifier", to: "o:fk", label: "disuntikkan" }];
  S.setAttr("fk", "terakhir", "\"Nilai PBO Anda: A\"");
  S.s.out = ["Pesan: Nilai PBO Anda: A", "TES LULUS"];
  S.snap({ line: ["u_run", "u_print", "u_cek"], note: "Format pesan nilai teruji tanpa email/SMS sungguhan", tone: "done", flow: { path: ["o:n1", "o:fk.a:terakhir"] }, marks: { "o:fk.a:terakhir": "chg" }, dur: 2700 });
  steps.push(S.take());

  // 7 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: ["n_ctor", "t_ctor"], note: "ISP memotong kemampuan, DI memasang kemampuan yang tepat", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "studi-kasus-solid",
    renderer: "oop",
    lang: "java",
    title: "Studi Kasus: Notifikasi Nilai",
    subtitle: "Prodi mengirim nilai lewat email atau SMS sesuai pilihan mahasiswa, dan transkrip PDF hanya lewat email. Lihat bagaimana ISP dan DI bersama-sama mencegah pesan nyasar.",
    minutes: 15,
    level: "Menengah",
    lo: "LO 3, LO 4",
    learn: [
      { text: "Mengenali gejala ISP dan DI dalam satu desain", at: 0 },
      { text: "Memecah interface per kemampuan", at: 1 },
      { text: "Menyuntikkan layanan sesuai pilihan pengguna", at: 3 },
      { text: "Compiler menolak suntikan yang salah", at: 4 },
      { text: "Menguji layanan dengan notifier palsu", at: 5 }
    ],
    metrics: [
      { key: "dummy", label: "Method palsu (throw)", icon: "✕" },
      { key: "hard", label: "new di dalam konsumen", icon: "⛓" },
      { key: "sent", label: "Pesan dikirim", icon: "➜" },
      { key: "cerr", label: "Error kompilasi", icon: "⚠" }
    ],
    legend: [
      { color: "#14b8a6", label: "Interface" },
      { color: "#f5c542", label: "Layanan (Email/SMS)" },
      { color: "#8b5cf6", label: "Konsumen" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Desain lama", title: "Satu desain, dua pelanggaran",
        text: [
          "Prodi ingin: nilai akhir diumumkan ke mahasiswa lewat **email atau SMS** (sesuai pilihan masing-masing), dan transkrip PDF dikirim **hanya lewat email**.",
          "Desain lama melanggar dua prinsip sekaligus. **ISP**: `SmsNotifier` dipaksa menulis `kirimLampiran()` yang isinya `throw`. **DI**: `NilaiService` membuat `new EmailNotifier()` sendiri. Akibatnya nilai Sari, yang memilih SMS, \"dikirim lewat email\" ke nomor HP-nya dan tidak pernah sampai."
        ],
        callout: { type: "ANALOGI", text: "Seperti bagian akademik yang hanya punya satu kurir, dan kurir itu hanya bisa mengantar ke alamat rumah. Mahasiswa yang menulis nomor HP di formulir tidak akan pernah menerima suratnya." },
        changed: [["+", "Notifier gemuk (2 method)"], ["+", "SmsNotifier: 1 method palsu"], ["+", "NilaiService: new EmailNotifier() di dalam"], ["+", "Output: pesan nyasar ke nomor HP"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "ISP", title: "Pecah per kemampuan",
        text: [
          "Terapkan pelajaran pertama: `Notifier` hanya berisi `kirim()`, dan kemampuan lampiran dipindah ke `LampiranNotifier`.",
          "`EmailNotifier implements Notifier, LampiranNotifier` karena memang bisa keduanya. `SmsNotifier implements Notifier` saja. Method palsu hilang."
        ],
        changed: [["+", "interface LampiranNotifier"], ["~", "Method palsu 1 → 0"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "DI", title: "Konsumen menerima dari luar",
        text: [
          "Terapkan pelajaran kedua: `NilaiService` menerima `Notifier` lewat constructor, jadi bisa dipasangi email maupun SMS.",
          "`TranskripService` menerima `LampiranNotifier`. Tipe parameter constructor ini sekaligus menjadi **syarat**: hanya layanan yang bisa mengirim lampiran yang boleh dipasang."
        ],
        callout: { type: "IDE KUNCI", text: "ISP menentukan bentuk colokan yang tepat; DI memungkinkan kita memilih alat mana yang dicolokkan." },
        changed: [["+", "NilaiService(Notifier)"], ["+", "TranskripService(LampiranNotifier)"], ["~", "new di dalam konsumen 1 → 0"]],
        frames: steps[2]
      },
      {
        kind: "SOLUSI", short: "Jalankan", title: "Setiap mahasiswa menerima lewat pilihannya",
        text: [
          "`main` membuat `EmailNotifier` dan `SmsNotifier` sekali saja, lalu menyuntikkannya: Budi (email) mendapat `NilaiService(email)`, Sari (SMS) mendapat `NilaiService(sms)`.",
          "Objek email yang sama dipakai ulang untuk `TranskripService`. Hasilnya **3 pesan, semuanya sampai** lewat jalur yang benar."
        ],
        changed: [["+", "Output: [Email] budi…: Nilai PBO Anda: A"], ["+", "Output: [SMS] 0812…: Nilai PBO Anda: B+"], ["+", "Output: [Email] budi…: lampiran transkrip.pdf"]],
        frames: steps[3]
      },
      {
        kind: "KASUS", short: "Salah suntik", title: "Kasus: transkrip lewat SMS?",
        text: [
          "Seorang programmer mencoba `new TranskripService(sms)`. Karena `SmsNotifier` tidak meng-implements `LampiranNotifier`, compiler menolak: *incompatible types: SmsNotifier cannot be converted to LampiranNotifier*.",
          "Pada desain lama, kesalahan ini baru ketahuan saat `UnsupportedOperationException` muncul ketika program sudah dipakai. Sekarang kesalahan ditangkap **sebelum program berjalan**."
        ],
        changed: [["+", "Error kompilasi: incompatible types"]],
        frames: steps[4]
      },
      {
        kind: "KASUS", short: "Mock", title: "Kasus: menguji tanpa mengirim",
        text: [
          "Kita ingin memastikan format pesan nilai benar tanpa mengirim SMS sungguhan ke ribuan mahasiswa. `FakeNotifier` hanya menyimpan pesan terakhir.",
          "Suntikkan ke `new NilaiService(fake)`, panggil `umumkan()`, lalu bandingkan isi `fake.terakhir`. Hasilnya `TES LULUS`, dengan 0 pesan sungguhan terkirim."
        ],
        changed: [["+", "FakeNotifier (mock)"], ["+", "Output: TES LULUS"]],
        frames: steps[5]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Interface Segregation dan Dependency Injection saling melengkapi."],
        bullets: [
          "ISP memecah interface menurut kemampuan: kirim teks vs kirim lampiran.",
          "DI membuat konsumen menerima layanan lewat constructor, bukan membuatnya sendiri.",
          "Tipe parameter constructor (interface kecil) menjadi syarat yang diperiksa compiler.",
          "Layanan dipilih saat dirakit, misalnya sesuai preferensi mahasiswa.",
          "Layanan palsu (mock) memudahkan pengujian tanpa efek samping."
        ],
        quiz: [
          { q: "Mengapa new TranskripService(sms) ditolak compiler?", options: ["SmsNotifier tidak punya constructor", "SmsNotifier tidak meng-implements LampiranNotifier", "TranskripService abstract", "String nomor HP tidak valid"], answer: 1, why: "Constructor TranskripService hanya menerima LampiranNotifier." },
          { q: "Pada desain lama, mengapa pesan Sari tidak sampai?", options: ["SMS lambat", "NilaiService terkunci ke EmailNotifier lewat new di dalam class", "Nomor HP salah", "Interface terlalu kecil"], answer: 1, why: "Hard-coded dependency membuat NilaiService selalu memakai email." },
          { q: "Prinsip mana yang menghapus method palsu kirimLampiran() di SmsNotifier?", options: ["Dependency Injection", "Interface Segregation", "Overloading", "Generic"], answer: 1, why: "Memecah interface membuat SMS tidak perlu menulis kemampuan yang tidak ia miliki." }
        ],
        changed: [],
        frames: steps[6]
      }
    ],
    next: "Modul SOLID II selesai. Coba rancang sendiri: tambahkan `TelegramNotifier` dan tentukan interface mana yang ia implements."
  });
})();
