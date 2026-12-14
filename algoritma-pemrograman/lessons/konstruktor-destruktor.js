/* Pelajaran: Objek, Konstruktor & Destruktor (Modul 07 · Teori 13 · LO 2)
 * Mengikuti slide Session 13 "Object-Oriented Programming": Introduction to OOP, Class and Object, contoh class
 * "a man" dan objek Bernard (19 tahun, 170 cm, 70 kg, rambut hitam keriting; eat, walk, play, sleep), tiga langkah
 * membuat objek, Constructor (__new__), Destructor (__del__), dan Method.
 * Isi print di dalam method adalah ilustrasi. Semua output dicocokkan dengan menjalankan programnya di Python 3.13.
 */
(function () {
  const MAN = { u: -3.6, v: 0 }, OB = { u: 2.4, v: 0 };
  const M = {
    init: { id: "init", label: "__init__(self, name, age, …)", kind: "method" },
    name: { id: "name", label: "self.name", kind: "attr" },
    age: { id: "age", label: "self.age", kind: "attr" },
    height: { id: "height", label: "self.height", kind: "attr" },
    weight: { id: "weight", label: "self.weight", kind: "attr" },
    hair: { id: "hair", label: "self.hair", kind: "attr" },
    eat: { id: "eat", label: "eat(self)", kind: "method" },
    walk: { id: "walk", label: "walk(self)", kind: "method" },
    play: { id: "play", label: "play(self)", kind: "method" },
    sleep: { id: "sleep", label: "sleep(self)", kind: "method" },
    nw: { id: "new", label: "__new__(cls, *args)", kind: "method" },
    del: { id: "del", label: "__del__(self)", kind: "method" }
  };
  const BASE = [M.init, M.name, M.age, M.height, M.weight, M.hair, M.eat, M.walk, M.play, M.sleep];

  // ---------- kode ----------
  const NEW = [
    ["+new", "    def __new__(cls, *args):"],
    ["+new2", "        instance = super(Man, cls).__new__(cls)"],
    ["+newp", "        print(\"__new__: objek baru dibuat\")"],
    ["+new3", "        return instance"],
    ["", ""]
  ];
  const INIT = (withPrint) => [
    ["init", "    def __init__(self, name, age, height, weight, hair):"],
    ...(withPrint ? [["+initp", "        print(\"__init__: mengisi data\", name)"]] : []),
    ["sname", "        self.name = name"],
    ["sage", "        self.age = age"],
    ["sheight", "        self.height = height"],
    ["sweight", "        self.weight = weight"],
    ["shair", "        self.hair = hair"],
    ["", ""]
  ];
  const METHODS = [
    ["eat", "    def eat(self):"],
    ["eatp", "        print(self.name, \"is eating\")"],
    ["", ""],
    ["walk", "    def walk(self):"],
    ["", "        print(self.name, \"is walking\")"],
    ["", ""],
    ["play", "    def play(self):"],
    ["", "        print(self.name, \"is playing\")"],
    ["", ""],
    ["sleep", "    def sleep(self):"],
    ["sleepp", "        print(self.name, \"is sleeping\")"]
  ];
  const DEL = [
    ["", ""],
    ["+del", "    def __del__(self):"],
    ["+delp", "        print(\"__del__:\", self.name, \"dihapus dari memori\")"]
  ];
  const MAKE = ["mk", "bernard = Man(\"Bernard\", 19, 170, 70, \"black curly\")"];
  const CODE = {
    cls: [["cls", "class Man:"], ...INIT(false), ...METHODS],
    obj: [["cls", "class Man:"], ...INIT(false), ...METHODS, ["", ""], ["", ""], ["+mk", MAKE[1]], ["+c1", "bernard.eat()"], ["+c2", "bernard.sleep()"]],
    new: [["cls", "class Man:"], ...NEW, ...INIT(true), ...METHODS, ["", ""], ["", ""], MAKE, ["c1", "bernard.eat()"]],
    del: [["cls", "class Man:"], ...NEW.map(([i, t]) => [i.replace("+", ""), t]), ["init", INIT(true)[0][1]], ["initp", INIT(true)[1][1]], ...INIT(false).slice(1),
      ...METHODS, ...DEL, ["", ""], ["", ""], MAKE, ["c1", "bernard.eat()"], ["+d1", "del bernard"], ["+d2", "print(\"selesai\")"]],
    refs: [["cls", "class Man:"], ["", "    # ... __new__, __init__, eat, sleep, __del__ seperti sebelumnya"], ["", ""], MAKE, ["c1", "bernard.eat()"],
      ["+r1", "b2 = bernard"], ["+r2", "del bernard"], ["+r3", "print(\"bernard dihapus, b2 masih menunjuk objek\")"], ["+r4", "del b2"], ["+r5", "print(\"selesai\")"]]
  };

  // ---------- metrik ----------
  const metricsOf = (f) => ({
    objs: (f.objects || []).length,
    refs: (f.vars || []).length,
    attrs: (f.objects || []).reduce((n, o) => n + o.attrs.length, 0),
    outs: (f.out || []).length
  });
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], out: [], code: "cls" }, metricsOf);
  const steps = [];
  const man = (members) => ({ id: "Man", ...MAN, theme: "blue", members });
  const ATTRS = [["name", "'Bernard'"], ["age", "19"], ["height", "170"], ["weight", "70"], ["hair", "'black curly'"]];
  const obj = (attrs, theme) => ({ id: "b", title: "objek Man", ...OB, theme: theme || "teal", attrs });

  // 1 — MASALAH: class = cetakan (slide 6–10)
  S.s.classes = [man(BASE)];
  S.snap({ line: "cls", note: "Class Man: cetakan untuk \"seorang manusia\" (contoh slide)", marks: { "c:Man": "new" }, dur: 2000 });
  S.snap({ line: ["sname", "sage", "sheight", "sweight", "shair"], note: "Properties: nama, umur, tinggi, berat, jenis rambut", marks: { "c:Man.m:name": "hl", "c:Man.m:age": "hl", "c:Man.m:height": "hl", "c:Man.m:weight": "hl", "c:Man.m:hair": "hl" }, dur: 2200 });
  S.snap({ line: ["eat", "walk", "play", "sleep"], note: "Behavior (method): makan, jalan, bermain, tidur", marks: { "c:Man.m:eat": "hl", "c:Man.m:walk": "hl", "c:Man.m:play": "hl", "c:Man.m:sleep": "hl" }, dur: 2200 });
  steps.push(S.take());

  // 2 — TEKNIK: tiga langkah membuat objek (slide 11)
  S.s.code = "obj";
  S.s.vars = [{ id: "bernard", label: "bernard", u: 2.4, v: 4.2 }];
  S.snap({ line: "mk", note: "1. Declaration: sebuah nama variabel, bernard", marks: { "v:bernard": "new" }, dur: 1800 });
  S.s.objects = [obj([])];
  S.s.vars[0].to = "b";
  S.snap({ line: "mk", note: "2. Instantiation: objek baru dibuat dari class Man", flow: { path: ["c:Man", "o:b"] }, marks: { "o:b": "new" }, dur: 2000 });
  ATTRS.forEach((a, i) => {
    S.s.objects = [obj(ATTRS.slice(0, i + 1))];
    S.snap({ line: ["init", ["sname", "sage", "sheight", "sweight", "shair"][i]], note: i === 0 ? "3. Initialization: __init__ mengisi atribut objek" : "self." + a[0] + " = " + a[1], marks: { ["o:b.a:" + a[0]]: "new" }, dur: i === 0 ? 1800 : 900 });
  });
  steps.push(S.take());

  // 3 — TEKNIK: method (slide 15)
  S.s.out = ["Bernard is eating"];
  S.snap({ line: ["c1", "eatp"], note: "bernard.eat(): objek menjalankan perilakunya", tone: "done", flow: { path: ["v:bernard", "o:b", "c:Man.m:eat"] }, marks: { "c:Man.m:eat": "hl" }, dur: 2100 });
  S.s.out.push("Bernard is sleeping");
  S.snap({ line: ["c2", "sleepp"], note: "bernard.sleep(): method yang sama dipakai semua objek Man", tone: "done", flow: { path: ["v:bernard", "o:b", "c:Man.m:sleep"] }, marks: { "c:Man.m:sleep": "hl" }, dur: 2100 });
  steps.push(S.take());

  // 4 — TEKNIK: konstruktor __new__ (slide 12)
  S.s.code = "new";
  S.s.classes = [man([M.nw, ...BASE])];
  S.s.objects = [];
  S.s.vars = [];
  S.s.out = [];
  S.snap({ line: ["new", "new2", "new3"], note: "Konstruktor di slide: __new__ membuat instance lalu mengembalikannya", marks: { "c:Man.m:new": "new" }, dur: 2400 });
  S.s.objects = [obj([], "slate")];
  S.s.out = ["__new__: objek baru dibuat"];
  S.snap({ line: ["mk", "newp"], note: "Langkah pertama: __new__ dipanggil, objek kosong lahir", flow: { path: ["c:Man.m:new", "o:b"] }, marks: { "o:b": "new" }, dur: 2200 });
  S.s.objects = [obj(ATTRS)];
  S.s.vars = [{ id: "bernard", label: "bernard", u: 2.4, v: 4.2, to: "b" }];
  S.s.out.push("__init__: mengisi data Bernard");
  S.snap({ line: ["initp", "sname"], note: "Lalu __init__ dipanggil untuk mengisi atributnya", flow: { path: ["c:Man.m:init", "o:b"] }, marks: { "c:Man.m:init": "hl" }, dur: 2200 });
  S.s.out.push("Bernard is eating");
  S.snap({ line: "c1", note: "Objek siap dipakai", tone: "done", flow: { path: ["v:bernard", "o:b", "c:Man.m:eat"] }, dur: 1800 });
  steps.push(S.take());

  // 5 — TEKNIK: destruktor __del__ (slide 13)
  S.s.code = "del";
  S.s.classes = [man([M.nw, ...BASE, M.del])];
  S.snap({ line: ["del", "delp"], note: "Destruktor: __del__ dipanggil saat objek dihapus", marks: { "c:Man.m:del": "new" }, dur: 2100 });
  S.s.vars = [];
  S.s.objects = [obj(ATTRS, "rose")];
  S.s.out.push("__del__: Bernard dihapus dari memori");
  S.snap({ line: ["d1", "delp"], note: "del bernard: tidak ada lagi yang menunjuk objek → __del__ jalan", tone: "alert", flow: { path: ["c:Man.m:del", "o:b"] }, marks: { "o:b": "err" }, dur: 2400 });
  S.s.objects = [];
  S.s.out.push("selesai");
  S.snap({ line: "d2", note: "Garbage collector Python membersihkan memorinya otomatis", tone: "done", dur: 1800 });
  steps.push(S.take());

  // 6 — KASUS: dua referensi
  S.s.code = "refs";
  S.s.objects = [obj(ATTRS)];
  S.s.vars = [{ id: "bernard", label: "bernard", u: 1.0, v: 4.2, to: "b" }];
  S.s.out = ["__new__: objek baru dibuat", "__init__: mengisi data Bernard", "Bernard is eating"];
  S.snap({ line: ["mk", "c1"], note: "Objek dibuat ulang", dur: 1600 });
  S.s.vars.push({ id: "b2", label: "b2", u: 3.8, v: 4.2, to: "b" });
  S.snap({ line: "r1", note: "b2 = bernard: BUKAN salinan, dua nama menunjuk objek yang sama", marks: { "v:b2": "new" }, dur: 2300 });
  S.s.vars = [{ id: "b2", label: "b2", u: 3.8, v: 4.2, to: "b" }];
  S.s.out.push("bernard dihapus, b2 masih menunjuk objek");
  S.snap({ line: ["r2", "r3"], note: "del bernard: hanya NAMANYA yang dihapus. __del__ belum dipanggil", tone: "alert", marks: { "o:b": "hl" }, dur: 2600 });
  S.s.vars = [];
  S.s.objects = [obj(ATTRS, "rose")];
  S.s.out.push("__del__: Bernard dihapus dari memori");
  S.snap({ line: "r4", note: "del b2: referensi terakhir hilang → sekarang __del__ dipanggil", tone: "alert", marks: { "o:b": "err" }, dur: 2400 });
  S.s.objects = [];
  S.s.out.push("selesai");
  S.snap({ line: "r5", note: "Destruktor jalan saat SEMUA referensi ke objek sudah hilang", tone: "done", dur: 1900 });
  steps.push(S.take());

  // 7 — RANGKUMAN
  S.s.code = "del";
  S.s.objects = [obj(ATTRS)];
  S.s.vars = [{ id: "bernard", label: "bernard", u: 2.4, v: 4.2, to: "b" }];
  S.s.out = [];
  S.snap({ line: ["new", "init", "del"], note: "__new__ membuat, __init__ mengisi, __del__ membersihkan", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "konstruktor-destruktor",
    renderer: "oop",
    title: "Objek, Konstruktor & Destruktor",
    subtitle: "Class Man dan objek Bernard dari slide: bagaimana sebuah objek dibuat (__new__), diisi (__init__), dipakai (method), lalu dihapus (__del__).",
    minutes: 15,
    level: "Pemula",
    lo: "LO 2",
    learn: [
      { text: "Pengertian OOP, class, dan objek", at: 0 },
      { text: "Tiga langkah membuat objek", at: 1 },
      { text: "Method sebagai perilaku objek", at: 2 },
      { text: "Konstruktor __new__ dan __init__", at: 3 },
      { text: "Destruktor __del__ dan referensi", at: 4 }
    ],
    metrics: [
      { key: "objs", label: "Objek di memori", icon: "◆" },
      { key: "refs", label: "Nama yang menunjuk", icon: "→" },
      { key: "attrs", label: "Atribut terisi", icon: "≡" },
      { key: "outs", label: "Baris output", icon: "›" }
    ],
    legend: [
      { color: "#3b82f6", label: "Class (cetakan)" },
      { color: "#14b8a6", label: "Objek" },
      { color: "#fb7185", label: "Objek dihapus" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Class & objek", title: "Class: cetakan dari dunia nyata",
        text: [
          "**Object Oriented Programming (OOP)** adalah teknik membuat program berorientasi objek. Objek mewakili entitas di dunia nyata yang bisa dikenali dengan jelas, misalnya mahasiswa, mobil, atau meja. Semua data dan fungsi dibungkus di dalam class dan objek.",
          "Objek punya **properties** (yang mencirikannya) dan **behavior** (aksi yang bisa ia lakukan). Contoh class di slide: seorang manusia yang punya nama, umur, tinggi, berat, dan jenis rambut, serta bisa makan, berjalan, bermain, dan tidur. **Class** adalah *template* atau *blueprint*-nya."
        ],
        callout: { type: "ANALOGI", text: "Class seperti formulir data mahasiswa yang masih kosong: kolomnya sudah ada (nama, umur, …), tetapi belum milik siapa-siapa. Objek adalah formulir yang sudah diisi data seseorang." },
        changed: [["+", "class Man: 5 properties, 4 method"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "3 langkah", title: "Tiga langkah membuat objek",
        text: [
          "Slide menyebut tiga langkah membuat objek dari class: **Declaration** (sebuah nama variabel), **Instantiation** (objek dibuat), dan **Initialization** (objek diisi lewat konstruktor).",
          "Di Python ketiganya terjadi dalam satu baris: `bernard = Man(\"Bernard\", 19, 170, 70, \"black curly\")`. Slide memakai kata kunci `new` dari Java; Python tidak punya kata kunci itu, cukup memanggil nama class seperti fungsi. Hasilnya objek Bernard: 19 tahun, 170 cm, 70 kg, rambut hitam keriting."
        ],
        changed: [["+", "variabel bernard"], ["+", "objek Man"], ["~", "Atribut terisi 0 → 5"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Method", title: "Method: kemampuan objek",
        text: [
          "**Method** adalah kemampuan objek. Semua proses kerja dan perilaku objek dituliskan sebagai method, misalnya orang bisa bicara, berjalan, makan, tidur, dan beristirahat.",
          "Method dipanggil dengan titik: `bernard.eat()`. Python mencari `eat` di class Man dan menjalankannya dengan `self` = objek Bernard."
        ],
        changed: [["+", "Output: Bernard is eating"], ["+", "Output: Bernard is sleeping"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Konstruktor", title: "Konstruktor: __new__ dan __init__",
        text: [
          "**Konstruktor** dipanggil untuk membuat objek dari *blueprint* class. Contoh kode di slide memakai `__new__(cls, …)`: `instance = super(ClassName, cls).__new__(cls)` lalu `return instance`.",
          "Di Python, `__new__` **membuat** objek kosong (instantiation), lalu `__init__` **mengisi** atributnya (initialization). Output menunjukkan urutannya: `__new__` dulu, baru `__init__`. Dalam praktik sehari-hari, kita biasanya cukup menulis `__init__`."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "`*args` menampung semua argumen (\"Bernard\", 19, …) agar __new__ bisa menerima argumen yang sama dengan __init__ tanpa memakainya." },
        changed: [["+", "__new__(cls, *args)"], ["+", "Output: __new__ lalu __init__"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Destruktor", title: "Destruktor: __del__",
        text: [
          "**Destruktor** dipanggil saat objek dihancurkan. Di Python method-nya bernama `__del__()`, dan dipanggil ketika **semua referensi ke objek sudah dihapus**, yaitu saat objek dibersihkan oleh *garbage collector*.",
          "Menurut slide, Python tidak terlalu membutuhkan destruktor seperti C++, karena *garbage collector* mengelola memori secara otomatis."
        ],
        callout: { type: "ANALOGI", text: "Seperti petugas kebersihan kelas: kursi baru dibereskan setelah tidak ada lagi mahasiswa yang memakainya." },
        changed: [["+", "__del__(self)"], ["-", "objek Bernard"], ["+", "Output: __del__: Bernard dihapus"]],
        frames: steps[4]
      },
      {
        kind: "KASUS", short: "2 referensi", title: "Kasus: dua nama, satu objek",
        text: [
          "`b2 = bernard` tidak menyalin objek; sekarang ada **dua nama** yang menunjuk objek yang sama.",
          "`del bernard` hanya menghapus nama `bernard`. Objeknya masih dipakai `b2`, jadi `__del__` **belum** dipanggil. Baru setelah `del b2`, referensi terakhir hilang dan destruktor berjalan, sesuai kalimat slide: *dipanggil ketika semua referensi ke objek sudah dihapus*."
        ],
        changed: [["+", "b2 = bernard"], ["~", "__del__ baru jalan setelah del b2"]],
        frames: steps[5]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Sebuah objek lahir dari class, diisi, dipakai, lalu dibersihkan saat tidak ada lagi yang memakainya."],
        bullets: [
          "Class = template; objek = instance dari class, punya properties dan behavior.",
          "Tiga langkah: declaration, instantiation, initialization.",
          "Konstruktor: __new__ membuat objek, __init__ mengisinya.",
          "Method = kemampuan objek, dipanggil dengan objek.method().",
          "Destruktor __del__ dipanggil saat semua referensi ke objek sudah hilang."
        ],
        quiz: [
          { q: "Pada bernard = Man(\"Bernard\", 19, 170, 70, \"black curly\"), mana yang dipanggil lebih dulu?", options: ["__init__", "__new__", "__del__", "eat"], answer: 1, why: "__new__ membuat objek, lalu __init__ mengisinya." },
          { q: "b2 = bernard; del bernard. Apakah __del__ sudah dipanggil?", options: ["Ya", "Belum, karena b2 masih menunjuk objek", "Error", "Ya, dua kali"], answer: 1, why: "Destruktor menunggu semua referensi hilang." },
          { q: "\"Bernard, 19 tahun, 170 cm\" adalah contoh…", options: ["Class", "Objek", "Method", "Destruktor"], answer: 1, why: "Objek adalah representasi konkret dari class." }
        ],
        changed: [],
        frames: steps[6]
      }
    ],
    next: "Pelajaran berikutnya: **Enkapsulasi**, yaitu melindungi data objek agar hanya bisa diubah lewat method."
  });
})();
