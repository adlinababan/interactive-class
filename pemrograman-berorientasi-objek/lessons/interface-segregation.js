/* Pelajaran: Interface Segregation Principle (Modul 12 · Sesi 12 · LO 3, LO 4)
 * Mengikuti slide "Solid principle II – Interface segregation": interface besar Payment, BankPayment dan LoanPayment yang
 * terpaksa mengisi method tak relevan dengan UnsupportedOperationException, lalu dipecah menjadi InitiablePayment,
 * StatusPayment, ListPayment, SettleablePayment, RepayablePayment. Nama method (termasuk ejaan "intiateLoanSettlement")
 * mengikuti slide. Isi method dibuat konkret (SPP, cicilan) agar bisa dijalankan; QrisPayment adalah contoh tambahan.
 * Semua kode dikompilasi dan dijalankan dengan javac/java 21; output dan pesan error dicocokkan.
 */
(function () {
  const P = {
    Payment: { u: -1.0, v: -4.2 },
    Bank: { u: -4.2, v: 1.0 }, Loan: { u: 2.4, v: 1.0 }, Qris: { u: 6.6, v: 1.0 },
    Ini: { u: -6.6, v: -4.4 }, Sta: { u: -3.2, v: -4.4 }, Lis: { u: 0.2, v: -4.4 }, Set: { u: 3.6, v: -4.4 }, Rep: { u: 7.0, v: -4.4 }
  };
  const A = (id, label) => ({ id, label, kind: "abstract" });
  const AM = {
    ini: A("ini", "initiatePayments();"), sta: A("sta", "status();"), lis: A("lis", "getPayments();"),
    set: A("set", "intiateLoanSettlement();"), rep: A("rep", "initiateRePayment();")
  };
  const fat = () => ({ id: "Payment", ...P.Payment, theme: "blue", kind: "interface", members: [AM.ini, AM.sta, AM.lis, AM.set, AM.rep] });
  const small = (id, name, k, theme) => ({ id, title: name, ...P[id], theme, kind: "interface", members: [AM[k]] });
  const SMALL = () => [small("Ini", "InitiablePayment", "ini", "blue"), small("Sta", "StatusPayment", "sta", "teal"), small("Lis", "ListPayment", "lis", "teal"),
    small("Set", "SettleablePayment", "set", "violet"), small("Rep", "RepayablePayment", "rep", "violet")];
  const M = (id, label, bad) => ({ id, label: bad ? label + " ✕ throw" : label, kind: "method" });
  const bankFat = () => ({ id: "Bank", title: "BankPayment", ...P.Bank, theme: "sand", impl: ["Payment"], members: [M("ini", "initiatePayments()"), M("sta", "status()"), M("lis", "getPayments()"), M("set", "intiateLoanSettlement()", true), M("rep", "initiateRePayment()", true)] });
  const loanFat = () => ({ id: "Loan", title: "LoanPayment", ...P.Loan, theme: "rose", impl: ["Payment"], members: [M("ini", "initiatePayments()", true), M("sta", "status()"), M("lis", "getPayments()"), M("set", "intiateLoanSettlement()"), M("rep", "initiateRePayment()")] });
  const bankOk = () => ({ id: "Bank", title: "BankPayment", ...P.Bank, theme: "sand", impl: ["Ini", "Sta", "Lis"], implLabel: false, members: [M("ini", "initiatePayments()"), M("sta", "status()"), M("lis", "getPayments()")] });
  const loanOk = () => ({ id: "Loan", title: "LoanPayment", ...P.Loan, theme: "rose", impl: ["Sta", "Lis", "Set", "Rep"], implLabel: false, members: [M("sta", "status()"), M("lis", "getPayments()"), M("set", "intiateLoanSettlement()"), M("rep", "initiateRePayment()")] });
  const qris = () => ({ id: "Qris", title: "QrisPayment", ...P.Qris, theme: "violet", impl: ["Ini", "Sta"], implLabel: false, members: [M("ini", "initiatePayments()"), M("sta", "status()")] });

  // ---------- kode ----------
  const IMP = [["imp", "import java.util.List;"], ["", ""]];
  const PAYMENT = [
    ["i_pay", "interface Payment {"],
    ["i_ini", "    void initiatePayments();"],
    ["i_sta", "    Object status();"],
    ["i_lis", "    List<Object> getPayments();"],
    ["i_set", "    void intiateLoanSettlement();"],
    ["i_rep", "    void initiateRePayment();"],
    ["", "}"],
    ["", ""]
  ];
  const BANK_BODY = [
    ["b_ini", "    @Override public void initiatePayments() { System.out.println(\"Transfer SPP Rp 7.500.000 dimulai\"); }"],
    ["b_sta", "    @Override public Object status() { return \"BERHASIL\"; }"],
    ["b_lis", "    @Override public List<Object> getPayments() { return List.of(\"SPP ganjil\"); }"]
  ];
  const LOAN_BODY = [
    ["l_sta", "    @Override public Object status() { return \"CICILAN 3/12\"; }"],
    ["l_lis", "    @Override public List<Object> getPayments() { return List.of(\"Cicilan laptop\"); }"],
    ["l_set", "    @Override public void intiateLoanSettlement() { System.out.println(\"Pelunasan diproses\"); }"],
    ["l_rep", "    @Override public void initiateRePayment() { System.out.println(\"Cicilan ke-4 dibayar\"); }"]
  ];
  const FAT_CLASSES = [
    ["b_cls", "class BankPayment implements Payment {"],
    ...BANK_BODY,
    ["b_c1", "    // tidak relevan untuk bank, tetapi WAJIB ditulis"],
    ["b_set", "    @Override public void intiateLoanSettlement() {"],
    ["b_set", "        throw new UnsupportedOperationException(\"This is not a bank payment\");"],
    ["b_set", "    }"],
    ["b_rep", "    @Override public void initiateRePayment() {"],
    ["b_rep", "        throw new UnsupportedOperationException(\"This is not a bank payment\");"],
    ["b_rep", "    }"],
    ["", "}"],
    ["", ""],
    ["l_cls", "class LoanPayment implements Payment {"],
    ["l_c1", "    // tidak relevan untuk pinjaman, tetapi WAJIB ditulis"],
    ["l_ini", "    @Override public void initiatePayments() {"],
    ["l_thr", "        throw new UnsupportedOperationException(\"This is not a loan payment\");"],
    ["l_ini", "    }"],
    ...LOAN_BODY,
    ["", "}"],
    ["", ""]
  ];
  const SMALL_I = [
    ["s_ini", "interface InitiablePayment  { void initiatePayments(); }"],
    ["s_sta", "interface StatusPayment     { Object status(); }"],
    ["s_lis", "interface ListPayment       { List<Object> getPayments(); }"],
    ["s_set", "interface SettleablePayment { void intiateLoanSettlement(); }"],
    ["s_rep", "interface RepayablePayment  { void initiateRePayment(); }"],
    ["", ""]
  ];
  const OK_CLASSES = [
    ["b_cls", "class BankPayment implements InitiablePayment, StatusPayment, ListPayment {"],
    ...BANK_BODY,
    ["", "}"],
    ["", ""],
    ["l_cls", "class LoanPayment implements StatusPayment, ListPayment, SettleablePayment, RepayablePayment {"],
    ...LOAN_BODY,
    ["", "}"],
    ["", ""]
  ];
  const MAIN = (...rows) => [["m_cls", "public class Main {"], ["", "    public static void main(String[] args) {"], ...rows, ["", "    }"], ["", "}"]];
  const CODE = {
    fat: [...IMP, ...PAYMENT, ...FAT_CLASSES, ...MAIN(
      ["m_list", "        List<Payment> semua = List.of(new BankPayment(), new LoanPayment());"],
      ["m_for", "        for (Payment p : semua) {"],
      ["m_call", "            p.initiatePayments();"],
      ["", "        }"])],
    split: [...IMP, ...SMALL_I.map(([id, t]) => [id ? "+" + id : "", t])],
    ok: [...IMP, ...SMALL_I, ...OK_CLASSES, ...MAIN(
      ["+m_list", "        List<InitiablePayment> mulai = List.of(new BankPayment());"],
      ["+m_for", "        for (InitiablePayment p : mulai) p.initiatePayments();"],
      ["", ""],
      ["+m_cek", "        List<StatusPayment> cek = List.of(new BankPayment(), new LoanPayment());"],
      ["+m_for2", "        for (StatusPayment s : cek) System.out.println(s.status());"])],
    err: [...IMP, ...SMALL_I, ...OK_CLASSES, ...MAIN(
      ["+m_bad", "        InitiablePayment p = new LoanPayment();"],
      ["", "        p.initiatePayments();"])],
    qris: [...IMP, ...SMALL_I, ...OK_CLASSES,
      ["+q_cls", "class QrisPayment implements InitiablePayment, StatusPayment {"],
      ["+q_ini", "    @Override public void initiatePayments() { System.out.println(\"Scan QRIS kantin Rp 18.000\"); }"],
      ["+q_sta", "    @Override public Object status() { return \"LUNAS\"; }"],
      ["+", "}"],
      ["", ""],
      ...MAIN(
        ["m_list", "        List<InitiablePayment> mulai = List.of(new BankPayment(), new QrisPayment());"],
        ["m_for", "        for (InitiablePayment p : mulai) p.initiatePayments();"])]
  };
  const lineOf = (ver, id) => CODE[ver].findIndex((l) => l[0].replace(/^\+/, "") === id) + 1;

  // ---------- metrik ----------
  const metricsOf = (f) => {
    const cls = (f.classes || []).filter((c) => c.kind !== "interface");
    const out = f.out || [];
    return {
      dummy: cls.reduce((n, c) => n + c.members.filter((m) => /throw/.test(m.label)).length, 0),
      written: cls.reduce((n, c) => n + c.members.length, 0),
      crash: out.filter((l) => /^!Exception in thread/.test(l)).length,
      cerr: out.filter((l) => /^!\S+\.java:\d+: error/.test(l)).length
    };
  };
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], out: [], code: "fat" }, metricsOf);
  const steps = [];

  // 1 — MASALAH: interface gemuk
  S.s.classes = [fat()];
  S.snap({ line: "i_pay", note: "Satu interface besar untuk SEMUA jenis pembayaran: 5 method", marks: { "c:Payment": "new" }, dur: 2300 });
  S.snap({ line: ["i_set", "i_rep"], note: "Dua method ini hanya masuk akal untuk pinjaman (cicilan)", marks: { "c:Payment.m:set": "hl", "c:Payment.m:rep": "hl" }, dur: 2300 });
  steps.push(S.take());

  // 2 — BankPayment terpaksa
  S.s.classes.push(bankFat());
  S.snap({ line: ["b_cls", "b_ini", "b_sta", "b_lis"], note: "Transfer bank hanya butuh 3 method…", marks: { "c:Bank": "new" }, dur: 2100 });
  S.snap({ line: ["b_c1", "b_set", "b_rep"], note: "…tetapi implements Payment memaksa menulis 5. Dua sisanya diisi throw", tone: "alert", marks: { "c:Bank.m:set": "err", "c:Bank.m:rep": "err" }, dur: 2600 });
  steps.push(S.take());

  // 3 — LoanPayment terpaksa
  S.s.classes.push(loanFat());
  S.snap({ line: ["l_cls", "l_c1", "l_ini", "l_thr"], note: "Pinjaman tidak \"memulai pembayaran\", tetapi tetap wajib menulis initiatePayments()", tone: "alert", marks: { "c:Loan": "new", "c:Loan.m:ini": "err" }, dur: 2700 });
  steps.push(S.take());

  // 4 — KASUS: crash saat runtime
  S.s.objects = [{ id: "ob", title: "BankPayment", u: -4.2, v: 6.0, theme: "sand", attrs: [] }, { id: "ol", title: "LoanPayment", u: 2.4, v: 6.0, theme: "rose", attrs: [] }];
  S.s.vars = [{ id: "semua", label: "List<Payment> semua", u: -1.0, v: 8.4, to: "ob" }];
  S.snap({ line: "m_list", note: "Keduanya bertipe Payment, jadi compiler mengizinkan masuk satu list", marks: { "o:ob": "new", "o:ol": "new" }, dur: 2100 });
  S.s.out = ["Transfer SPP Rp 7.500.000 dimulai"];
  S.snap({ line: ["m_for", "m_call"], note: "p.initiatePayments() pada BankPayment: berhasil", tone: "done", flow: { path: ["v:semua", "o:ob", "c:Bank.m:ini"] }, marks: { "c:Bank.m:ini": "ok" }, dur: 2000 });
  S.s.out.push("!Exception in thread \"main\" java.lang.UnsupportedOperationException: This is not a loan payment", "!\tat LoanPayment.initiatePayments(Main.java:" + lineOf("fat", "l_thr") + ")", "!\tat Main.main(Main.java:" + lineOf("fat", "m_call") + ")");
  S.snap({ line: ["m_call", "l_thr"], note: "Pada LoanPayment: CRASH saat program berjalan. Compiler tidak bisa mencegahnya", tone: "alert", flow: { path: ["v:semua", "o:ol", "c:Loan.m:ini"], kind: "err" }, marks: { "c:Loan.m:ini": "err", "o:ol": "err" }, dur: 2800 });
  steps.push(S.take());

  // 5 — TEKNIK: pecah interface
  S.s.code = "split";
  S.s.objects = [];
  S.s.vars = [];
  S.s.out = [];
  S.s.classes = SMALL();
  S.snap({ line: ["s_ini", "s_sta", "s_lis", "s_set", "s_rep"], note: "Pecah menjadi 5 interface kecil, masing-masing satu kemampuan", marks: { "c:Ini": "new", "c:Sta": "new", "c:Lis": "new", "c:Set": "new", "c:Rep": "new" }, dur: 2700 });
  steps.push(S.take());

  // 6 — SOLUSI: implements yang relevan saja
  S.s.code = "ok";
  S.s.classes = SMALL().concat([bankOk(), loanOk()]);
  S.snap({ line: "b_cls", note: "BankPayment memilih 3 interface yang memang ia butuhkan", marks: { "c:Bank": "new" }, dur: 2200 });
  S.snap({ line: "l_cls", note: "LoanPayment memilih 4. Tidak ada lagi method palsu berisi throw", tone: "done", marks: { "c:Loan": "new" }, dur: 2300 });
  S.s.objects = [{ id: "ob", title: "BankPayment", u: -4.2, v: 6.0, theme: "sand", attrs: [] }, { id: "ol", title: "LoanPayment", u: 2.4, v: 6.0, theme: "rose", attrs: [] }];
  S.s.out = ["Transfer SPP Rp 7.500.000 dimulai", "BERHASIL", "CICILAN 3/12"];
  S.snap({ line: ["m_list", "m_for", "m_cek", "m_for2"], note: "Setiap list hanya berisi objek yang benar-benar punya kemampuannya", tone: "done", flow: { path: ["o:ol", "c:Loan.m:sta"] }, marks: { "c:Bank.m:ini": "ok", "c:Loan.m:sta": "ok" }, dur: 2700 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 7 — KASUS: kesalahan pindah ke compiler
  S.s.code = "err";
  S.s.objects = [{ id: "ol", title: "LoanPayment", u: 2.4, v: 6.0, theme: "rose", attrs: [] }];
  S.s.out = ["!Main.java:" + lineOf("err", "m_bad") + ": error: incompatible types: LoanPayment cannot be converted to InitiablePayment"];
  S.snap({ line: "m_bad", note: "Menyuruh pinjaman \"memulai pembayaran\" sekarang ditolak sebelum program berjalan", tone: "alert", flow: { path: ["o:ol", "c:Ini"], kind: "err" }, marks: { "c:Ini": "miss", "o:ol": "err" }, dur: 2800 });
  steps.push(S.take());

  // 8 — KASUS: jenis pembayaran baru
  S.s.code = "qris";
  S.s.classes = SMALL().concat([bankOk(), loanOk(), qris()]);
  S.s.objects = [];
  S.s.out = [];
  S.snap({ line: ["q_cls", "q_ini", "q_sta"], note: "Pembayaran baru QRIS: cukup 2 interface, cukup 2 method", tone: "done", marks: { "c:Qris": "new" }, dur: 2400 });
  S.s.out = ["Transfer SPP Rp 7.500.000 dimulai", "Scan QRIS kantin Rp 18.000"];
  S.snap({ line: ["m_list", "m_for"], note: "BankPayment dan LoanPayment tidak disentuh sama sekali", tone: "done", flow: { path: ["c:Qris", "c:Ini"] }, marks: { "c:Bank": "ok", "c:Loan": "ok" }, dur: 2400 });
  steps.push(S.take());

  // 9 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: ["b_cls", "l_cls"], note: "Interface kecil & spesifik: class hanya bergantung pada yang ia pakai", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "interface-segregation",
    renderer: "oop",
    lang: "java",
    title: "Interface Segregation Principle",
    subtitle: "Satu interface pembayaran yang terlalu gemuk memaksa setiap class menulis method yang tidak ia butuhkan. Pecah menjadi interface kecil, dan kesalahan pindah dari saat crash ke saat kompilasi.",
    minutes: 15,
    level: "Menengah",
    lo: "LO 3, LO 4",
    learn: [
      { text: "Mengenali interface yang terlalu gemuk (fat interface)", at: 0 },
      { text: "Method palsu: UnsupportedOperationException", at: 1 },
      { text: "Bahaya: crash saat runtime yang tidak dicegah compiler", at: 3 },
      { text: "Memecah menjadi interface kecil dan spesifik", at: 4 },
      { text: "Menambah jenis baru tanpa mengubah class lama", at: 7 }
    ],
    metrics: [
      { key: "dummy", label: "Method palsu (throw)", icon: "✕" },
      { key: "written", label: "Method ditulis", icon: "ƒ" },
      { key: "crash", label: "Crash runtime", icon: "!" },
      { key: "cerr", label: "Error kompilasi", icon: "⚠" }
    ],
    legend: [
      { color: "#3b82f6", label: "Interface" },
      { color: "#f5c542", label: "BankPayment" },
      { color: "#fb7185", label: "LoanPayment" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Interface gemuk", title: "Satu interface untuk semuanya",
        text: [
          "Aplikasi pembayaran kampus punya dua jenis pembayaran: **transfer bank** (bayar SPP) dan **pinjaman** (cicilan laptop). Semua kemampuan dikumpulkan di satu interface `Payment` berisi 5 method.",
          "Dua di antaranya, `intiateLoanSettlement()` (pelunasan) dan `initiateRePayment()` (bayar cicilan), hanya masuk akal untuk pinjaman. (Ejaan nama method mengikuti slide.)"
        ],
        callout: { type: "ANALOGI", text: "Seperti formulir beasiswa yang mewajibkan semua mahasiswa mengisi kolom \"nama perusahaan tempat bekerja\", padahal sebagian besar belum bekerja. Mereka terpaksa menulis \"-\" atau mengarang isinya." },
        changed: [["+", "interface Payment: 5 method"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "BankPayment", title: "BankPayment yang terpaksa",
        text: [
          "Aturan interface: class yang `implements Payment` **wajib** menulis kelima method-nya. BankPayment hanya butuh tiga.",
          "Dua sisanya diisi **method palsu** yang langsung melempar `UnsupportedOperationException(\"This is not a bank payment\")`. Kode tetap lolos kompilasi, tetapi isinya bohong: class ini mengaku bisa, padahal tidak."
        ],
        changed: [["+", "BankPayment: 5 method, 2 palsu"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "LoanPayment", title: "LoanPayment juga terpaksa",
        text: [
          "LoanPayment mengalami hal yang sama dari arah sebaliknya: pinjaman tidak \"memulai pembayaran\" seperti transfer, tetapi tetap harus menulis `initiatePayments()` yang isinya `throw`.",
          "Total ada **3 method palsu** di dua class. Setiap kali `Payment` ditambah method baru, kedua class dipaksa berubah lagi."
        ],
        changed: [["+", "LoanPayment: 5 method, 1 palsu"], ["~", "Method palsu 2 → 3"]],
        frames: steps[2]
      },
      {
        kind: "KASUS", short: "Crash", title: "Kasus: crash saat program berjalan",
        text: [
          "Karena keduanya bertipe `Payment`, compiler mengizinkan keduanya masuk ke `List<Payment>` dan dipanggil `initiatePayments()`. Untuk BankPayment hasilnya benar.",
          "Untuk LoanPayment, program **crash** dengan `UnsupportedOperationException`. Kesalahan desain ini baru ketahuan saat program sudah dipakai pengguna."
        ],
        changed: [["+", "Output: Transfer SPP dimulai"], ["+", "Crash: UnsupportedOperationException"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Pecah", title: "Pecah menjadi interface kecil",
        text: [
          "**Interface Segregation Principle**: *tidak boleh ada kode yang dipaksa bergantung pada method yang tidak ia pakai*. Interface besar dipecah menjadi beberapa interface kecil yang **spesifik**.",
          "Slide memecah `Payment` menjadi lima: `InitiablePayment`, `StatusPayment`, `ListPayment`, `SettleablePayment`, dan `RepayablePayment`. Masing-masing mewakili **satu kemampuan**."
        ],
        callout: { type: "IDE KUNCI", text: "Interface yang baik dinamai menurut kemampuan (\"bisa dicek statusnya\", \"bisa dicicil\"), bukan menurut semua hal yang mungkin dilakukan sebuah objek." },
        changed: [["-", "interface Payment"], ["+", "5 interface kecil"]],
        frames: steps[4]
      },
      {
        kind: "SOLUSI", short: "Pilih sendiri", title: "Setiap class memilih kemampuannya",
        text: [
          "Java mengizinkan satu class meng-*implements* banyak interface. BankPayment memilih `InitiablePayment, StatusPayment, ListPayment` (3 method). LoanPayment memilih `StatusPayment, ListPayment, SettleablePayment, RepayablePayment` (4 method).",
          "Tidak ada lagi method palsu. Kode yang hanya butuh status cukup memakai `List<StatusPayment>`, dan kedua jenis pembayaran bisa masuk ke sana dengan aman."
        ],
        changed: [["~", "Method palsu 3 → 0"], ["~", "Method ditulis 10 → 7"], ["~", "Crash runtime 1 → 0"]],
        frames: steps[5]
      },
      {
        kind: "KASUS", short: "Compiler", title: "Kasus: kesalahan ketahuan lebih awal",
        text: [
          "Bagaimana jika seseorang tetap mencoba `InitiablePayment p = new LoanPayment();`?",
          "Compiler menolak: *incompatible types: LoanPayment cannot be converted to InitiablePayment*. Kesalahan yang dulu menjadi crash di tangan pengguna, sekarang tertangkap **sebelum program dijalankan**."
        ],
        changed: [["+", "Error kompilasi: incompatible types"]],
        frames: steps[6]
      },
      {
        kind: "KASUS", short: "QRIS", title: "Kasus: pembayaran baru",
        text: [
          "Kampus menambah pembayaran **QRIS** di kantin. `QrisPayment` cukup meng-*implements* `InitiablePayment, StatusPayment` dan menulis **2 method**.",
          "BankPayment dan LoanPayment **tidak disentuh sama sekali**. Sistem menjadi lebih *decoupled* (tidak saling terikat) dan mudah diubah, persis tujuan prinsip ini menurut slide. (Contoh QRIS adalah tambahan, bukan dari slide.)"
        ],
        changed: [["+", "QrisPayment: 2 method"], ["+", "Output: Scan QRIS kantin Rp 18.000"]],
        frames: steps[7]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Interface kecil yang spesifik membuat setiap class hanya bergantung pada method yang benar-benar ia pakai."],
        bullets: [
          "ISP: tidak ada kode yang dipaksa bergantung pada method yang tidak dipakai.",
          "Gejala interface gemuk: method palsu berisi throw UnsupportedOperationException.",
          "Pecah per kemampuan: InitiablePayment, StatusPayment, ListPayment, SettleablePayment, RepayablePayment.",
          "Satu class boleh implements banyak interface.",
          "Hasilnya: tanpa method palsu, kesalahan tertangkap compiler, jenis baru mudah ditambah."
        ],
        quiz: [
          { q: "Tanda paling jelas sebuah interface melanggar ISP adalah…", options: ["Interface punya lebih dari satu method", "Class terpaksa mengisi method dengan throw UnsupportedOperationException", "Interface tidak punya konstanta", "Class implements dua interface"], answer: 1, why: "Method palsu berarti class dipaksa bergantung pada kemampuan yang tidak ia miliki." },
          { q: "Setelah dipecah, LoanPayment meng-implements…", options: ["Payment", "InitiablePayment saja", "StatusPayment, ListPayment, SettleablePayment, RepayablePayment", "Kelima interface"], answer: 2, why: "Pinjaman tidak perlu initiatePayments()." },
          { q: "Kampus menambah pembayaran QRIS. Class lama yang harus diubah ada berapa?", options: ["0", "1", "2", "Semua"], answer: 0, why: "QrisPayment cukup memilih interface yang relevan; class lain tidak terpengaruh." }
        ],
        changed: [],
        frames: steps[8]
      }
    ],
    next: "Pelajaran berikutnya: **Dependency Injection**, yaitu memberikan objek yang dibutuhkan dari luar, bukan membuatnya sendiri di dalam class."
  });
})();
