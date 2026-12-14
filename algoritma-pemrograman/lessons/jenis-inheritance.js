/* Pelajaran: Jenis-Jenis Inheritance (Modul 07 · Teori 13 · LO 2)
 * Mengikuti slide Session 13: "Inheritance", "Inheritance example" (GeometricObject sebagai superclass, Circle dan
 * Rectangle sebagai subclass), dan "Python Inheritance" (manfaat, sifat transitif, single, multilevel, hierarchical,
 * multiple). Isi class (color, describe, radius, width, height) serta Square dan Drawable adalah ilustrasi.
 * Semua output dicocokkan dengan menjalankan programnya di Python 3.13.
 */
(function () {
  const P = { GO: { u: -1.0, v: -5.0 }, CI: { u: -5.0, v: -0.4 }, RE: { u: 3.0, v: -0.4 }, SQ: { u: 3.0, v: 4.4 }, DR: { u: -8.6, v: -5.0 } };
  const m = (id, label, kind) => ({ id, label, kind: kind || "method" });

  // ---------- kode ----------
  const GO = [
    ["go", "class GeometricObject:"],
    ["goi", "    def __init__(self, color):"],
    ["goc", "        self.color = color"],
    ["", ""],
    ["god", "    def describe(self):"],
    ["godp", "        print(\"Bangun berwarna\", self.color)"],
    ["", ""],
    ["", ""]
  ];
  const DR = [
    ["dr", "class Drawable:"],
    ["drd", "    def draw(self):"],
    ["drp", "        print(\"Menggambar\", type(self).__name__)"],
    ["", ""],
    ["", ""]
  ];
  const CI = (bases) => [
    ["ci", "class Circle(" + bases + "):"],
    ["cii", "    def __init__(self, color, radius):"],
    ["cis", "        super().__init__(color)"],
    ["cir", "        self.radius = radius"],
    ["", ""],
    ["", ""]
  ];
  const RE = [
    ["re", "class Rectangle(GeometricObject):"],
    ["rei", "    def __init__(self, color, width, height):"],
    ["res", "        super().__init__(color)"],
    ["rew", "        self.width = width"],
    ["reh", "        self.height = height"],
    ["", ""],
    ["", ""]
  ];
  const SQ = [
    ["sq", "class Square(Rectangle):"],
    ["sqi", "    def __init__(self, color, side):"],
    ["sqs", "        super().__init__(color, side, side)"],
    ["", ""],
    ["", ""]
  ];
  const mark = (rows) => rows.map(([id, t]) => [id ? "+" + id : "", t]);
  const CODE = {
    dup: [
      ["d1", "class Circle:"],
      ["d1i", "    def __init__(self, color, radius):"],
      ["d1c", "        self.color = color"],
      ["", "        self.radius = radius"],
      ["d1d", "    def describe(self):"],
      ["d1p", "        print(\"Bangun berwarna\", self.color)"],
      ["", ""],
      ["d2", "class Rectangle:"],
      ["d2i", "    def __init__(self, color, width, height):"],
      ["d2c", "        self.color = color"],
      ["", "        self.width = width"],
      ["", "        self.height = height"],
      ["d2d", "    def describe(self):"],
      ["d2p", "        print(\"Bangun berwarna\", self.color)"]
    ],
    single: [...mark(GO), ...mark(CI("GeometricObject")), ["mk", "c = Circle(\"merah\", 7)"], ["c1", "c.describe()"]],
    hier: [...GO, ...CI("GeometricObject"), ...mark(RE), ["mk", "c = Circle(\"merah\", 7)"], ["c1", "c.describe()"], ["+mk2", "r = Rectangle(\"hijau\", 5, 3)"], ["+c2", "r.describe()"]],
    multi: [...GO, ...CI("GeometricObject"), ...RE, ...mark(SQ), ["+mk", "s = Square(\"biru\", 4)"], ["+c1", "s.describe()"], ["+c2", "print(s.width, s.height)"], ["+c3", "print(isinstance(s, GeometricObject))"]],
    mult: [...GO, ...mark(DR), ["+ci", "class Circle(GeometricObject, Drawable):"], ...CI("").slice(1), ["mk", "c = Circle(\"merah\", 7)"], ["c1", "c.describe()"], ["+c2", "c.draw()"]]
  };

  // ---------- panggung ----------
  const go = () => ({ id: "GO", title: "GeometricObject", ...P.GO, theme: "blue", members: [m("init", "__init__(self, color)"), m("color", "self.color", "attr"), m("describe", "describe(self)")] });
  const ci = (p2) => ({ id: "CI", title: "Circle", ...P.CI, theme: "teal", parent: "GO", parent2: p2, members: [m("init", "__init__(self, color, radius)"), m("radius", "self.radius", "attr")] });
  const re = () => ({ id: "RE", title: "Rectangle", ...P.RE, theme: "sand", parent: "GO", members: [m("init", "__init__(self, color, width, height)"), m("width", "self.width", "attr"), m("height", "self.height", "attr")] });
  const sq = () => ({ id: "SQ", title: "Square", ...P.SQ, theme: "violet", parent: "RE", members: [m("init", "__init__(self, color, side)")] });
  const dr = () => ({ id: "DR", title: "Drawable", ...P.DR, theme: "rose", members: [m("draw", "draw(self)")] });

  const metricsOf = (f) => ({
    cls: (f.classes || []).length,
    dup: f.dup,
    sub: (f.classes || []).filter((c) => c.parent).length
  });
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], out: [], code: "dup", dup: 0 }, metricsOf);
  const steps = [];

  // 1 — MASALAH: kode kembar
  S.s.classes = [
    { id: "CI", title: "Circle", ...P.CI, theme: "teal", members: [m("init", "__init__(self, color, radius)"), m("color", "self.color", "attr"), m("radius", "self.radius", "attr"), m("describe", "describe(self)")] },
    { id: "RE", title: "Rectangle", ...P.RE, theme: "sand", members: [m("init", "__init__(self, color, width, height)"), m("color", "self.color", "attr"), m("width", "self.width", "attr"), m("height", "self.height", "attr"), m("describe", "describe(self)")] }
  ];
  S.snap({ line: ["d1", "d2"], note: "Lingkaran dan persegi panjang ditulis terpisah", marks: { "c:CI": "new", "c:RE": "new" }, dur: 1900 });
  S.s.dup = 2;
  S.snap({ line: ["d1c", "d1d", "d1p", "d2c", "d2d", "d2p"], note: "color dan describe() ditulis dua kali: redundan", tone: "alert", marks: { "c:CI.m:color": "err", "c:CI.m:describe": "err", "c:RE.m:color": "err", "c:RE.m:describe": "err" }, dur: 2500 });
  steps.push(S.take());

  // 2 — TEKNIK: single inheritance
  S.s.code = "single";
  S.s.dup = 0;
  S.s.classes = [go(), ci()];
  S.snap({ line: ["go", "goc", "god"], note: "Bagian yang sama dipindah ke class umum: GeometricObject (superclass)", marks: { "c:GO": "new" }, dur: 2300 });
  S.snap({ line: ["ci", "cis"], note: "Single inheritance: Circle mewarisi dari SATU induk", marks: { "c:CI": "new" }, dur: 2200 });
  S.s.objects = [{ id: "c", title: "objek Circle", u: -5.0, v: 4.4, theme: "teal", attrs: [["color", "'merah'"], ["radius", "7"]] }];
  S.s.vars = [{ id: "c", label: "c", u: -8.0, v: 4.4, to: "c" }];
  S.snap({ line: ["mk", "cis"], note: "super().__init__(color) mengisi atribut milik induk", marks: { "o:c": "new" }, dur: 2000 });
  S.s.out = ["Bangun berwarna merah"];
  S.snap({ line: ["c1", "godp"], note: "c.describe(): tidak ada di Circle, ditemukan di GeometricObject", tone: "done", flow: { path: ["v:c", "o:c", "c:CI", "c:GO.m:describe"] }, marks: { "c:GO.m:describe": "hl" }, dur: 2400 });
  steps.push(S.take());

  // 3 — TEKNIK: hierarchical (slide 21)
  S.s.code = "hier";
  S.s.objects = []; S.s.vars = [];
  S.s.classes = [go(), ci(), re()];
  S.snap({ line: ["re", "res"], note: "Hierarchical: Circle DAN Rectangle mewarisi dari induk yang sama", marks: { "c:RE": "new" }, dur: 2400 });
  S.s.out = ["Bangun berwarna merah", "Bangun berwarna hijau"];
  S.snap({ line: ["c2", "godp"], note: "Persis diagram slide: satu superclass, dua subclass", tone: "done", flow: { path: ["c:RE", "c:GO.m:describe"] }, marks: { "c:GO": "hl" }, dur: 2400 });
  steps.push(S.take());

  // 4 — TEKNIK: multilevel + transitif
  S.s.code = "multi";
  S.s.out = [];
  S.s.classes = [go(), ci(), re(), sq()];
  S.snap({ line: ["sq", "sqs"], note: "Multilevel: Square mewarisi Rectangle, yang mewarisi GeometricObject", marks: { "c:SQ": "new" }, dur: 2400 });
  S.s.out = ["Bangun berwarna biru"];
  S.snap({ line: ["c1", "godp"], note: "s.describe(): dicari naik dua tingkat sampai GeometricObject", tone: "done", flow: { path: ["c:SQ", "c:RE", "c:GO.m:describe"] }, marks: { "c:GO.m:describe": "hl" }, dur: 2400 });
  S.s.out.push("4 4", "True");
  S.snap({ line: ["c2", "c3"], note: "Transitif: Square otomatis juga keturunan GeometricObject", tone: "done", marks: { "c:SQ": "ok", "c:GO": "ok" }, dur: 2300 });
  steps.push(S.take());

  // 5 — TEKNIK: multiple
  S.s.code = "mult";
  S.s.out = [];
  S.s.classes = [go(), dr(), ci("DR")];
  S.snap({ line: ["dr", "drd"], note: "Class lain yang tidak berhubungan: Drawable dengan method draw()", marks: { "c:DR": "new" }, dur: 2100 });
  S.snap({ line: "ci", note: "Multiple: Circle(GeometricObject, Drawable) punya DUA induk", marks: { "c:CI": "new" }, dur: 2300 });
  S.s.out = ["Bangun berwarna merah", "Menggambar Circle"];
  S.snap({ line: ["c1", "c2", "drp"], note: "describe() dari induk pertama, draw() dari induk kedua", tone: "done", flow: { path: ["c:CI", "c:DR.m:draw"] }, marks: { "c:DR.m:draw": "hl", "c:GO.m:describe": "hl" }, dur: 2500 });
  steps.push(S.take());

  // 6 — RANGKUMAN
  S.s.code = "multi";
  S.s.out = [];
  S.s.classes = [go(), ci(), re(), sq()];
  S.snap({ line: ["go", "ci", "re", "sq"], note: "Tulis sekali di induk, pakai di semua turunan", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "jenis-inheritance",
    renderer: "oop",
    title: "Jenis-Jenis Inheritance",
    subtitle: "GeometricObject, Circle, dan Rectangle dari slide: satu induk untuk bagian yang sama, lalu empat cara class mewarisi, yaitu single, hierarchical, multilevel, dan multiple.",
    minutes: 20,
    level: "Pemula",
    lo: "LO 2",
    learn: [
      { text: "Inheritance menghilangkan redundansi", at: 0 },
      { text: "Superclass dan subclass; single inheritance", at: 1 },
      { text: "Hierarchical inheritance (contoh slide)", at: 2 },
      { text: "Multilevel inheritance dan sifat transitif", at: 3 },
      { text: "Multiple inheritance", at: 4 }
    ],
    metrics: [
      { key: "cls", label: "Class", icon: "▭" },
      { key: "dup", label: "Bagian yang ditulis ganda", icon: "⧉" },
      { key: "sub", label: "Subclass", icon: "↑" }
    ],
    legend: [
      { color: "#3b82f6", label: "Superclass" },
      { color: "#14b8a6", label: "Circle" },
      { color: "#f5c542", label: "Rectangle" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Redundan", title: "Dua class, kode kembar",
        text: [
          "Tanpa inheritance, `Circle` dan `Rectangle` ditulis terpisah. Keduanya punya `color` dan `describe()` yang **sama persis**.",
          "Kalau suatu saat `describe()` perlu diubah, kita harus mengubahnya di dua tempat. Slide: inheritance dipakai untuk **menghindari redundansi**, membuat sistem mudah dipahami dan mudah dirawat."
        ],
        callout: { type: "ANALOGI", text: "Seperti menulis ulang alamat kampus di setiap surat. Lebih baik memakai kop surat yang sama, lalu setiap surat cukup menambahkan isinya sendiri." },
        changed: [["+", "Circle, Rectangle"], ["+", "color & describe() ganda"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Single", title: "Superclass, subclass, single inheritance",
        text: [
          "Inheritance memungkinkan kita mendefinisikan **class umum** lalu memperluasnya menjadi **class khusus**. Class khusus mewarisi properties dan method dari class umum. Di Python, class umum disebut *base/parent class* (superclass), dan turunannya *derived/child class* (subclass).",
          "**Single inheritance**: subclass mewarisi dari satu induk. `Circle(GeometricObject)` tidak menulis `describe()`, tetapi `c.describe()` tetap jalan karena Python mencarinya di induk."
        ],
        changed: [["+", "GeometricObject (superclass)"], ["~", "Bagian ganda 2 → 0"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Hierarchical", title: "Hierarchical inheritance",
        text: [
          "Ini diagram di slide *Inheritance example*: **GeometricObject** sebagai SuperClass, **Circle** dan **Rectangle** sebagai SubClass.",
          "**Hierarchical inheritance**: lebih dari satu subclass mewarisi dari induk yang sama. Keduanya memakai `describe()` yang ditulis sekali di GeometricObject."
        ],
        changed: [["+", "Rectangle(GeometricObject)"], ["+", "Output: Bangun berwarna hijau"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Multilevel", title: "Multilevel inheritance dan sifat transitif",
        text: [
          "**Multilevel inheritance**: subclass mewarisi dari induk langsungnya, yang juga mewarisi dari induknya. Contoh ilustrasi: `Square(Rectangle)`, dan Rectangle mewarisi GeometricObject.",
          "Slide menyebut inheritance bersifat **transitif**: jika B mewarisi A, semua subclass B otomatis juga mewarisi A. Square tidak menulis `describe()` maupun `width`, tetapi bisa memakai keduanya, dan `isinstance(s, GeometricObject)` bernilai `True`."
        ],
        changed: [["+", "Square(Rectangle)"], ["+", "Output: 4 4, True"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Multiple", title: "Multiple inheritance",
        text: [
          "**Multiple inheritance**: satu subclass mewarisi dari **lebih dari satu** class induk. Contoh ilustrasi: `class Circle(GeometricObject, Drawable)`.",
          "Circle mendapat `describe()` dari GeometricObject dan `draw()` dari Drawable. Jika dua induk punya method bernama sama, Python memeriksa induk dari kiri ke kanan sesuai urutan di dalam kurung."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Python mendukung multiple inheritance, sedangkan Java tidak (Java memakai interface). Gunakan dengan hati-hati agar struktur class tetap mudah dipahami." },
        changed: [["+", "Drawable"], ["+", "Circle(GeometricObject, Drawable)"], ["+", "Output: Menggambar Circle"]],
        frames: steps[4]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Inheritance mewakili hubungan dunia nyata dan membuat kode bisa dipakai ulang."],
        bullets: [
          "Superclass berisi bagian umum; subclass mewarisi lalu menambah bagian khususnya.",
          "Single: satu induk. Hierarchical: banyak anak dari satu induk.",
          "Multilevel: berjenjang (Square → Rectangle → GeometricObject), dan bersifat transitif.",
          "Multiple: satu anak dari beberapa induk.",
          "Manfaat: mengurangi redundansi, mudah dipahami, mudah dirawat, dan menambah fitur tanpa mengubah class induk."
        ],
        quiz: [
          { q: "Circle dan Rectangle sama-sama mewarisi GeometricObject. Ini jenis…", options: ["Single", "Multilevel", "Hierarchical", "Multiple"], answer: 2, why: "Lebih dari satu subclass dari induk yang sama." },
          { q: "class Square(Rectangle), dan Rectangle(GeometricObject). Ini jenis…", options: ["Multilevel", "Multiple", "Hierarchical", "Bukan inheritance"], answer: 0, why: "Pewarisan berjenjang." },
          { q: "class Circle(GeometricObject, Drawable) adalah contoh…", options: ["Single", "Multiple", "Multilevel", "Encapsulation"], answer: 1, why: "Satu class punya dua induk." }
        ],
        changed: [],
        frames: steps[5]
      }
    ],
    next: "Pelajaran berikutnya: **Polymorphism**, satu nama method dengan perilaku berbeda di setiap bangun."
  });
})();
