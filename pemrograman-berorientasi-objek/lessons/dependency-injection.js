/* Pelajaran: Dependency Injection (Modul 12 · Sesi 12 · LO 3, LO 4)
 * Mengikuti slide "Solid principle II – Dependency injection": EmailService + MyApplication (hard-coded), tiga masalahnya,
 * lalu MessageService, EmailServiceImpl, SMSServiceImpl, Consumer, MyDIApplication, MessageServiceInjector,
 * EmailServiceInjector, SMSServiceInjector, dan MyMessageDITest. Isi pesan diganti contoh kampus (slide: "Hi Pankaj").
 * Tambahan (bukan dari slide): SMSService pada versi lama, FakeEmailService yang gagal disuntikkan, suntik manual,
 * WhatsAppServiceImpl (slide menyebut Facebook), dan FakeMessageService untuk pengujian.
 * Semua kode dikompilasi dan dijalankan dengan javac/java 21; output dan pesan error dicocokkan.
 */
(function () {
  const MSG = "Jadwal UTS sudah terbit", MAIL = "budi@binus.ac.id", HP = "081234567890";
  const SENT = (kind, rec) => kind + " sent to " + rec + " with Message=" + MSG;

  // ---------- kode ----------
  const EMAIL_SVC = [
    ["e_cls", "class EmailService {"],
    ["e_send", "    public void sendEmail(String message, String receiver) {"],
    ["", "        // logic to send email"],
    ["e_print", "        System.out.println(\"Email sent to \" + receiver + \" with Message=\" + message);"],
    ["", "    }"],
    ["", "}"],
    ["", ""]
  ];
  const SMS_SVC = [
    ["+s_cls", "class SMSService {"],
    ["+s_send", "    public void sendSMS(String message, String phone) {"],
    ["+", "        System.out.println(\"SMS sent to \" + phone + \" with Message=\" + message);"],
    ["+", "    }"],
    ["+", "}"],
    ["", ""]
  ];
  const LEGACY_APP = (sms) => [
    ["a_cls", "class MyApplication {"],
    ["a_new", "    private EmailService email = new EmailService();"],
    ...(sms ? [["+a_new2", "    private SMSService sms = new SMSService();"]] : []),
    ["", ""],
    ["a_proc", "    public void processMessages(String msg, String rec) {"],
    ["", "        // do some msg validation, manipulation logic etc"],
    ["a_call", "        this.email.sendEmail(msg, rec);"],
    ["", "    }"],
    ...(sms ? [["+a_proc2", "    public void processSMS(String msg, String phone) {"], ["+a_call2", "        this.sms.sendSMS(msg, phone);"], ["+", "    }"]] : []),
    ["", "}"],
    ["", ""]
  ];
  const LEGACY_MAIN = (...rows) => [["t_cls", "public class MyLegacyTest {"], ["", "    public static void main(String[] args) {"], ...rows, ["", "    }"], ["", "}"]];

  const MS = [
    ["+i_ms", "interface MessageService {"],
    ["+i_send", "    void sendMessage(String msg, String rec);"],
    ["+", "}"],
    ["", ""]
  ];
  const IMPL = (id, cls, word) => [
    ["+" + id + "_cls", "class " + cls + " implements MessageService {"],
    ["+", "    @Override"],
    ["+" + id + "_send", "    public void sendMessage(String msg, String rec) {"],
    ["+", "        System.out.println(\"" + word + " sent to \" + rec + \" with Message=\" + msg);"],
    ["+", "    }"],
    ["+", "}"],
    ["", ""]
  ];
  const plain = (rows) => rows.map(([id, t]) => [id.replace(/^\+/, ""), t]);
  const SERVICES = [...MS, ...IMPL("em", "EmailServiceImpl", "Email"), ...IMPL("sm", "SMSServiceImpl", "SMS")];
  const CONSUMER = [
    ["+c_if", "interface Consumer {"],
    ["+", "    void processMessages(String msg, String rec);"],
    ["+", "}"],
    ["", ""],
    ["+d_cls", "class MyDIApplication implements Consumer {"],
    ["+d_field", "    private MessageService service;"],
    ["+", ""],
    ["+d_ctor", "    public MyDIApplication(MessageService svc) {"],
    ["+d_set", "        this.service = svc;"],
    ["+", "    }"],
    ["+", ""],
    ["+", "    @Override"],
    ["+d_proc", "    public void processMessages(String msg, String rec) {"],
    ["+", "        // do some msg validation, manipulation logic etc"],
    ["+d_call", "        this.service.sendMessage(msg, rec);"],
    ["+", "    }"],
    ["+", "}"],
    ["", ""]
  ];
  const INJ_I = [
    ["+j_if", "interface MessageServiceInjector {"],
    ["+", "    Consumer getConsumer();"],
    ["+", "}"],
    ["", ""]
  ];
  const INJ = (id, cls, impl) => [
    ["+" + id + "_cls", "class " + cls + " implements MessageServiceInjector {"],
    ["+", "    @Override"],
    ["+" + id + "_get", "    public Consumer getConsumer() {"],
    ["+" + id + "_new", "        return new MyDIApplication(new " + impl + "());"],
    ["+", "    }"],
    ["+", "}"],
    ["", ""]
  ];
  const INJECTORS = [...INJ_I, ...INJ("je", "EmailServiceInjector", "EmailServiceImpl"), ...INJ("js", "SMSServiceInjector", "SMSServiceImpl")];
  const DI_MAIN = (...rows) => [["t_cls", "public class MyMessageDITest {"], ["", "    public static void main(String[] args) {"],
    ["", "        String msg = \"" + MSG + "\";"], ["", "        String email = \"" + MAIL + "\";"], ["", "        String phone = \"" + HP + "\";"],
    ...rows, ["", "    }"], ["", "}"]];
  const FULL_MAIN = [
    ["", "        MessageServiceInjector injector = null;"],
    ["", "        Consumer app = null;"],
    ["", ""],
    ["", "        // Send email"],
    ["r_inj1", "        injector = new EmailServiceInjector();"],
    ["r_get1", "        app = injector.getConsumer();"],
    ["r_run1", "        app.processMessages(msg, email);"],
    ["", ""],
    ["", "        // Send SMS"],
    ["r_inj2", "        injector = new SMSServiceInjector();"],
    ["r_get2", "        app = injector.getConsumer();"],
    ["r_run2", "        app.processMessages(msg, phone);"]
  ];

  const CODE = {
    legacy: [...EMAIL_SVC, ...LEGACY_APP(false), ...LEGACY_MAIN(
      ["m_new", "        MyApplication app = new MyApplication();"],
      ["m_run", "        app.processMessages(\"" + MSG + "\", \"" + MAIL + "\");"])],
    legacySms: [...EMAIL_SVC, ...SMS_SVC, ...LEGACY_APP(true), ...LEGACY_MAIN(
      ["m_new", "        MyApplication app = new MyApplication();"],
      ["m_run", "        app.processMessages(\"" + MSG + "\", \"" + MAIL + "\");"],
      ["+m_run2", "        app.processSMS(\"" + MSG + "\", \"" + HP + "\");"])],
    legacyTest: [...EMAIL_SVC, ...LEGACY_APP(false),
      ["+f_cls", "class FakeEmailService extends EmailService {   // versi palsu untuk pengujian"],
      ["+", "    @Override"],
      ["+", "    public void sendEmail(String message, String receiver) { }   // tidak mengirim apa pun"],
      ["+", "}"],
      ["", ""],
      ...LEGACY_MAIN(["+m_fake", "        MyApplication app = new MyApplication(new FakeEmailService());"])],
    services: SERVICES,
    consumer: [...plain(SERVICES), ...CONSUMER],
    manual: [...plain(SERVICES), ...plain(CONSUMER), ...DI_MAIN(
      ["+n_new", "        Consumer app = new MyDIApplication(new EmailServiceImpl());"],
      ["+n_run", "        app.processMessages(msg, email);"])],
    injector: [...plain(SERVICES), ...plain(CONSUMER), ...INJECTORS],
    full: [...plain(SERVICES), ...plain(CONSUMER), ...plain(INJECTORS), ...DI_MAIN(...FULL_MAIN.map(([id, t]) => [id ? "+" + id : "", t]))],
    wa: [...plain(SERVICES), ...IMPL("wa", "WhatsAppServiceImpl", "WhatsApp"), ...plain(CONSUMER), ...plain(INJECTORS),
      ...INJ("jw", "WhatsAppServiceInjector", "WhatsAppServiceImpl"),
      ...DI_MAIN(...FULL_MAIN, ["", ""], ["+", "        // Send WhatsApp"], ["+r_inj3", "        injector = new WhatsAppServiceInjector();"], ["+r_get3", "        app = injector.getConsumer();"], ["+r_run3", "        app.processMessages(msg, phone);"])],
    mock: [...plain(SERVICES), ...plain(CONSUMER),
      ["+k_cls", "class FakeMessageService implements MessageService {   // layanan palsu (mock)"],
      ["+k_list", "    java.util.List<String> dicatat = new java.util.ArrayList<>();"],
      ["+", "    @Override"],
      ["+k_send", "    public void sendMessage(String msg, String rec) {"],
      ["+k_add", "        dicatat.add(rec);   // hanya dicatat, tidak dikirim"],
      ["+", "    }"],
      ["+", "}"],
      ["", ""],
      ["t_cls", "public class MyDIApplicationTest {"],
      ["", "    public static void main(String[] args) {"],
      ["+u_fake", "        FakeMessageService fake = new FakeMessageService();"],
      ["+u_app", "        Consumer app = new MyDIApplication(fake);"],
      ["+u_run", "        app.processMessages(\"" + MSG + "\", \"" + MAIL + "\");"],
      ["+u_cek", "        System.out.println(\"Pesan dicatat: \" + fake.dicatat.size() + \" untuk \" + fake.dicatat.get(0));"],
      ["+u_ok", "        System.out.println(fake.dicatat.size() == 1 ? \"TES LULUS\" : \"TES GAGAL\");"],
      ["", "    }"],
      ["", "}"]]
  };
  const lineOf = (ver, id) => CODE[ver].findIndex((l) => l[0].replace(/^\+/, "") === id) + 1;

  // ---------- panggung ----------
  const m = (id, label, kind) => ({ id, label, kind: kind || "method" });
  const A = (id, label) => ({ id, label, kind: "abstract" });
  const L = { ES: { u: -4.2, v: -3.6 }, SS: { u: -4.2, v: 1.0 }, APP: { u: 2.8, v: -3.6 } };
  const emailSvc = () => ({ id: "ES", title: "EmailService", ...L.ES, theme: "sand", members: [m("send", "sendEmail(msg, rec)")] });
  const smsSvc = () => ({ id: "SS", title: "SMSService", ...L.SS, theme: "warm", members: [m("send", "sendSMS(msg, phone)")] });
  const legacyApp = (sms) => ({ id: "APP", title: "MyApplication", ...L.APP, theme: "blue", members: [
    m("email", "email = new EmailService()", "attr"), ...(sms ? [m("sms", "sms = new SMSService()", "attr")] : []),
    m("proc", "processMessages()"), ...(sms ? [m("proc2", "processSMS()")] : [])] });

  const D = { MS: { u: -4.2, v: -5.2 }, EM: { u: -6.6, v: -0.6 }, SM: { u: -2.2, v: -0.6 }, WA: { u: 0.6, v: -2.6 },
    CO: { u: 4.4, v: -5.2 }, DI: { u: 4.4, v: -0.6 } };
  const ms = () => ({ id: "MS", title: "MessageService", ...D.MS, theme: "teal", kind: "interface", members: [A("send", "sendMessage(msg, rec);")] });
  const impl = (id, title, theme, lbl) => ({ id, title, ...D[id], theme, impl: ["MS"], implLabel: lbl ? undefined : false, members: [m("send", "sendMessage()")] });
  const consumer = () => ({ id: "CO", title: "Consumer", ...D.CO, theme: "blue", kind: "interface", members: [A("proc", "processMessages(msg, rec);")] });
  const diApp = () => ({ id: "DI", title: "MyDIApplication", ...D.DI, theme: "violet", impl: ["CO"], members: [
    m("field", "MessageService service", "attr"), m("ctor", "MyDIApplication(MessageService svc)"), m("proc", "processMessages()")] });
  const SVC = (lbl) => [ms(), impl("EM", "EmailServiceImpl", "sand", lbl), impl("SM", "SMSServiceImpl", "warm", lbl)];

  const J = { JI: { u: 0, v: -5.6 }, JE: { u: -3.4, v: -1.2 }, JS: { u: 3.4, v: -1.2 }, JW: { u: 6.8, v: -1.2 } };
  const injI = () => ({ id: "JI", title: "MessageServiceInjector", ...J.JI, theme: "slate", kind: "interface", members: [A("get", "getConsumer();")] });
  const inj = (id, title, theme, what) => ({ id, title, ...J[id], theme, impl: ["JI"], members: [m("get", "getConsumer()"), m("new", "new MyDIApplication(new " + what + "())", "attr")] });

  // ---------- metrik ----------
  const metricsOf = (f) => ({
    hard: f.hard,
    svc: f.svc,
    edits: f.edits,
    sent: (f.out || []).filter((l) => / sent to /.test(l)).length
  });
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], links: [], out: [], code: "legacy", hard: 0, edits: 0, svc: 0 }, metricsOf);
  const steps = [];
  const reset = () => { S.s.objects = []; S.s.vars = []; S.s.loose = []; S.s.links = []; S.s.out = []; };

  // 1 — MASALAH: hard-coded
  S.s.classes = [emailSvc()];
  S.snap({ line: ["e_cls", "e_send", "e_print"], note: "EmailService: tahu cara mengirim email", marks: { "c:ES": "new" }, dur: 1900 });
  S.s.classes.push(legacyApp(false));
  S.s.hard = 1;
  S.snap({ line: ["a_cls", "a_new"], note: "MyApplication membuat EmailService SENDIRI dengan new", tone: "alert", marks: { "c:APP": "new", "c:APP.m:email": "err" }, dur: 2400 });
  S.s.objects = [{ id: "app", title: "MyApplication", u: 2.8, v: 4.2, theme: "blue", attrs: [["email", "●"]] }, { id: "em", title: "EmailService", u: -4.2, v: 4.2, theme: "sand", attrs: [] }];
  S.s.vars = [{ id: "app", label: "app", u: 2.8, v: 7.0, to: "app" }];
  S.s.links = [{ from: "o:app.a:email", to: "o:em", label: "new di dalam" }];
  S.snap({ line: "m_new", note: "Membuat app = otomatis ikut membuat EmailService. Tidak bisa memilih", marks: { "o:app": "new", "o:em": "new" }, dur: 2300 });
  S.s.out = [SENT("Email", MAIL)];
  S.snap({ line: ["m_run", "a_call"], note: "Pesan terkirim lewat email. Sejauh ini berjalan…", tone: "done", flow: { path: ["v:app", "o:app", "o:em"] }, dur: 2300 });
  steps.push(S.take());

  // 2 — KASUS: ganti / tambah layanan
  S.s.code = "legacySms";
  S.s.classes = [emailSvc(), smsSvc(), legacyApp(true)];
  S.s.hard = 2;
  S.s.edits = 1;
  S.snap({ line: ["s_cls", "a_new2", "a_proc2", "a_call2"], note: "Kampus ingin kirim SMS juga: MyApplication harus DIBONGKAR", tone: "alert", marks: { "c:SS": "new", "c:APP": "chg", "c:APP.m:sms": "err" }, dur: 2600 });
  S.s.objects = [{ id: "app", title: "MyApplication", u: 2.8, v: 4.2, theme: "blue", attrs: [["email", "●"], ["sms", "●"]] }, { id: "em", title: "EmailService", u: -4.2, v: 4.2, theme: "sand", attrs: [] }, { id: "sm", title: "SMSService", u: -4.2, v: 7.6, theme: "warm", attrs: [] }];
  S.s.links = [{ from: "o:app.a:email", to: "o:em", label: "new" }, { from: "o:app.a:sms", to: "o:sm", label: "new" }];
  S.s.out = [SENT("Email", MAIL), SENT("SMS", HP)];
  S.snap({ line: ["m_run", "m_run2"], note: "Setiap layanan baru = field baru + method baru di MyApplication", tone: "alert", flow: { path: ["v:app", "o:app", "o:sm"] }, marks: { "o:app": "chg" }, dur: 2600 });
  steps.push(S.take());

  // 3 — KASUS: sulit diuji
  S.s.code = "legacyTest";
  S.s.classes = [emailSvc(), legacyApp(false), { id: "FK", title: "FakeEmailService", u: -4.2, v: 1.0, theme: "slate", parent: "ES", members: [m("send", "sendEmail() { }")] }];
  S.s.hard = 1;
  S.s.edits = 0;
  reset();
  S.snap({ line: "f_cls", note: "Untuk pengujian, kita ingin EmailService palsu yang tidak benar-benar mengirim", marks: { "c:FK": "new" }, dur: 2300 });
  S.s.out = ["!MyLegacyTest.java:" + lineOf("legacyTest", "m_fake") + ": error: constructor MyApplication in class MyApplication cannot be applied to given types;"];
  S.snap({ line: ["m_fake", "a_new"], note: "Tidak ada pintu masuk: MyApplication selalu memakai EmailService asli", tone: "alert", flow: { path: ["c:FK", "c:APP"], kind: "err" }, marks: { "c:APP.m:email": "err", "c:FK": "miss" }, dur: 2800 });
  steps.push(S.take());

  // 4 — TEKNIK: kontrak layanan
  S.s.code = "services";
  S.s.classes = SVC(true);
  S.s.svc = 2;
  S.s.hard = 0;
  reset();
  S.snap({ line: ["i_ms", "i_send"], note: "Langkah 1: kontrak layanan berupa interface MessageService", marks: { "c:MS": "new" }, dur: 2100 });
  S.snap({ line: ["em_cls", "sm_cls"], note: "Email dan SMS sama-sama implements MessageService", marks: { "c:EM": "new", "c:SM": "new" }, dur: 2300 });
  steps.push(S.take());

  // 5 — TEKNIK: konsumen menerima dari luar
  S.s.code = "consumer";
  S.s.classes = SVC().concat([consumer(), diApp()]);
  S.snap({ line: ["c_if", "d_cls"], note: "Langkah 2: konsumen ditulis berdasarkan interface", marks: { "c:CO": "new", "c:DI": "new" }, dur: 2100 });
  S.snap({ line: ["d_field", "d_ctor", "d_set"], note: "Tidak ada new di dalam: layanan DITERIMA lewat constructor", tone: "done", marks: { "c:DI.m:field": "ok", "c:DI.m:ctor": "hl" }, dur: 2600 });
  steps.push(S.take());

  // 6 — TEKNIK: suntik manual
  S.s.code = "manual";
  S.s.objects = [{ id: "e1", title: "EmailServiceImpl", u: -6.6, v: 4.0, theme: "sand", attrs: [] }];
  S.snap({ line: "n_new", note: "new EmailServiceImpl() dibuat DI LUAR…", marks: { "o:e1": "new" }, dur: 1900 });
  S.s.objects.push({ id: "a1", title: "MyDIApplication", u: 4.4, v: 4.0, theme: "violet", attrs: [["service", "●"]] });
  S.s.links = [{ from: "o:a1.a:service", to: "o:e1", label: "disuntikkan" }];
  S.s.vars = [{ id: "app", label: "Consumer app", u: 4.4, v: 7.0, to: "a1" }];
  S.snap({ line: "n_new", note: "…lalu DISUNTIKKAN (inject) ke constructor MyDIApplication", flow: { path: ["o:e1", "o:a1.a:service"] }, marks: { "o:a1": "new" }, dur: 2300 });
  S.s.out = [SENT("Email", MAIL)];
  S.snap({ line: ["n_run", "d_call"], note: "processMessages → service.sendMessage: berjalan ke EmailServiceImpl", tone: "done", flow: { path: ["v:app", "o:a1", "o:e1"] }, dur: 2300 });
  steps.push(S.take());

  // 7 — TEKNIK: injector
  S.s.code = "injector";
  S.s.classes = [injI(), inj("JE", "EmailServiceInjector", "sand", "EmailServiceImpl"), inj("JS", "SMSServiceInjector", "warm", "SMSServiceImpl")];
  reset();
  S.snap({ line: ["j_if", "je_cls", "js_cls"], note: "Langkah 3: injector, \"perakit\" yang memasang layanan ke aplikasi", marks: { "c:JI": "new", "c:JE": "new", "c:JS": "new" }, dur: 2400 });
  S.s.objects = [{ id: "a1", title: "MyDIApplication", u: -3.4, v: 4.4, theme: "violet", attrs: [["service", "●"]] }, { id: "e1", title: "EmailServiceImpl", u: -6.6, v: 7.6, theme: "sand", attrs: [] },
    { id: "a2", title: "MyDIApplication", u: 3.4, v: 4.4, theme: "violet", attrs: [["service", "●"]] }, { id: "s1", title: "SMSServiceImpl", u: 0.4, v: 7.6, theme: "warm", attrs: [] }];
  S.s.links = [{ from: "o:a1.a:service", to: "o:e1" }, { from: "o:a2.a:service", to: "o:s1" }];
  S.snap({ line: ["je_new", "js_new"], note: "Satu-satunya tempat new layanan: di dalam injector", tone: "done", marks: { "c:JE.m:new": "hl", "c:JS.m:new": "hl", "o:a1": "new", "o:a2": "new" }, dur: 2700 });
  steps.push(S.take());

  // 8 — SOLUSI: MyMessageDITest
  S.s.code = "full";
  S.s.classes = SVC().concat([consumer(), diApp()]);
  reset();
  S.s.objects = [{ id: "a1", title: "MyDIApplication", u: 4.4, v: 3.4, theme: "violet", attrs: [["service", "●"]] }, { id: "e1", title: "EmailServiceImpl", u: -6.6, v: 3.4, theme: "sand", attrs: [] }];
  S.s.links = [{ from: "o:a1.a:service", to: "o:e1" }];
  S.s.vars = [{ id: "app", label: "Consumer app", u: 4.4, v: 7.0, to: "a1" }];
  S.s.loose = [{ id: "inj", text: "injector = EmailServiceInjector", u: -1.2, v: 7.0, cls: "val" }];
  S.snap({ line: ["r_inj1", "r_get1"], note: "Main hanya meminta aplikasi siap pakai dari injector", marks: { "o:a1": "new", "o:e1": "new" }, dur: 2200 });
  S.s.out = [SENT("Email", MAIL)];
  S.snap({ line: "r_run1", note: "Email terkirim", tone: "done", flow: { path: ["v:app", "o:a1", "o:e1"] }, dur: 2000 });
  S.s.objects = [{ id: "a2", title: "MyDIApplication", u: 4.4, v: 3.4, theme: "violet", attrs: [["service", "●"]] }, { id: "s1", title: "SMSServiceImpl", u: -2.2, v: 3.4, theme: "warm", attrs: [] }];
  S.s.links = [{ from: "o:a2.a:service", to: "o:s1" }];
  S.s.vars = [{ id: "app", label: "Consumer app", u: 4.4, v: 7.0, to: "a2" }];
  S.s.loose = [{ id: "inj", text: "injector = SMSServiceInjector", u: -1.2, v: 7.0, cls: "val" }];
  S.snap({ line: ["r_inj2", "r_get2"], note: "Ganti injector → aplikasi yang sama, layanan berbeda", marks: { "o:a2": "new", "o:s1": "new" }, dur: 2300 });
  S.s.out.push(SENT("SMS", HP));
  S.snap({ line: "r_run2", note: "SMS terkirim. Class MyDIApplication tidak berubah satu huruf pun", tone: "done", flow: { path: ["v:app", "o:a2", "o:s1"] }, marks: { "c:DI": "ok" }, dur: 2500 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 9 — KASUS: WhatsApp
  S.s.code = "wa";
  S.s.classes = SVC().concat([impl("WA", "WhatsAppServiceImpl", "ok"), consumer(), diApp()]);
  S.s.svc = 3;
  S.s.objects = [{ id: "a3", title: "MyDIApplication", u: 4.4, v: 3.4, theme: "violet", attrs: [["service", "●"]] }, { id: "w1", title: "WhatsAppServiceImpl", u: 0.6, v: 3.4, theme: "ok", attrs: [] }];
  S.s.links = [{ from: "o:a3.a:service", to: "o:w1" }];
  S.s.vars = [{ id: "app", label: "Consumer app", u: 4.4, v: 7.0, to: "a3" }];
  S.s.loose = [{ id: "inj", text: "injector = WhatsAppServiceInjector", u: -1.2, v: 7.0, cls: "val" }];
  S.snap({ line: ["wa_cls", "jw_cls"], note: "WhatsApp: cukup 1 class layanan + 1 injector baru", marks: { "c:WA": "new", "o:w1": "new" }, dur: 2400 });
  S.s.out = [SENT("Email", MAIL), SENT("SMS", HP), SENT("WhatsApp", HP)];
  S.snap({ line: ["r_inj3", "r_get3", "r_run3"], note: "MyDIApplication tetap sama. Class lama diubah: 0", tone: "done", flow: { path: ["v:app", "o:a3", "o:w1"] }, marks: { "c:DI": "ok" }, dur: 2500 });
  steps.push(S.take());

  // 10 — KASUS: pengujian dengan mock
  S.s.code = "mock";
  S.s.classes = SVC().concat([{ id: "FK", title: "FakeMessageService", u: 0.6, v: -2.6, theme: "slate", impl: ["MS"], implLabel: false, members: [m("list", "dicatat: List", "attr"), m("send", "sendMessage() → catat")] }, consumer(), diApp()]);
  S.s.objects = [{ id: "fk", title: "FakeMessageService", u: 0.6, v: 3.4, theme: "slate", attrs: [["dicatat", "[ ]"]] }];
  S.s.links = [];
  S.s.vars = [{ id: "fake", label: "fake", u: 0.6, v: 7.0, to: "fk" }];
  S.s.loose = [];
  S.s.out = [];
  S.snap({ line: ["k_cls", "u_fake"], note: "Layanan palsu (mock): mencatat pesan, tidak mengirim apa pun", marks: { "c:FK": "new", "o:fk": "new" }, dur: 2300 });
  S.s.objects.push({ id: "a1", title: "MyDIApplication", u: 4.4, v: 3.4, theme: "violet", attrs: [["service", "●"]] });
  S.s.links = [{ from: "o:a1.a:service", to: "o:fk", label: "disuntikkan" }];
  S.s.vars.push({ id: "app", label: "Consumer app", u: 4.4, v: 7.0, to: "a1" });
  S.snap({ line: "u_app", note: "Pintu constructor yang dulu tertutup kini terbuka untuk versi palsu", marks: { "o:a1": "new" }, dur: 2200 });
  S.setAttr("fk", "dicatat", "[" + MAIL + "]");
  S.s.out = ["Pesan dicatat: 1 untuk " + MAIL, "TES LULUS"];
  S.snap({ line: ["u_run", "u_cek", "u_ok"], note: "Logika aplikasi teruji tanpa satu pun email sungguhan terkirim", tone: "done", flow: { path: ["v:app", "o:a1", "o:fk.a:dicatat"] }, marks: { "o:fk.a:dicatat": "chg" }, dur: 2700 });
  steps.push(S.take());

  // 11 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: ["d_ctor", "d_set"], note: "Konsumen hanya MEMAKAI layanan; injector yang MEMBUAT dan memasangnya", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "dependency-injection",
    renderer: "oop",
    lang: "java",
    title: "Dependency Injection",
    subtitle: "MyApplication membuat EmailService sendiri, sehingga sulit diganti, sulit ditambah, dan sulit diuji. Ubah agar layanan diberikan dari luar, dan Email, SMS, WhatsApp, bahkan layanan palsu tinggal ditukar.",
    minutes: 25,
    level: "Menengah",
    lo: "LO 3, LO 4",
    learn: [
      { text: "Mengenali hard-coded dependency (new di dalam class)", at: 0 },
      { text: "Tiga masalahnya: ganti layanan, tambah layanan, pengujian", at: 1 },
      { text: "Tiga langkah DI: interface layanan, konsumen, injector", at: 3 },
      { text: "Constructor injection dan class injector", at: 5 },
      { text: "Menguji aplikasi dengan layanan palsu (mock)", at: 9 }
    ],
    metrics: [
      { key: "hard", label: "new di dalam konsumen", icon: "⛓" },
      { key: "svc", label: "Layanan MessageService", icon: "✉" },
      { key: "edits", label: "Class lama diubah", icon: "✎" },
      { key: "sent", label: "Pesan terkirim", icon: "➜" }
    ],
    legend: [
      { color: "#14b8a6", label: "Interface layanan" },
      { color: "#8b5cf6", label: "Konsumen (aplikasi)" },
      { color: "#f5c542", label: "Implementasi layanan" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Hard-coded", title: "Aplikasi yang membuat layanannya sendiri",
        text: [
          "`EmailService` berisi logika mengirim email. `MyApplication` memakainya untuk mengirim pengumuman ke mahasiswa.",
          "Perhatikan baris `private EmailService email = new EmailService();`. MyApplication **membuat sendiri** layanannya. Ini disebut **hard-coded dependency**: ketergantungan yang dikunci mati di dalam kode. Program berjalan, tetapi masalahnya baru terasa saat ada perubahan."
        ],
        callout: { type: "ANALOGI", text: "Seperti rice cooker yang kabelnya disolder langsung ke stopkontak di dinding. Masih bisa menanak nasi, tetapi tidak bisa dipindah, tidak bisa dicolok ke genset, dan untuk dicek di bengkel harus membongkar tembok." },
        changed: [["+", "EmailService"], ["+", "MyApplication: new EmailService() di dalam"], ["+", "Output: Email sent to budi@binus.ac.id"]],
        frames: steps[0]
      },
      {
        kind: "KASUS", short: "Tambah SMS", title: "Masalah 1 & 2: ganti atau tambah layanan",
        text: [
          "Kampus ingin pengumuman juga dikirim lewat **SMS**. Karena layanan dibuat di dalam, satu-satunya cara adalah **membongkar MyApplication**: tambah field `sms`, tambah method `processSMS()`.",
          "Setiap ada layanan baru (WhatsApp, Telegram, …) MyApplication harus diubah lagi dan makin membengkak. Ini dua masalah pertama di slide: sulit mengganti layanan, dan sulit menambah fitur pesan baru."
        ],
        changed: [["+", "SMSService"], ["~", "MyApplication diubah (field + method baru)"], ["~", "new di dalam konsumen 1 → 2"]],
        frames: steps[1]
      },
      {
        kind: "KASUS", short: "Sulit diuji", title: "Masalah 3: tidak bisa diuji dengan versi palsu",
        text: [
          "Saat menguji MyApplication, kita tidak mau ratusan email sungguhan terkirim ke mahasiswa. Idenya: pakai `FakeEmailService` yang tidak mengirim apa-apa.",
          "Tetapi MyApplication **tidak punya pintu masuk** untuk menerima layanan lain. `new MyApplication(new FakeEmailService())` ditolak compiler: *constructor MyApplication in class MyApplication cannot be applied to given types*. Slide menyebut ini: objek tidak bisa di-*mock* dalam pengujian."
        ],
        changed: [["+", "FakeEmailService (untuk pengujian)"], ["+", "Error kompilasi: constructor cannot be applied"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Interface layanan", title: "Langkah 1: kontrak layanan",
        text: [
          "**Dependency Injection (DI)**: objek *menerima* objek lain yang ia butuhkan dari luar, bukan membuatnya sendiri. Slide memberi tiga langkah. Langkah pertama: layanan dirancang dengan **interface**.",
          "`MessageService` hanya berjanji punya `sendMessage(msg, rec)`. `EmailServiceImpl` dan `SMSServiceImpl` mengisi janji itu dengan caranya masing-masing."
        ],
        callout: { type: "IDE KUNCI", text: "Bergantunglah pada interface (apa yang bisa dilakukan), bukan pada class konkret (bagaimana caranya)." },
        changed: [["+", "interface MessageService"], ["+", "EmailServiceImpl, SMSServiceImpl"], ["~", "new di dalam konsumen 1 → 0"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Konsumen", title: "Langkah 2: konsumen menerima dari luar",
        text: [
          "`MyDIApplication` (si **konsumen**) menyimpan field bertipe **interface**: `private MessageService service;`.",
          "Field itu diisi lewat **constructor**: `public MyDIApplication(MessageService svc) { this.service = svc; }`. Tidak ada lagi `new` layanan di dalam. Cara ini disebut **constructor injection**. Interface `Consumer` sebenarnya opsional, slide memakainya sebagai contoh."
        ],
        callout: { type: "ANALOGI", text: "Sekarang rice cooker punya colokan. Ia tidak peduli listriknya dari PLN, genset, atau panel surya, asal bentuk colokannya cocok (interface MessageService)." },
        changed: [["+", "interface Consumer"], ["+", "MyDIApplication(MessageService svc)"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "Suntik", title: "Menyuntikkan layanan",
        text: [
          "Cara paling sederhana: buat layanannya **di luar**, lalu berikan ke constructor: `new MyDIApplication(new EmailServiceImpl())`.",
          "Saat `processMessages()` dipanggil, MyDIApplication memanggil `service.sendMessage()`. Ia tidak tahu, dan tidak perlu tahu, bahwa yang bekerja adalah EmailServiceImpl. (Langkah ini tambahan untuk memperjelas, belum memakai injector.)"
        ],
        changed: [["+", "Objek EmailServiceImpl dibuat di luar"], ["+", "Output: Email sent to budi@binus.ac.id"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "Injector", title: "Langkah 3: class injector",
        text: [
          "Agar `main` tidak perlu tahu cara merakit, slide memakai **injector**: interface `MessageServiceInjector` dengan method `getConsumer()`.",
          "`EmailServiceInjector` mengembalikan `new MyDIApplication(new EmailServiceImpl())`, `SMSServiceInjector` mengembalikan `new MyDIApplication(new SMSServiceImpl())`. Sekarang **satu-satunya tempat** layanan dibuat adalah di injector."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Di proyek nyata, peran injector biasanya diambil alih framework seperti Spring atau Jakarta CDI. Prinsipnya sama dengan injector buatan tangan ini." },
        changed: [["+", "interface MessageServiceInjector"], ["+", "EmailServiceInjector, SMSServiceInjector"]],
        frames: steps[6]
      },
      {
        kind: "SOLUSI", short: "Jalankan", title: "MyMessageDITest: email lalu SMS",
        text: [
          "`main` cukup memilih injector, meminta `getConsumer()`, lalu memanggil `processMessages()`. Dengan `EmailServiceInjector` pesan pergi lewat email, dengan `SMSServiceInjector` lewat SMS.",
          "Class aplikasi hanya **memakai** layanan, injector yang **membuatnya**. Slide menyebut ini *separation of concerns* (pemisahan tanggung jawab)."
        ],
        changed: [["+", "Output: Email sent to budi@binus.ac.id"], ["+", "Output: SMS sent to 081234567890"], ["~", "Class lama diubah: 0"]],
        frames: steps[7]
      },
      {
        kind: "KASUS", short: "WhatsApp", title: "Kasus: menambah WhatsApp",
        text: [
          "Kampus menambah WhatsApp. Cukup tulis `WhatsAppServiceImpl` dan `WhatsAppServiceInjector`. **MyDIApplication tidak disentuh.**",
          "Bandingkan dengan langkah 2: dulu menambah SMS berarti membongkar MyApplication. Slide memakai contoh Facebook messaging; idenya sama: cukup class layanan dan class injector baru."
        ],
        changed: [["+", "WhatsAppServiceImpl, WhatsAppServiceInjector"], ["~", "Layanan MessageService 2 → 3"], ["~", "Pesan terkirim 2 → 3"]],
        frames: steps[8]
      },
      {
        kind: "KASUS", short: "Mock", title: "Kasus: menguji dengan layanan palsu",
        text: [
          "Masalah 3 terjawab. `FakeMessageService` juga implements MessageService, tetapi hanya **mencatat** penerima ke sebuah list, tidak mengirim apa pun.",
          "Suntikkan ke `new MyDIApplication(fake)`, panggil `processMessages()`, lalu periksa catatannya. Hasilnya `TES LULUS` dengan **0 pesan sungguhan** terkirim. Pintu constructor yang ditolak di langkah 3 kini terbuka."
        ],
        changed: [["+", "FakeMessageService (mock)"], ["+", "Output: TES LULUS"], ["~", "Pesan terkirim sungguhan: 0"]],
        frames: steps[9]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Dependency injection memisahkan siapa yang memakai layanan dari siapa yang membuatnya."],
        bullets: [
          "Hard-coded dependency: class membuat sendiri objek yang ia butuhkan dengan new.",
          "Akibatnya sulit mengganti layanan, sulit menambah layanan, dan sulit diuji.",
          "Langkah DI: layanan berupa interface → konsumen menerima lewat constructor → injector merakit.",
          "Layanan baru cukup class layanan + injector baru; konsumen tidak berubah.",
          "Bonus: layanan palsu (mock) bisa disuntikkan untuk pengujian."
        ],
        quiz: [
          { q: "Baris mana yang menandakan hard-coded dependency?", options: ["private MessageService service;", "private EmailService email = new EmailService();", "this.service = svc;", "Consumer app = injector.getConsumer();"], answer: 1, why: "Class membuat sendiri layanan konkretnya dengan new." },
          { q: "Di versi DI, di mana objek EmailServiceImpl dibuat?", options: ["Di dalam MyDIApplication", "Di dalam MessageService", "Di dalam EmailServiceInjector", "Di dalam Consumer"], answer: 2, why: "Injector yang merakit: new MyDIApplication(new EmailServiceImpl())." },
          { q: "Kampus menambah Telegram. Class mana yang TIDAK perlu diubah?", options: ["MyDIApplication", "Tidak ada, semua harus diubah", "MessageService harus ditulis ulang", "Semua injector lama dihapus"], answer: 0, why: "Cukup TelegramServiceImpl dan TelegramServiceInjector baru." }
        ],
        changed: [],
        frames: steps[10]
      }
    ],
    next: "Pelajaran berikutnya: **Studi Kasus Notifikasi Nilai**, yaitu ISP dan DI dipakai bersama dalam satu sistem."
  });
})();
