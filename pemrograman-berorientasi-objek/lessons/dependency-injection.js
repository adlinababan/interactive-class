/* Pelajaran: Dependency Injection (Modul 12 · Sesi 12 · LO 3, LO 4)
 * Seluruh kode diambil apa adanya dari slide "Solid principle II – Dependency injection" (slide 10–19):
 * EmailService, MyApplication, MyLegacyTest, MessageService, EmailServiceImpl, SMSServiceImpl, Consumer,
 * MyDIApplication, MessageServiceInjector, EmailServiceInjector, SMSServiceInjector, MyMessageDITest.
 * Isi pesan ("Hi Pankaj", pankaj@abc.com, 4088888888) juga sesuai slide.
 * Kode dikompilasi dan dijalankan dengan javac/java 21 (setiap class publik di file sendiri); output dicocokkan.
 */
(function () {
  const OUT_EMAIL = "Email sent to pankaj@abc.com with Message=Hi Pankaj";
  const OUT_SMS = "SMS sent to 4088888888 with Message=Hi Pankaj";

  // ---------- kode (persis slide) ----------
  const EMAIL_SVC = [
    ["e_cls", "public class EmailService {"],
    ["", ""],
    ["e_send", "    public void sendEmail(String message, String receiver){"],
    ["e_send", "        //logic to send email"],
    ["e_print", "        System.out.println(\"Email sent to \"+receiver+ \" with Message=\"+message);"],
    ["", "    }"],
    ["", "}"],
    ["", ""]
  ];
  const APP = [
    ["a_cls", "public class MyApplication {"],
    ["", ""],
    ["a_new", "    private EmailService email = new EmailService();"],
    ["", "    "],
    ["a_proc", "    public void processMessages(String msg, String rec){"],
    ["a_proc", "        //do some msg validation, manipulation logic etc"],
    ["a_call", "        this.email.sendEmail(msg, rec);"],
    ["", "    }"],
    ["", "}"],
    ["", ""],
    ["t_cls", "public class MyLegacyTest {"],
    ["", ""],
    ["", "    public static void main(String[] args) {"],
    ["m_new", "        MyApplication app = new MyApplication();"],
    ["m_run", "        app.processMessages(\"Hi Pankaj\", \"pankaj@abc.com\");"],
    ["", "    }"],
    ["", "}"]
  ];
  const MS = [
    ["i_ms", "public interface MessageService {"],
    ["", ""],
    ["i_send", "    void sendMessage(String msg, String rec);"],
    ["", "}"],
    ["", ""]
  ];
  const IMPL = (id, cls, what, word) => [
    [id + "_cls", "public class " + cls + " implements MessageService {"],
    ["", ""],
    ["", "    @Override"],
    [id + "_send", "    public void sendMessage(String msg, String rec) {"],
    [id + "_send", "        //logic to send " + what],
    [id + "_print", "        System.out.println(\"" + word + " sent to \"+rec+ \" with Message=\"+msg);"],
    ["", "    }"],
    ["", "}"],
    ["", ""]
  ];
  const CONSUMER = [
    ["c_if", "public interface Consumer {"],
    ["", ""],
    ["c_proc", "    void processMessages(String msg, String rec);"],
    ["", "}"],
    ["", ""],
    ["d_cls", "public class MyDIApplication implements Consumer{"],
    ["", ""],
    ["d_field", "    private MessageService service;"],
    ["", "    "],
    ["d_ctor", "    public MyDIApplication(MessageService svc){"],
    ["d_set", "        this.service=svc;"],
    ["", "    }"],
    ["", "    "],
    ["", "    @Override"],
    ["d_proc", "    public void processMessages(String msg, String rec){"],
    ["d_proc", "        //do some msg validation, manipulation logic etc"],
    ["d_call", "        this.service.sendMessage(msg, rec);"],
    ["", "    }"],
    ["", "}"],
    ["", ""]
  ];
  const INJ_I = [
    ["j_if", "public interface MessageServiceInjector {"],
    ["", ""],
    ["j_get", "    public Consumer getConsumer();"],
    ["", "}"],
    ["", ""]
  ];
  const INJ = (id, cls, impl) => [
    [id + "_cls", "public class " + cls + " implements MessageServiceInjector {"],
    ["", ""],
    ["", "    @Override"],
    [id + "_get", "    public Consumer getConsumer() {"],
    [id + "_new", "        return new MyDIApplication(new " + impl + "());"],
    ["", "    }"],
    ["", "}"],
    ["", ""]
  ];
  const MAIN = [
    ["r_cls", "public class MyMessageDITest {"],
    ["", ""],
    ["", "    public static void main(String[] args) {"],
    ["r_var", "        String msg = \"Hi Pankaj\";"],
    ["r_var", "        String email = \"pankaj@abc.com\";"],
    ["r_var", "        String phone = \"4088888888\";"],
    ["r_var", "        MessageServiceInjector injector = null;"],
    ["r_var", "        Consumer app = null;"],
    ["", "        "],
    ["", "        //Send email"],
    ["r_inj1", "        injector = new EmailServiceInjector();"],
    ["r_get1", "        app = injector.getConsumer();"],
    ["r_run1", "        app.processMessages(msg, email);"],
    ["", "        "],
    ["", "        //Send SMS"],
    ["r_inj2", "        injector = new SMSServiceInjector();"],
    ["r_get2", "        app = injector.getConsumer();"],
    ["r_run2", "        app.processMessages(msg, phone);"],
    ["", "    }"],
    ["", "}"]
  ];
  const mark = (rows) => rows.map(([id, t]) => [(/^public (class|interface)/.test(t) ? "+" : "") + id, t]);   // badge "baru" hanya di baris deklarasi
  const EMAIL_IMPL = IMPL("em", "EmailServiceImpl", "email", "Email"), SMS_IMPL = IMPL("sm", "SMSServiceImpl", "SMS", "SMS");
  const INJECTORS = [...INJ_I, ...INJ("je", "EmailServiceInjector", "EmailServiceImpl"), ...INJ("js", "SMSServiceInjector", "SMSServiceImpl")];
  const CODE = {
    legacy0: EMAIL_SVC,
    legacy: [...EMAIL_SVC, ...mark(APP)],
    services: [...mark(MS), ...mark(EMAIL_IMPL)],
    sms: [...MS, ...EMAIL_IMPL, ...mark(SMS_IMPL)],
    consumer: [...MS, ...EMAIL_IMPL, ...SMS_IMPL, ...mark(CONSUMER)],
    injector: [...MS, ...EMAIL_IMPL, ...SMS_IMPL, ...CONSUMER, ...mark(INJECTORS)],
    full: [...MS, ...EMAIL_IMPL, ...SMS_IMPL, ...CONSUMER, ...INJECTORS, ...mark(MAIN)]
  };

  // ---------- panggung ----------
  const m = (id, label, kind) => ({ id, label, kind: kind || "method" });
  const A = (id, label) => ({ id, label, kind: "abstract" });
  const emailSvc = () => ({ id: "ES", title: "EmailService", u: -4.2, v: -3.6, theme: "sand", members: [m("send", "sendEmail(message, receiver)")] });
  const legacyApp = () => ({ id: "APP", title: "MyApplication", u: 2.8, v: -3.6, theme: "blue", members: [m("email", "email = new EmailService()", "attr"), m("proc", "processMessages(msg, rec)")] });

  const D = { MS: { u: -4.2, v: -5.2 }, EM: { u: -6.6, v: -0.6 }, SM: { u: -2.2, v: -0.6 }, CO: { u: 4.4, v: -5.2 }, DI: { u: 4.4, v: -0.6 } };
  const ms = () => ({ id: "MS", title: "MessageService", ...D.MS, theme: "teal", kind: "interface", members: [A("send", "sendMessage(msg, rec);")] });
  const impl = (id, title, theme, lbl) => ({ id, title, ...D[id], theme, impl: ["MS"], implLabel: lbl ? undefined : false, members: [m("send", "sendMessage(msg, rec)")] });
  const consumer = () => ({ id: "CO", title: "Consumer", ...D.CO, theme: "blue", kind: "interface", members: [A("proc", "processMessages(msg, rec);")] });
  const diApp = () => ({ id: "DI", title: "MyDIApplication", ...D.DI, theme: "violet", impl: ["CO"], members: [
    m("field", "MessageService service", "attr"), m("ctor", "MyDIApplication(MessageService svc)"), m("proc", "processMessages(msg, rec)")] });
  const SVC = (lbl) => [ms(), impl("EM", "EmailServiceImpl", "sand", lbl), impl("SM", "SMSServiceImpl", "warm", lbl)];

  const J = { JI: { u: 0, v: -5.6 }, JE: { u: -3.4, v: -1.2 }, JS: { u: 3.4, v: -1.2 } };
  const injI = () => ({ id: "JI", title: "MessageServiceInjector", ...J.JI, theme: "slate", kind: "interface", members: [A("get", "getConsumer();")] });
  const inj = (id, title, theme, what) => ({ id, title, ...J[id], theme, impl: ["JI"], members: [m("get", "getConsumer()"), m("new", "new MyDIApplication(new " + what + "())", "attr")] });

  // ---------- metrik ----------
  const metricsOf = (f) => ({
    hard: f.hard,
    svc: f.svc,
    sent: (f.out || []).filter((l) => / sent to /.test(l)).length
  });
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], links: [], out: [], code: "legacy0", hard: 0, svc: 0 }, metricsOf);
  const steps = [];
  const reset = () => { S.s.objects = []; S.s.vars = []; S.s.loose = []; S.s.links = []; S.s.out = []; };

  // 1 — MASALAH: EmailService + MyApplication (slide 11–12)
  S.s.classes = [emailSvc()];
  S.snap({ line: ["e_cls", "e_send", "e_print"], note: "EmailService berisi logika mengirim email ke penerima", marks: { "c:ES": "new" }, dur: 2100 });
  S.s.code = "legacy";
  S.s.classes.push(legacyApp());
  S.s.hard = 1;
  S.snap({ line: ["a_cls", "a_new"], note: "MyApplication membuat EmailService SENDIRI dengan new", tone: "alert", marks: { "c:APP": "new", "c:APP.m:email": "err" }, dur: 2400 });
  S.s.objects = [{ id: "app", title: "MyApplication", u: 2.8, v: 4.2, theme: "blue", attrs: [["email", "●"]] }, { id: "em", title: "EmailService", u: -4.2, v: 4.2, theme: "sand", attrs: [] }];
  S.s.vars = [{ id: "app", label: "app", u: 2.8, v: 7.0, to: "app" }];
  S.s.links = [{ from: "o:app.a:email", to: "o:em", label: "new di dalam" }];
  S.snap({ line: "m_new", note: "Membuat app = otomatis ikut membuat EmailService. Tidak bisa memilih", marks: { "o:app": "new", "o:em": "new" }, dur: 2300 });
  S.s.out = [OUT_EMAIL];
  S.snap({ line: ["m_run", "a_call"], note: "Program berjalan: email terkirim", tone: "done", flow: { path: ["v:app", "o:app", "o:em"] }, dur: 2300 });
  steps.push(S.take());

  // 2 — MASALAH: tiga masalah (slide 13)
  S.snap({ line: "a_new", note: "Masalah 1: ganti ke layanan email lain = harus mengubah MyApplication", tone: "alert", marks: { "c:APP.m:email": "err", "c:APP": "chg" }, dur: 2600 });
  S.snap({ line: "a_cls", note: "Masalah 2: tambah SMS/Facebook = menulis aplikasi lain, mengubah class aplikasi & client", tone: "alert", marks: { "c:APP": "err" }, dur: 2700 });
  S.snap({ line: ["a_new", "m_new"], note: "Masalah 3: sulit diuji, EmailService tidak bisa diganti objek tiruan (mock)", tone: "alert", marks: { "o:em": "err", "o:app.a:email": "err" }, dur: 2700 });
  steps.push(S.take());

  // 3 — TEKNIK: MessageService + EmailServiceImpl (slide 14–15)
  S.s.code = "services";
  S.s.classes = [ms(), impl("EM", "EmailServiceImpl", "sand", true)];
  S.s.hard = 0;
  S.s.svc = 1;
  reset();
  S.snap({ line: ["i_ms", "i_send"], note: "Langkah 1: layanan dirancang dengan interface MessageService", marks: { "c:MS": "new" }, dur: 2200 });
  S.snap({ line: ["em_cls", "em_send", "em_print"], note: "EmailServiceImpl: implementasi konkret untuk email", marks: { "c:EM": "new" }, dur: 2200 });
  steps.push(S.take());

  // 4 — TEKNIK: SMSServiceImpl (slide 16)
  S.s.code = "sms";
  S.s.classes = SVC(true);
  S.s.svc = 2;
  S.snap({ line: ["sm_cls", "sm_send", "sm_print"], note: "SMSServiceImpl: kontrak yang sama, cara mengirim berbeda", marks: { "c:SM": "new" }, dur: 2300 });
  steps.push(S.take());

  // 5 — TEKNIK: Consumer + MyDIApplication (slide 17)
  S.s.code = "consumer";
  S.s.classes = SVC(false).concat([consumer(), diApp()]);
  S.snap({ line: ["c_if", "d_cls"], note: "Langkah 2: consumer ditulis berdasarkan interface layanan", marks: { "c:CO": "new", "c:DI": "new" }, dur: 2200 });
  S.snap({ line: ["d_field", "d_ctor", "d_set"], note: "Tidak ada new di dalam: layanan DITERIMA lewat constructor", tone: "done", marks: { "c:DI.m:field": "ok", "c:DI.m:ctor": "hl" }, dur: 2600 });
  S.snap({ line: ["d_proc", "d_call"], note: "MyDIApplication hanya MEMAKAI service: separation of concerns", tone: "done", flow: { path: ["c:DI.m:proc", "c:MS.m:send"] }, dur: 2400 });
  steps.push(S.take());

  // 6 — TEKNIK: injector (slide 18)
  S.s.code = "injector";
  S.s.classes = [injI(), inj("JE", "EmailServiceInjector", "sand", "EmailServiceImpl"), inj("JS", "SMSServiceInjector", "warm", "SMSServiceImpl")];
  S.snap({ line: ["j_if", "je_cls", "js_cls"], note: "Langkah 3: injector, class yang merakit layanan ke dalam aplikasi", marks: { "c:JI": "new", "c:JE": "new", "c:JS": "new" }, dur: 2400 });
  S.s.objects = [{ id: "a1", title: "MyDIApplication", u: -3.4, v: 4.4, theme: "violet", attrs: [["service", "●"]] }, { id: "e1", title: "EmailServiceImpl", u: -6.6, v: 7.6, theme: "sand", attrs: [] },
    { id: "a2", title: "MyDIApplication", u: 3.4, v: 4.4, theme: "violet", attrs: [["service", "●"]] }, { id: "s1", title: "SMSServiceImpl", u: 0.4, v: 7.6, theme: "warm", attrs: [] }];
  S.s.links = [{ from: "o:a1.a:service", to: "o:e1" }, { from: "o:a2.a:service", to: "o:s1" }];
  S.snap({ line: ["je_new", "js_new"], note: "getConsumer(): new MyDIApplication(new …Impl()). Layanan dibuat di injector", tone: "done", marks: { "c:JE.m:new": "hl", "c:JS.m:new": "hl", "o:a1": "new", "o:a2": "new" }, dur: 2700 });
  steps.push(S.take());

  // 7 — SOLUSI: MyMessageDITest (slide 19)
  S.s.code = "full";
  S.s.classes = SVC(false).concat([consumer(), diApp()]);
  reset();
  S.snap({ line: "r_var", note: "Main menyiapkan pesan, alamat email, dan nomor telepon", dur: 1800 });
  S.s.objects = [{ id: "a1", title: "MyDIApplication", u: 4.4, v: 3.4, theme: "violet", attrs: [["service", "●"]] }, { id: "e1", title: "EmailServiceImpl", u: -6.6, v: 3.4, theme: "sand", attrs: [] }];
  S.s.links = [{ from: "o:a1.a:service", to: "o:e1" }];
  S.s.vars = [{ id: "app", label: "Consumer app", u: 4.4, v: 7.0, to: "a1" }];
  S.s.loose = [{ id: "inj", text: "injector = EmailServiceInjector", u: -1.2, v: 7.0, cls: "val" }];
  S.snap({ line: ["r_inj1", "r_get1"], note: "Main hanya meminta aplikasi siap pakai dari injector", marks: { "o:a1": "new", "o:e1": "new" }, dur: 2200 });
  S.s.out = [OUT_EMAIL];
  S.snap({ line: "r_run1", note: "Email terkirim", tone: "done", flow: { path: ["v:app", "o:a1", "o:e1"] }, dur: 2000 });
  S.s.objects = [{ id: "a2", title: "MyDIApplication", u: 4.4, v: 3.4, theme: "violet", attrs: [["service", "●"]] }, { id: "s1", title: "SMSServiceImpl", u: -2.2, v: 3.4, theme: "warm", attrs: [] }];
  S.s.links = [{ from: "o:a2.a:service", to: "o:s1" }];
  S.s.vars = [{ id: "app", label: "Consumer app", u: 4.4, v: 7.0, to: "a2" }];
  S.s.loose = [{ id: "inj", text: "injector = SMSServiceInjector", u: -1.2, v: 7.0, cls: "val" }];
  S.snap({ line: ["r_inj2", "r_get2"], note: "Ganti injector → aplikasi yang sama, layanan berbeda", marks: { "o:a2": "new", "o:s1": "new" }, dur: 2300 });
  S.s.out.push(OUT_SMS);
  S.snap({ line: "r_run2", note: "SMS terkirim. Class MyDIApplication tidak berubah sama sekali", tone: "done", flow: { path: ["v:app", "o:a2", "o:s1"] }, marks: { "c:DI": "ok" }, dur: 2500 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 8 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: ["d_ctor", "d_set"], note: "Aplikasi hanya MEMAKAI layanan; injector yang MEMBUAT dan memasangnya", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "dependency-injection",
    renderer: "oop",
    lang: "java",
    title: "Dependency Injection",
    subtitle: "MyApplication membuat EmailService sendiri, sehingga sulit diganti, sulit dikembangkan, dan sulit diuji. Dengan dependency injection, layanan diberikan dari luar oleh injector, dan Email atau SMS tinggal ditukar.",
    minutes: 25,
    level: "Menengah",
    lo: "LO 3, LO 4",
    learn: [
      { text: "Pengertian dependency injection", at: 0 },
      { text: "Tiga masalah hard-coded dependency", at: 1 },
      { text: "Langkah 1: layanan berupa interface", at: 2 },
      { text: "Langkah 2: consumer menerima layanan lewat constructor", at: 4 },
      { text: "Langkah 3: class injector", at: 5 }
    ],
    metrics: [
      { key: "hard", label: "new layanan di dalam aplikasi", icon: "⛓" },
      { key: "svc", label: "Implementasi MessageService", icon: "✉" },
      { key: "sent", label: "Pesan terkirim", icon: "➜" }
    ],
    legend: [
      { color: "#14b8a6", label: "Interface layanan" },
      { color: "#8b5cf6", label: "Consumer (aplikasi)" },
      { color: "#f5c542", label: "Implementasi layanan" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Hard-coded", title: "Aplikasi yang membuat layanannya sendiri",
        text: [
          "**Dependency injection** adalah teknik pemrograman yang membuat sebuah objek *menerima* objek lain yang ia butuhkan, bukan membuatnya sendiri di dalam. Tujuannya menghilangkan ketergantungan yang dikunci mati (*hard-coded*), sehingga aplikasi *loosely coupled*, mudah dikembangkan, dan mudah dirawat.",
          "Contoh di slide: `EmailService` berisi logika mengirim email. `MyApplication` memakainya, tetapi lewat baris `private EmailService email = new EmailService();`, yaitu **membuat sendiri** layanannya. `MyLegacyTest` menjalankannya dan email terkirim."
        ],
        callout: { type: "ANALOGI", text: "Seperti rice cooker yang kabelnya disolder langsung ke stopkontak di dinding. Masih bisa menanak nasi, tetapi tidak bisa dipindah, tidak bisa dicolok ke genset, dan untuk dicek di bengkel harus membongkar tembok." },
        changed: [["+", "EmailService"], ["+", "MyApplication: new EmailService() di dalam"], ["+", "Output: Email sent to pankaj@abc.com with Message=Hi Pankaj"]],
        frames: steps[0]
      },
      {
        kind: "MASALAH", short: "3 masalah", title: "Tiga masalah kode tersebut",
        text: [
          "Slide menyebut tiga masalah. **Pertama**, MyApplication bertanggung jawab membuat sekaligus memakai layanan email (hard-coded dependency). Jika ingin beralih ke layanan email lain yang lebih canggih, class MyApplication harus diubah.",
          "**Kedua**, jika aplikasi ingin menambah fitur pesan lain seperti SMS atau Facebook message, kita harus menulis aplikasi lain, dan ini mengubah class aplikasi maupun class client. **Ketiga**, pengujian sangat sulit, karena aplikasi langsung membuat objek EmailService sendiri sehingga tidak ada cara menggantinya dengan objek tiruan (*mock*) di class pengujian."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Mock adalah objek tiruan untuk pengujian, misalnya layanan email palsu yang tidak benar-benar mengirim, agar kita bisa menguji aplikasi tanpa mengirim email sungguhan." },
        changed: [["~", "Masalah: ganti layanan"], ["~", "Masalah: tambah SMS/Facebook"], ["~", "Masalah: sulit diuji"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Interface", title: "Langkah 1: layanan berupa interface",
        text: [
          "Slide memberi tiga langkah solusi: (1) komponen layanan dirancang dengan base class atau **interface** yang menjadi kontrak layanan, (2) class consumer ditulis berdasarkan interface layanan, (3) class **injector** membuat layanan lalu class consumer.",
          "Langkah 1: interface `MessageService` hanya berjanji punya `sendMessage(msg, rec)`. `EmailServiceImpl` adalah class konkret yang mengisi janji itu untuk email."
        ],
        callout: { type: "IDE KUNCI", text: "Bergantunglah pada interface (apa yang bisa dilakukan), bukan pada class konkret (bagaimana caranya)." },
        changed: [["+", "interface MessageService"], ["+", "EmailServiceImpl"], ["~", "new layanan di dalam aplikasi 1 → 0"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "SMS", title: "SMSServiceImpl",
        text: [
          "`SMSServiceImpl` juga `implements MessageService`. Method-nya sama, `sendMessage(msg, rec)`, tetapi isinya mengirim SMS.",
          "Sekarang ada dua layanan yang bisa saling menggantikan, karena keduanya memenuhi kontrak yang sama."
        ],
        changed: [["+", "SMSServiceImpl"], ["~", "Implementasi MessageService 1 → 2"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Consumer", title: "Langkah 2: consumer berdasarkan interface",
        text: [
          "`MyDIApplication implements Consumer`. Field-nya bertipe **interface**: `private MessageService service;`, dan diisi lewat **constructor** `MyDIApplication(MessageService svc)`.",
          "Menurut slide, interface `Consumer` sebenarnya tidak wajib, tetapi dipakai dalam contoh ini. Perhatikan bahwa class aplikasi hanya **memakai** layanan, tidak membuatnya. Inilah *separation of concerns* (pemisahan tanggung jawab)."
        ],
        callout: { type: "ANALOGI", text: "Sekarang rice cooker punya colokan. Ia tidak peduli listriknya dari PLN atau genset, asal bentuk colokannya cocok (interface MessageService)." },
        changed: [["+", "interface Consumer"], ["+", "MyDIApplication(MessageService svc)"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "Injector", title: "Langkah 3: class injector",
        text: [
          "Injector menyediakan cara untuk menyuntikkan implementasi tertentu ke class utama. Interface `MessageServiceInjector` punya satu method: `getConsumer()`.",
          "`EmailServiceInjector` mengembalikan `new MyDIApplication(new EmailServiceImpl())`, dan `SMSServiceInjector` mengembalikan `new MyDIApplication(new SMSServiceImpl())`. Layanan dibuat di injector, bukan di aplikasi."
        ],
        changed: [["+", "interface MessageServiceInjector"], ["+", "EmailServiceInjector, SMSServiceInjector"]],
        frames: steps[5]
      },
      {
        kind: "SOLUSI", short: "Jalankan", title: "MyMessageDITest: email lalu SMS",
        text: [
          "Program utama (client) cukup memanggil injector. Dengan `EmailServiceInjector`, pesan \"Hi Pankaj\" dikirim lewat email ke pankaj@abc.com. Dengan `SMSServiceInjector`, pesan yang sama dikirim lewat SMS ke 4088888888.",
          "Class aplikasi hanya bertanggung jawab **memakai** layanan; class layanan dibuat di injector. Menurut slide, jika aplikasi perlu dikembangkan untuk Facebook messaging, kita cukup menulis class layanan dan class injector baru."
        ],
        changed: [["+", "Output: Email sent to pankaj@abc.com with Message=Hi Pankaj"], ["+", "Output: SMS sent to 4088888888 with Message=Hi Pankaj"]],
        frames: steps[6]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Dependency injection memisahkan siapa yang memakai layanan dari siapa yang membuatnya."],
        bullets: [
          "Hard-coded dependency: class membuat sendiri objek yang ia butuhkan dengan new.",
          "Akibatnya sulit mengganti layanan, sulit menambah jenis pesan, dan sulit diuji.",
          "Langkah 1: layanan dirancang dengan interface (MessageService).",
          "Langkah 2: consumer menerima layanan lewat constructor (MyDIApplication).",
          "Langkah 3: injector membuat layanan dan consumer; layanan baru cukup class layanan + injector baru."
        ],
        quiz: [
          { q: "Baris mana yang menandakan hard-coded dependency?", options: ["private MessageService service;", "private EmailService email = new EmailService();", "this.service=svc;", "app = injector.getConsumer();"], answer: 1, why: "Class membuat sendiri layanan konkretnya dengan new." },
          { q: "Di versi dependency injection, di mana objek EmailServiceImpl dibuat?", options: ["Di dalam MyDIApplication", "Di dalam MessageService", "Di dalam EmailServiceInjector", "Di dalam Consumer"], answer: 2, why: "Injector yang merakit: new MyDIApplication(new EmailServiceImpl())." },
          { q: "Menurut slide, apa yang perlu ditulis untuk menambah Facebook messaging?", options: ["Mengubah MyDIApplication", "Class layanan dan class injector baru", "Interface MessageService baru", "Aplikasi baru"], answer: 1, why: "Consumer tidak berubah; cukup class layanan dan injector." }
        ],
        changed: [],
        frames: steps[7]
      }
    ],
    next: "Modul SOLID Principle II selesai."
  });
})();
