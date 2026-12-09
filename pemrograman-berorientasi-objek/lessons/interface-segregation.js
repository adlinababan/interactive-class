/* Pelajaran: Interface Segregation Principle (Modul 12 · Sesi 12 · LO 3, LO 4)
 * Seluruh kode diambil apa adanya dari slide "Solid principle II – Interface segregation" (slide 3–9):
 * interface Payment, BankPayment dan LoanPayment yang terpaksa melempar UnsupportedOperationException,
 * lalu InitiablePayment, StatusPayment, ListPayment, SettleablePayment, RepayablePayment.
 * Isi method "// ..." dan ejaan "intiateLoanSettlement" dibiarkan sesuai slide. Karena isi method disingkat,
 * kode ini cuplikan (tidak dijalankan); strukturnya diperiksa dengan javac memakai isi method pengganti.
 */
(function () {
  const P = {
    Payment: { u: -1.0, v: -4.2 },
    Bank: { u: -4.2, v: 1.4 }, Loan: { u: 2.6, v: 1.4 },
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

  // ---------- kode (persis slide) ----------
  const ov = (id, sig, body) => [["", "    @Override"], [id, "    public " + sig + " {"], [id, "        " + body], [id, "    }"]];
  const DOTS = "// ...";
  const THROW = (what) => "throw new UnsupportedOperationException(\"This is not a " + what + " payment\");";
  const PAYMENT = [
    ["i_c", "// A large interface that has methods for different types of payments"],
    ["i_pay", "public interface Payment {"],
    ["i_ini", "    void initiatePayments();"],
    ["i_sta", "    Object status();"],
    ["i_lis", "    List<Object> getPayments();"],
    ["i_set", "    void intiateLoanSettlement();"],
    ["i_rep", "    void initiateRePayment();"],
    ["", "}"],
    ["", ""]
  ];
  const BANK_FAT = [
    ["b_c", "// A class that implements the Payment interface for bank payments"],
    ["b_cls", "public class BankPayment implements Payment {"],
    ...ov("b_ini", "void initiatePayments()", DOTS), ["", ""],
    ...ov("b_sta", "Object status()", DOTS), ["", ""],
    ...ov("b_lis", "List<Object> getPayments()", DOTS), ["", ""],
    ["b_c2", "    // These methods are not relevant for bank payments, but the class has to implement them"],
    ...ov("b_set", "void intiateLoanSettlement()", THROW("bank")), ["", ""],
    ...ov("b_rep", "void initiateRePayment()", THROW("bank")),
    ["", "}"],
    ["", ""]
  ];
  const LOAN_FAT = [
    ["l_c", "// A class that implements the Payment interface for loan payments"],
    ["l_cls", "public class LoanPayment implements Payment {"],
    ["l_c2", "    // This method is not relevant for loan payments, but the class has to implement it"],
    ...ov("l_ini", "void initiatePayments()", THROW("loan")), ["", ""],
    ...ov("l_sta", "Object status()", DOTS), ["", ""],
    ...ov("l_lis", "List<Object> getPayments()", DOTS), ["", ""],
    ...ov("l_set", "void intiateLoanSettlement()", DOTS), ["", ""],
    ...ov("l_rep", "void initiateRePayment()", DOTS),
    ["", "}"]
  ];
  const SPLIT = [
    ["s_lis", "// An interface for payments that have a list of payments"],
    ["s_lis", "public interface ListPayment {"], ["s_lis", "    List<Object> getPayments();"], ["s_lis", "}"], ["", ""],
    ["s_set", "// An interface for payments that can be settled"],
    ["s_set", "public interface SettleablePayment {"], ["s_set", "    void intiateLoanSettlement();"], ["s_set", "}"], ["", ""],
    ["s_rep", "// An interface for payments that can be repaid"],
    ["s_rep", "public interface RepayablePayment {"], ["s_rep", "    void initiateRePayment();"], ["s_rep", "}"], ["", ""],
    ["s_ini", "// An interface for payments that can be initiated"],
    ["s_ini", "public interface InitiablePayment {"], ["s_ini", "    void initiatePayments();"], ["s_ini", "}"], ["", ""],
    ["s_sta", "// An interface for payments that have a status"],
    ["s_sta", "public interface StatusPayment {"], ["s_sta", "    Object status();"], ["s_sta", "}"], ["", ""]
  ];
  const BANK_OK = [
    ["b_c0", "// Now the classes only implement the interfaces that are relevant to them"],
    ["", ""],
    ["b_c", "// A class that implements the interfaces for bank payments"],
    ["b_cls", "public class BankPayment implements InitiablePayment, StatusPayment, ListPayment {"],
    ...ov("b_ini", "void initiatePayments()", DOTS), ["", ""],
    ...ov("b_sta", "Object status()", DOTS), ["", ""],
    ...ov("b_lis", "List<Object> getPayments()", DOTS),
    ["", "}"],
    ["", ""]
  ];
  const LOAN_OK = [
    ["l_c", "// A class that implements the interfaces for loan payments"],
    ["l_cls", "public class LoanPayment implements StatusPayment, ListPayment, SettleablePayment, RepayablePayment {"],
    ...ov("l_sta", "Object status()", DOTS), ["", ""],
    ...ov("l_lis", "List<Object> getPayments()", DOTS), ["", ""],
    ...ov("l_set", "void intiateLoanSettlement()", DOTS), ["", ""],
    ...ov("l_rep", "void initiateRePayment()", DOTS),
    ["", "}"]
  ];
  const mark = (rows) => rows.map(([id, t]) => [(/^public (class|interface)/.test(t) ? "+" : "") + id, t]);   // badge "baru" hanya di baris deklarasi
  const CODE = {
    fat: PAYMENT,
    bank: [...PAYMENT, ...mark(BANK_FAT)],
    loan: [...PAYMENT, ...BANK_FAT, ...mark(LOAN_FAT)],
    split: mark(SPLIT),
    bankOk: [...SPLIT, ...mark(BANK_OK)],
    loanOk: [...SPLIT, ...BANK_OK, ...mark(LOAN_OK)]
  };

  // ---------- metrik ----------
  const metricsOf = (f) => {
    const cls = (f.classes || []).filter((c) => c.kind !== "interface");
    return {
      iface: (f.classes || []).filter((c) => c.kind === "interface").length,
      written: cls.reduce((n, c) => n + c.members.length, 0),
      dummy: cls.reduce((n, c) => n + c.members.filter((m) => /throw/.test(m.label)).length, 0)
    };
  };
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], out: [], code: "fat" }, metricsOf);
  const steps = [];

  // 1 — MASALAH: interface besar (slide 4)
  S.s.classes = [fat()];
  S.snap({ line: ["i_c", "i_pay"], note: "Satu interface besar untuk semua jenis pembayaran: 5 method", marks: { "c:Payment": "new" }, dur: 2300 });
  S.snap({ line: ["i_set", "i_rep"], note: "Dua method ini hanya relevan untuk pembayaran pinjaman (loan)", marks: { "c:Payment.m:set": "hl", "c:Payment.m:rep": "hl" }, dur: 2300 });
  steps.push(S.take());

  // 2 — BankPayment (slide 5)
  S.s.code = "bank";
  S.s.classes.push(bankFat());
  S.snap({ line: ["b_cls", "b_ini", "b_sta", "b_lis"], note: "Pembayaran bank hanya butuh 3 method…", marks: { "c:Bank": "new" }, dur: 2100 });
  S.snap({ line: ["b_c2", "b_set", "b_rep"], note: "…tetapi tetap wajib menulis 5. Dua sisanya hanya melempar exception", tone: "alert", marks: { "c:Bank.m:set": "err", "c:Bank.m:rep": "err" }, dur: 2600 });
  steps.push(S.take());

  // 3 — LoanPayment (slide 6)
  S.s.code = "loan";
  S.s.classes.push(loanFat());
  S.snap({ line: ["l_cls", "l_c2", "l_ini"], note: "LoanPayment juga terpaksa: initiatePayments() tidak relevan untuk pinjaman", tone: "alert", marks: { "c:Loan": "new", "c:Loan.m:ini": "err" }, dur: 2700 });
  steps.push(S.take());

  // 4 — TEKNIK: pecah (slide 7)
  S.s.code = "split";
  S.s.classes = SMALL();
  S.snap({ line: ["s_lis", "s_set", "s_rep", "s_ini", "s_sta"], note: "Interface Payment dipecah menjadi 5 interface kecil yang spesifik", marks: { "c:Ini": "new", "c:Sta": "new", "c:Lis": "new", "c:Set": "new", "c:Rep": "new" }, dur: 2700 });
  steps.push(S.take());

  // 5 — SOLUSI: BankPayment (slide 8)
  S.s.code = "bankOk";
  S.s.classes = SMALL().concat([bankOk()]);
  S.snap({ line: ["b_c0", "b_cls"], note: "BankPayment hanya implements 3 interface yang relevan", tone: "done", marks: { "c:Bank": "new", "c:Ini": "hl", "c:Sta": "hl", "c:Lis": "hl" }, dur: 2500 });
  steps.push(S.take());

  // 6 — SOLUSI: LoanPayment (slide 9)
  S.s.code = "loanOk";
  S.s.classes = SMALL().concat([bankOk(), loanOk()]);
  S.snap({ line: ["l_cls"], note: "LoanPayment hanya implements 4 interface yang relevan. Tidak ada lagi throw", tone: "done", marks: { "c:Loan": "new", "c:Sta": "hl", "c:Lis": "hl", "c:Set": "hl", "c:Rep": "hl" }, dur: 2600 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 7 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: ["b_cls", "l_cls"], note: "Interface kecil & spesifik: class hanya bergantung pada method yang ia pakai", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "interface-segregation",
    renderer: "oop",
    lang: "java",
    title: "Interface Segregation Principle",
    subtitle: "Satu interface Payment yang terlalu besar memaksa BankPayment dan LoanPayment menulis method yang tidak mereka butuhkan. Pecah menjadi interface kecil, dan setiap class hanya memilih yang relevan.",
    minutes: 15,
    level: "Menengah",
    lo: "LO 3, LO 4",
    learn: [
      { text: "Pengertian Interface Segregation Principle", at: 0 },
      { text: "Gejala interface terlalu besar: method yang terpaksa ditulis", at: 1 },
      { text: "Memecah interface menjadi interface kecil yang spesifik", at: 3 },
      { text: "Satu class implements beberapa interface sekaligus", at: 4 }
    ],
    metrics: [
      { key: "iface", label: "Interface", icon: "◇" },
      { key: "written", label: "Method ditulis di class", icon: "ƒ" },
      { key: "dummy", label: "Method tak relevan (throw)", icon: "✕" }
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
        kind: "MASALAH", short: "Interface besar", title: "Satu interface untuk semua pembayaran",
        text: [
          "**Interface Segregation Principle** (ISP) menyatakan: *tidak boleh ada kode yang dipaksa bergantung pada method yang tidak ia gunakan*. Interface yang besar sebaiknya dipecah menjadi interface yang lebih kecil dan spesifik, sehingga class pemakainya hanya perlu tahu method yang relevan baginya.",
          "Contoh di slide: interface `Payment` berisi 5 method untuk berbagai jenis pembayaran. Dua di antaranya, `intiateLoanSettlement()` (pelunasan pinjaman) dan `initiateRePayment()` (pembayaran cicilan), hanya masuk akal untuk pembayaran pinjaman."
        ],
        callout: { type: "ANALOGI", text: "Seperti formulir beasiswa yang mewajibkan semua mahasiswa mengisi kolom \"nama perusahaan tempat bekerja\", padahal sebagian besar belum bekerja. Mereka terpaksa menulis \"-\" atau mengarang isinya." },
        changed: [["+", "interface Payment: 5 method"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "BankPayment", title: "BankPayment yang terpaksa",
        text: [
          "Aturan interface di Java: class yang `implements Payment` **wajib** menulis kelima method-nya. Pembayaran bank hanya butuh tiga: `initiatePayments()`, `status()`, dan `getPayments()`.",
          "Dua sisanya tetap harus ditulis, dan isinya hanya `throw new UnsupportedOperationException(\"This is not a bank payment\")`. Komentar di slide menyebutnya: *these methods are not relevant for bank payments, but the class has to implement them*."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "UnsupportedOperationException adalah cara Java mengatakan \"saya tidak bisa melakukan ini\". Method seperti ini mengaku ada, tetapi akan gagal kalau dipanggil saat program berjalan." },
        changed: [["+", "BankPayment: 5 method, 2 hanya throw"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "LoanPayment", title: "LoanPayment juga terpaksa",
        text: [
          "Hal yang sama terjadi dari arah sebaliknya. Pembayaran pinjaman tidak memakai `initiatePayments()`, tetapi `LoanPayment` tetap wajib menulisnya, dengan isi `throw new UnsupportedOperationException(\"This is not a loan payment\")`.",
          "Total ada **3 method yang tidak relevan** di dua class. Setiap kali `Payment` ditambah method baru, kedua class ikut dipaksa berubah meskipun mungkin tidak membutuhkannya."
        ],
        changed: [["+", "LoanPayment: 5 method, 1 hanya throw"], ["~", "Method tak relevan 2 → 3"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Pecah", title: "Pecah menjadi interface kecil",
        text: [
          "Desain yang lebih baik menurut slide: interface `Payment` dipecah menjadi lima interface kecil yang spesifik, masing-masing mewakili **satu kemampuan**:",
          "`ListPayment` (punya daftar pembayaran), `SettleablePayment` (bisa dilunasi), `RepayablePayment` (bisa dicicil), `InitiablePayment` (bisa dimulai), dan `StatusPayment` (punya status)."
        ],
        callout: { type: "IDE KUNCI", text: "Interface yang baik dinamai menurut kemampuan (\"bisa dicek statusnya\", \"bisa dicicil\"), bukan menurut semua hal yang mungkin dilakukan sebuah objek." },
        changed: [["-", "interface Payment"], ["+", "5 interface kecil"]],
        frames: steps[3]
      },
      {
        kind: "SOLUSI", short: "BankPayment", title: "BankPayment memilih yang relevan",
        text: [
          "Java mengizinkan satu class meng-*implements* beberapa interface sekaligus. `BankPayment implements InitiablePayment, StatusPayment, ListPayment`.",
          "Hanya 3 method yang ditulis, dan semuanya memang dipakai. Tidak ada lagi method yang isinya `throw`."
        ],
        changed: [["~", "BankPayment: 5 → 3 method"], ["~", "Method tak relevan di BankPayment 2 → 0"]],
        frames: steps[4]
      },
      {
        kind: "SOLUSI", short: "LoanPayment", title: "LoanPayment memilih yang relevan",
        text: [
          "`LoanPayment implements StatusPayment, ListPayment, SettleablePayment, RepayablePayment`. Ia tidak memilih `InitiablePayment`, sehingga tidak perlu menulis `initiatePayments()`.",
          "Hasilnya, dari 10 method menjadi **7 method**, dan **0 method tak relevan**. Menurut slide, sistem menjadi lebih *decoupled* (tidak saling terikat) dan lebih mudah diubah."
        ],
        changed: [["~", "LoanPayment: 5 → 4 method"], ["~", "Method ditulis 10 → 7"], ["~", "Method tak relevan 3 → 0"]],
        frames: steps[5]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Interface kecil yang spesifik membuat setiap class hanya bergantung pada method yang benar-benar ia pakai."],
        bullets: [
          "ISP: tidak ada kode yang dipaksa bergantung pada method yang tidak dipakai.",
          "Gejala interface terlalu besar: method yang isinya throw UnsupportedOperationException.",
          "Pecah per kemampuan: InitiablePayment, StatusPayment, ListPayment, SettleablePayment, RepayablePayment.",
          "Satu class boleh implements banyak interface sekaligus.",
          "Hasilnya sistem lebih decoupled dan mudah diubah."
        ],
        quiz: [
          { q: "Tanda paling jelas sebuah interface melanggar ISP adalah…", options: ["Interface punya lebih dari satu method", "Class terpaksa mengisi method dengan throw UnsupportedOperationException", "Interface tidak punya konstanta", "Class implements dua interface"], answer: 1, why: "Method seperti itu berarti class dipaksa bergantung pada kemampuan yang tidak ia miliki." },
          { q: "Setelah dipecah, LoanPayment meng-implements…", options: ["Payment", "InitiablePayment saja", "StatusPayment, ListPayment, SettleablePayment, RepayablePayment", "Kelima interface"], answer: 2, why: "Pinjaman tidak memerlukan initiatePayments()." },
          { q: "Interface mana yang di-implements BankPayment setelah dipecah?", options: ["InitiablePayment, StatusPayment, ListPayment", "SettleablePayment, RepayablePayment", "Payment", "Kelima interface"], answer: 0, why: "Pembayaran bank hanya memakai initiatePayments(), status(), dan getPayments()." }
        ],
        changed: [],
        frames: steps[6]
      }
    ],
    next: "Pelajaran berikutnya: **Dependency Injection**, yaitu memberikan objek yang dibutuhkan dari luar, bukan membuatnya sendiri di dalam class."
  });
})();
