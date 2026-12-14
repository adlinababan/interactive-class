/* Pelajaran: Polymorphism (Modul 07 · Teori 13 · LO 2)
 * Mengikuti slide Session 13 "Polymorphism": satu method dengan banyak implementasi, objek punya beragam bentuk
 * sesuai situasi, fleksibel, menyederhanakan kode. Class GeometricObject, Circle, Rectangle dari slide
 * "Inheritance example"; method get_area(), nilai jari-jari/sisi, dan Square adalah ilustrasi.
 * Semua output dicocokkan dengan menjalankan programnya di Python 3.13.
 */
(function () {
  const P = { GO: { u: -1.0, v: -5.0 }, CI: { u: -5.2, v: -0.4 }, RE: { u: 2.8, v: -0.4 }, SQ: { u: 6.4, v: 3.8 } };
  const m = (id, label, kind) => ({ id, label, kind: kind || "method" });

  // ---------- kode ----------
  const HEAD = [["imp", "import math"], ["", ""], ["", ""]];
  const GO = [
    ["go", "class GeometricObject:"],
    ["goi", "    def __init__(self, color):"],
    ["", "        self.color = color"],
    ["", ""],
    ["goa", "    def get_area(self):"],
    ["goar", "        return 0"],
    ["", ""],
    ["", ""]
  ];
  const CI = (area) => [
    ["ci", "class Circle(GeometricObject):"],
    ["", "    def __init__(self, color, radius):"],
    ["", "        super().__init__(color)"],
    ["", "        self.radius = radius"],
    ...(area ? [["", ""], ["+cia", "    def get_area(self):"], ["+ciar", "        return round(math.pi * self.radius ** 2, 2)"]] : []),
    ["", ""],
    ["", ""]
  ];
  const RE = (area) => [
    ["re", "class Rectangle(GeometricObject):"],
    ["", "    def __init__(self, color, width, height):"],
    ["", "        super().__init__(color)"],
    ["", "        self.width = width"],
    ["", "        self.height = height"],
    ...(area ? [["", ""], ["+rea", "    def get_area(self):"], ["+rear", "        return self.width * self.height"]] : []),
    ["", ""],
    ["", ""]
  ];
  const SQ = [
    ["+sq", "class Square(Rectangle):"],
    ["+", "    def __init__(self, color, side):"],
    ["+", "        super().__init__(color, side, side)"],
    ["", ""],
    ["", ""]
  ];
  const plain = (rows) => rows.map(([id, t]) => [id.replace(/^\+/, ""), t]);
  const CODE = {
    ifs: [...HEAD, ...GO, ...CI(false), ...RE(false),
      ["mk", "shapes = [Circle(\"merah\", 7), Rectangle(\"hijau\", 5, 3)]"],
      ["for", "for shape in shapes:"],
      ["if1", "    if type(shape) == Circle:"],
      ["a1", "        area = round(math.pi * shape.radius ** 2, 2)"],
      ["if2", "    elif type(shape) == Rectangle:"],
      ["a2", "        area = shape.width * shape.height"],
      ["pr", "    print(type(shape).__name__, area)"]],
    poly: [...HEAD, ...GO, ...CI(true), ...RE(true),
      ["mk", "shapes = [Circle(\"merah\", 7), Rectangle(\"hijau\", 5, 3)]"],
      ["for", "for shape in shapes:"],
      ["+pr", "    print(type(shape).__name__, shape.get_area())"]],
    sq: [...HEAD, ...GO, ...plain(CI(true)), ...plain(RE(true)), ...SQ,
      ["+mk", "shapes = [Circle(\"merah\", 7), Rectangle(\"hijau\", 5, 3), Square(\"biru\", 4)]"],
      ["for", "for shape in shapes:"],
      ["pr", "    print(type(shape).__name__, shape.get_area())"],
      ["+base", "print(GeometricObject(\"putih\").get_area())"]]
  };

  // ---------- panggung ----------
  const go = () => ({ id: "GO", title: "GeometricObject", ...P.GO, theme: "blue", members: [m("color", "self.color", "attr"), m("area", "get_area(self) → 0")] });
  const ci = (area) => ({ id: "CI", title: "Circle", ...P.CI, theme: "teal", parent: "GO", members: [m("radius", "self.radius", "attr"), ...(area ? [m("area", "get_area(self) → π·r²")] : [])] });
  const re = (area) => ({ id: "RE", title: "Rectangle", ...P.RE, theme: "sand", parent: "GO", members: [m("width", "self.width", "attr"), m("height", "self.height", "attr"), ...(area ? [m("area", "get_area(self) → w·h")] : [])] });
  const sq = () => ({ id: "SQ", title: "Square", ...P.SQ, theme: "violet", parent: "RE", members: [m("init", "__init__(self, color, side)")] });
  const OBJ = {
    c: { id: "c", title: "Circle", u: -5.2, v: 5.2, theme: "teal", attrs: [["radius", "7"]] },
    r: { id: "r", title: "Rectangle", u: -1.4, v: 5.2, theme: "sand", attrs: [["width", "5"], ["height", "3"]] },
    s: { id: "s", title: "Square", u: 2.4, v: 6.0, theme: "violet", attrs: [["width", "4"], ["height", "4"]] }
  };

  const metricsOf = (f) => ({ shapes: (f.objects || []).length, branch: f.branch, edit: f.edit });
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], out: [], code: "ifs", branch: 0, edit: 0 }, metricsOf);
  const steps = [];
  const shapeVar = (to) => [{ id: "shape", label: "shape", u: -8.4, v: 5.2, to }];

  // 1 — MASALAH: if per jenis
  S.s.classes = [go(), ci(false), re(false)];
  S.s.objects = [OBJ.c, OBJ.r];
  S.snap({ line: "mk", note: "Daftar bangun: satu lingkaran, satu persegi panjang", marks: { "o:c": "new", "o:r": "new" }, dur: 1900 });
  S.s.branch = 2;
  S.s.vars = shapeVar("c");
  S.s.out = ["Circle 153.94"];
  S.snap({ line: ["if1", "a1", "pr"], note: "Loop harus memeriksa jenisnya dulu: ini Circle? hitung π·r²", flow: { path: ["v:shape", "o:c"] }, dur: 2200 });
  S.s.vars = shapeVar("r");
  S.s.out.push("Rectangle 15");
  S.snap({ line: ["if2", "a2", "pr"], note: "Ini Rectangle? hitung lebar × tinggi", tone: "alert", flow: { path: ["v:shape", "o:r"] }, dur: 2200 });
  S.s.edit = 1;
  S.snap({ line: ["if1", "if2"], note: "Setiap bangun baru = tambah elif baru di loop ini", tone: "alert", marks: { "c:GO": "hl" }, dur: 2300 });
  steps.push(S.take());

  // 2 — TEKNIK: satu method, banyak implementasi
  S.s.code = "poly";
  S.s.out = []; S.s.vars = []; S.s.branch = 0; S.s.edit = 0;
  S.s.classes = [go(), ci(true), re(true)];
  S.snap({ line: ["goa", "goar"], note: "Induk punya get_area(): bentuk umum", marks: { "c:GO.m:area": "hl" }, dur: 1900 });
  S.snap({ line: ["cia", "ciar", "rea", "rear"], note: "Setiap anak menulis get_area() versinya sendiri (override)", marks: { "c:CI.m:area": "new", "c:RE.m:area": "new" }, dur: 2400 });
  steps.push(S.take());

  // 3 — SOLUSI: loop tanpa if
  S.s.vars = shapeVar("c");
  S.s.out = ["Circle 153.94"];
  S.snap({ line: ["pr", "ciar"], note: "shape.get_area() pada Circle → versi Circle", tone: "done", flow: { path: ["v:shape", "o:c", "c:CI.m:area"] }, marks: { "c:CI.m:area": "hl" }, dur: 2300 });
  S.s.vars = shapeVar("r");
  S.s.out.push("Rectangle 15");
  S.snap({ line: ["pr", "rear"], note: "Baris yang SAMA pada Rectangle → versi Rectangle", tone: "done", flow: { path: ["v:shape", "o:r", "c:RE.m:area"] }, marks: { "c:RE.m:area": "hl" }, dur: 2300 });
  steps.push(S.take());

  // 4 — KASUS: bangun baru
  S.s.code = "sq";
  S.s.vars = [];
  S.s.out = [];
  S.s.classes = [go(), ci(true), re(true), sq()];
  S.s.objects = [OBJ.c, OBJ.r, OBJ.s];
  S.snap({ line: ["sq", "mk"], note: "Tambah Square: loop tidak diubah sama sekali", marks: { "c:SQ": "new", "o:s": "new" }, dur: 2200 });
  S.s.out = ["Circle 153.94", "Rectangle 15"];
  S.s.vars = shapeVar("s");
  S.s.out.push("Square 16");
  S.snap({ line: ["pr", "rear"], note: "Square tidak punya get_area(): dipakai milik Rectangle, 4 × 4 = 16", tone: "done", flow: { path: ["v:shape", "o:s", "c:SQ", "c:RE.m:area"] }, marks: { "c:RE.m:area": "hl" }, dur: 2500 });
  S.s.vars = [];
  S.s.out.push("0");
  S.snap({ line: ["base", "goar"], note: "Objek GeometricObject biasa memakai bentuk umum: 0", flow: { path: ["c:GO.m:area"] }, marks: { "c:GO.m:area": "hl" }, dur: 2100 });
  steps.push(S.take());

  // 5 — RANGKUMAN
  S.snap({ line: ["pr"], note: "Satu nama method, banyak bentuk: objek memilih versinya sendiri", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "polymorphism",
    renderer: "oop",
    title: "Polymorphism",
    subtitle: "Menghitung luas lingkaran, persegi panjang, dan persegi dengan satu baris shape.get_area(). Setiap objek tahu sendiri versi method mana yang harus dijalankan.",
    minutes: 15,
    level: "Pemula",
    lo: "LO 2",
    learn: [
      { text: "Masalah if/elif per jenis objek", at: 0 },
      { text: "Satu method, banyak implementasi", at: 1 },
      { text: "Objek memilih versinya sendiri", at: 2 },
      { text: "Menambah jenis baru tanpa mengubah loop", at: 3 }
    ],
    metrics: [
      { key: "shapes", label: "Bangun di daftar", icon: "◆" },
      { key: "branch", label: "Cabang if/elif di loop", icon: "⑂" },
      { key: "edit", label: "Loop perlu diubah", icon: "✎" }
    ],
    legend: [
      { color: "#3b82f6", label: "GeometricObject" },
      { color: "#14b8a6", label: "Circle" },
      { color: "#f5c542", label: "Rectangle" },
      { color: "#8b5cf6", label: "Square" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "if per jenis", title: "Loop yang harus tahu semua jenis",
        text: [
          "Kita ingin mencetak luas semua bangun dalam daftar. Tanpa polymorphism, loop harus memeriksa jenis setiap objek: `if type(shape) == Circle` hitung π·r², `elif type(shape) == Rectangle` hitung lebar × tinggi.",
          "Setiap ada bangun baru, loop ini harus diubah lagi dengan `elif` baru."
        ],
        callout: { type: "ANALOGI", text: "Seperti dosen yang harus tahu cara setiap mahasiswa mengumpulkan tugas. Lebih mudah bilang \"kumpulkan tugas\", lalu setiap mahasiswa mengerjakannya dengan caranya sendiri." },
        changed: [["+", "2 cabang if/elif"], ["+", "Output: Circle 153.94, Rectangle 15"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Banyak bentuk", title: "Satu method, banyak implementasi",
        text: [
          "**Polymorphism**: *satu method punya banyak implementasi*. Objek bisa punya beragam bentuk tergantung situasinya.",
          "`GeometricObject` punya `get_area()` umum yang mengembalikan 0. `Circle` dan `Rectangle` masing-masing menulis ulang (*override*) `get_area()` dengan rumusnya sendiri. Nama method-nya sama, isinya berbeda."
        ],
        changed: [["+", "Circle.get_area(): π·r²"], ["+", "Rectangle.get_area(): w·h"]],
        frames: steps[1]
      },
      {
        kind: "SOLUSI", short: "Tanpa if", title: "Loop tanpa if",
        text: [
          "Loop sekarang cukup satu baris: `print(type(shape).__name__, shape.get_area())`. Tidak ada lagi pemeriksaan jenis.",
          "Saat `shape` menunjuk lingkaran, Python menjalankan versi Circle. Saat menunjuk persegi panjang, versi Rectangle. Hasilnya sama: `Circle 153.94` dan `Rectangle 15`."
        ],
        callout: { type: "IDE KUNCI", text: "Yang memilih versi method adalah objeknya, bukan kode pemanggilnya." },
        changed: [["~", "Cabang if/elif 2 → 0"]],
        frames: steps[2]
      },
      {
        kind: "KASUS", short: "Bangun baru", title: "Kasus: menambah Square",
        text: [
          "Tambahkan `Square(Rectangle)` ke daftar. **Loop tidak diubah sama sekali**. Square tidak menulis `get_area()`, jadi dipakai milik Rectangle: 4 × 4 = 16.",
          "Objek `GeometricObject` biasa memakai bentuk umumnya dan menghasilkan 0. Inilah fleksibilitas yang disebut slide: polymorphism menyederhanakan kode dan mengurangi pekerjaan saat aplikasi dikembangkan atau diubah."
        ],
        changed: [["+", "Square(Rectangle)"], ["+", "Output: Square 16, 0"], ["~", "Loop perlu diubah: 0"]],
        frames: steps[3]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Polymorphism membuat kode pemanggil cukup tahu nama method-nya, bukan jenis objeknya."],
        bullets: [
          "Polymorphism: satu method, banyak implementasi.",
          "Subclass meng-override method induk dengan versinya sendiri.",
          "Kode pemanggil cukup memanggil shape.get_area(), tanpa if/elif per jenis.",
          "Jenis baru bisa ditambah tanpa mengubah kode pemanggil.",
          "Hasilnya aplikasi lebih fleksibel dan kode lebih sederhana."
        ],
        quiz: [
          { q: "Inti polymorphism adalah…", options: ["Satu class punya banyak objek", "Satu method punya banyak implementasi", "Data dibuat private", "Satu class punya dua induk"], answer: 1, why: "Sesuai definisi di slide." },
          { q: "Square tidak menulis get_area(). Square(\"biru\", 4).get_area() menghasilkan…", options: ["0", "16", "Error", "8"], answer: 1, why: "Dipakai get_area() milik Rectangle: 4 × 4." },
          { q: "Apa yang perlu diubah di loop saat menambah bangun baru?", options: ["Tambah elif", "Tidak ada", "Hapus loop", "Ganti nama method"], answer: 1, why: "Loop hanya memanggil shape.get_area()." }
        ],
        changed: [],
        frames: steps[4]
      }
    ],
    next: "Pelajaran berikutnya: **Etika dalam Pengembangan Perangkat Lunak**, delapan hal yang perlu dipikirkan saat membangun software untuk banyak orang."
  });
})();
