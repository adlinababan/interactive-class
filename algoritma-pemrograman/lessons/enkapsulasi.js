/* Pelajaran: Enkapsulasi (Modul 07 · Teori 13 · LO 2)
 * Mengikuti slide Session 13: "Method Abstraction and Encapsulation" (method header/body, black box),
 * "Python Encapsulation" (data dan method dalam satu unit, private variable hanya diubah lewat method),
 * "Visibility modifier" dan tabel "modifier" (public, protected, no access modifier, private).
 * Class Man dan Bernard (70 kg) dari contoh slide; method get_weight/set_weight dan pengecekan berat > 0 adalah ilustrasi.
 * Semua output dan pesan error dicocokkan dengan menjalankan programnya di Python 3.13.
 */
(function () {
  const MAN = { u: -3.6, v: 0 }, OB = { u: 2.4, v: 0 };

  // ---------- kode ----------
  const CODE = {
    open: [
      ["cls", "class Man:"],
      ["init", "    def __init__(self, name, weight):"],
      ["sname", "        self.name = name"],
      ["sw", "        self.weight = weight"],
      ["", ""],
      ["", ""],
      ["mk", "bernard = Man(\"Bernard\", 70)"],
      ["bad", "bernard.weight = -70"],
      ["pr", "print(bernard.name, \"berat\", bernard.weight)"]
    ],
    priv: [
      ["cls", "class Man:"],
      ["init", "    def __init__(self, name, weight):"],
      ["sname", "        self.name = name"],
      ["+sw", "        self.__weight = weight"],
      ["", ""],
      ["", ""],
      ["mk", "bernard = Man(\"Bernard\", 70)"],
      ["+pr", "print(bernard.__weight)"]
    ],
    meth: [
      ["cls", "class Man:"],
      ["init", "    def __init__(self, name, weight):"],
      ["sname", "        self.name = name"],
      ["sw", "        self.__weight = weight"],
      ["", ""],
      ["+get", "    def get_weight(self):"],
      ["+getr", "        return self.__weight"],
      ["", ""],
      ["+set", "    def set_weight(self, weight):"],
      ["+setif", "        if weight > 0:"],
      ["+setok", "            self.__weight = weight"],
      ["+", "        else:"],
      ["+setno", "            print(\"Berat tidak valid:\", weight)"],
      ["", ""],
      ["", ""],
      ["mk", "bernard = Man(\"Bernard\", 70)"],
      ["+c1", "bernard.set_weight(72)"],
      ["+c2", "bernard.set_weight(-70)"],
      ["+pr", "print(bernard.name, \"berat\", bernard.get_weight())"]
    ],
    mod: [
      ["cls", "class Man:"],
      ["init", "    def __init__(self, name, hair, weight):"],
      ["sname", "        self.name = name          # public"],
      ["+shair", "        self._hair = hair         # protected"],
      ["sw", "        self.__weight = weight    # private"],
      ["", ""],
      ["", ""],
      ["mk", "bernard = Man(\"Bernard\", \"black curly\", 70)"],
      ["p1", "print(bernard.name)"],
      ["p2", "print(bernard._hair)"],
      ["p3", "print(bernard.__weight)"]
    ]
  };
  const lineOf = (ver, id) => CODE[ver].findIndex((l) => l[0].replace(/^\+/, "") === id) + 1;
  const ATTRERR = "!AttributeError: 'Man' object has no attribute '__weight'";
  const tb = (ver, id, code) => ["!Traceback (most recent call last):", "!  File \"man.py\", line " + lineOf(ver, id) + ", in <module>", "!    " + code, "!          ^^^^^^^^^^^^^^^^", ATTRERR];

  // ---------- metrik ----------
  const metricsOf = (f) => ({
    w: f.w,
    bad: f.bad,
    deny: (f.out || []).filter((l) => /AttributeError/.test(l)).length + (f.out || []).filter((l) => /tidak valid/.test(l)).length
  });
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], out: [], code: "open", w: 70, bad: 0 }, metricsOf);
  const steps = [];
  const m = (id, label, kind) => ({ id, label, kind: kind || "method" });
  const man = (members) => ({ id: "Man", ...MAN, theme: "blue", members });
  const obj = (attrs, theme) => ({ id: "b", title: "objek Man", ...OB, theme: theme || "teal", attrs });
  const VAR = [{ id: "bernard", label: "bernard", u: 2.4, v: 3.8, to: "b" }];

  // 1 — MASALAH: data terbuka
  S.s.classes = [man([m("init", "__init__(self, name, weight)"), m("name", "self.name", "attr"), m("weight", "self.weight", "attr")])];
  S.s.objects = [obj([["name", "'Bernard'"], ["weight", "70"]])];
  S.s.vars = VAR;
  S.snap({ line: "mk", note: "Bernard, berat 70 kg (contoh slide)", marks: { "o:b": "new" }, dur: 1800 });
  S.s.objects = [obj([["name", "'Bernard'"], ["weight", "-70"]], "rose")];
  S.s.w = -70; S.s.bad = 1;
  S.snap({ line: "bad", note: "Dari luar class, siapa pun bisa menulis berat = -70", tone: "alert", flow: { path: ["v:bernard", "o:b.a:weight"], kind: "err" }, marks: { "o:b.a:weight": "err" }, dur: 2500 });
  S.s.out = ["Bernard berat -70"];
  S.snap({ line: "pr", note: "Data rusak karena diubah tanpa sengaja (accidental modification)", tone: "alert", dur: 2000 });
  steps.push(S.take());

  // 2 — TEKNIK: black box (slide 17)
  S.s.code = "meth";
  S.s.out = []; S.s.w = 70; S.s.bad = 0;
  const MM = [m("init", "__init__(self, name, weight)"), m("name", "self.name", "attr"), m("weight", "self.__weight", "attr"), m("get", "get_weight(self)"), m("set", "set_weight(self, weight)")];
  S.s.classes = [man(MM)];
  S.s.objects = [obj([["name", "'Bernard'"], ["__weight", "70"]])];
  S.s.loose = [{ id: "arg", text: "argumen masuk: 72", u: -0.4, v: 4.2, cls: "call" }];
  S.snap({ line: "set", note: "Method header: nama + argumen. Inilah yang dilihat pemakai (client)", marks: { "c:Man.m:set": "hl", "l:arg": "new" }, dur: 2400 });
  S.snap({ line: ["setif", "setok", "setno"], note: "Method body: cara kerjanya tersembunyi (black box)", marks: { "c:Man.m:set": "hl" }, dur: 2400 });
  S.s.loose.push({ id: "ret", text: "nilai kembali: 70", u: -0.4, v: -4.2, cls: "val" });
  S.snap({ line: ["get", "getr"], note: "Client cukup tahu: kirim argumen, terima nilai kembali", flow: { path: ["c:Man.m:get", "l:ret"] }, marks: { "c:Man.m:get": "hl", "l:ret": "new" }, dur: 2300 });
  steps.push(S.take());

  // 3 — TEKNIK: kapsul & private variable (slide 18)
  S.s.code = "priv";
  S.s.loose = [];
  S.s.classes = [man([m("init", "__init__(self, name, weight)"), m("name", "self.name", "attr"), m("weight", "self.__weight  (private)", "attr")])];
  S.snap({ line: "sw", note: "Dua garis bawah di depan nama: __weight menjadi private variable", marks: { "c:Man.m:weight": "chg" }, dur: 2300 });
  S.snap({ line: "cls", note: "Class membungkus data dan method dalam satu unit, seperti kapsul", marks: { "c:Man": "hl" }, dur: 2100 });
  steps.push(S.take());

  // 4 — KASUS: akses langsung ditolak
  S.s.out = tb("priv", "pr", "print(bernard.__weight)");
  S.snap({ line: "pr", note: "Dari luar class, bernard.__weight tidak bisa diakses", tone: "alert", flow: { path: ["v:bernard", "o:b.a:__weight"], kind: "err" }, marks: { "o:b.a:__weight": "err" }, dur: 2600 });
  steps.push(S.take());

  // 5 — SOLUSI: lewat method
  S.s.code = "meth";
  S.s.out = [];
  S.s.classes = [man(MM)];
  S.s.objects = [obj([["name", "'Bernard'"], ["__weight", "72"]])];
  S.s.w = 72;
  S.snap({ line: ["c1", "setif", "setok"], note: "set_weight(72): lolos pengecekan, berat diubah oleh method milik objek", tone: "done", flow: { path: ["v:bernard", "c:Man.m:set", "o:b.a:__weight"] }, marks: { "o:b.a:__weight": "chg" }, dur: 2400 });
  S.s.out = ["Berat tidak valid: -70"];
  S.snap({ line: ["c2", "setif", "setno"], note: "set_weight(-70): ditolak. Data tetap 72", tone: "alert", flow: { path: ["v:bernard", "c:Man.m:set"], kind: "err" }, marks: { "c:Man.m:set": "err", "o:b.a:__weight": "ok" }, dur: 2400 });
  S.s.out.push("Bernard berat 72");
  S.snap({ line: ["pr", "getr"], note: "Membaca pun lewat method: get_weight()", tone: "done", flow: { path: ["o:b.a:__weight", "c:Man.m:get"] }, dur: 2000 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 6 — TEKNIK: modifier (slide 22–23)
  S.s.code = "mod";
  S.s.out = [];
  S.s.w = 70;
  S.s.classes = [man([m("init", "__init__(self, name, hair, weight)"), m("name", "self.name  (public)", "attr"), m("hair", "self._hair  (protected)", "attr"), m("weight", "self.__weight  (private)", "attr")])];
  S.s.objects = [obj([["name", "'Bernard'"], ["_hair", "'black curly'"], ["__weight", "70"]])];
  S.snap({ line: ["sname", "shair", "sw"], note: "Python menandai akses dengan garis bawah: nama, _nama, __nama", marks: { "c:Man.m:name": "hl", "c:Man.m:hair": "hl", "c:Man.m:weight": "hl" }, dur: 2400 });
  S.s.out = ["Bernard"];
  S.snap({ line: "p1", note: "public: boleh diakses dari mana saja", tone: "done", flow: { path: ["v:bernard", "o:b.a:name"] }, marks: { "o:b.a:name": "ok" }, dur: 1900 });
  S.s.out.push("black curly");
  S.snap({ line: "p2", note: "protected (_hair): hanya kesepakatan, Python tetap mengizinkan", flow: { path: ["v:bernard", "o:b.a:_hair"] }, marks: { "o:b.a:_hair": "hl" }, dur: 2600 });
  S.s.out.push(...tb("mod", "p3", "print(bernard.__weight)"));
  S.snap({ line: "p3", note: "private (__weight): ditolak dari luar class", tone: "alert", flow: { path: ["v:bernard", "o:b.a:__weight"], kind: "err" }, marks: { "o:b.a:__weight": "err" }, dur: 2300 });
  steps.push(S.take());

  // 7 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: ["set", "get"], note: "Data disembunyikan di dalam objek, diubah hanya lewat method", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "enkapsulasi",
    renderer: "oop",
    title: "Enkapsulasi",
    subtitle: "Berat Bernard bisa diubah menjadi -70 kg dari luar class. Bungkus datanya, jadikan private, dan biarkan hanya method milik objek yang boleh mengubahnya.",
    minutes: 20,
    level: "Pemula",
    lo: "LO 2",
    learn: [
      { text: "Masalah data yang bisa diubah sembarangan", at: 0 },
      { text: "Method abstraction: method sebagai black box", at: 1 },
      { text: "Private variable di Python (__nama)", at: 2 },
      { text: "Mengubah data hanya lewat method", at: 4 },
      { text: "Visibility modifier: public, protected, private", at: 5 }
    ],
    metrics: [
      { key: "w", label: "Berat Bernard", icon: "kg" },
      { key: "bad", label: "Data tak valid diterima", icon: "✕" },
      { key: "deny", label: "Akses / nilai ditolak", icon: "🔒" }
    ],
    legend: [
      { color: "#3b82f6", label: "Class Man" },
      { color: "#14b8a6", label: "Objek Bernard" },
      { color: "#fb7185", label: "Data rusak / ditolak" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Data terbuka", title: "Data yang bisa diubah sembarangan",
        text: [
          "Objek Bernard dari contoh slide punya berat 70 kg. Atribut `self.weight` bisa diubah langsung dari luar class: `bernard.weight = -70`.",
          "Python menerimanya tanpa protes, dan data pun rusak. Slide menyebut ini *accidental modification*: data berubah tanpa sengaja karena siapa saja boleh mengaksesnya langsung."
        ],
        callout: { type: "ANALOGI", text: "Seperti nilai di KRS yang bisa diubah siapa saja yang lewat di depan komputer bagian akademik. Seharusnya hanya bisa diubah lewat prosedur resmi." },
        changed: [["~", "weight 70 → -70"], ["+", "Data tak valid diterima: 1"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "Black box", title: "Method abstraction: kotak hitam",
        text: [
          "**Method abstraction** memisahkan *penggunaan* method dari *implementasinya*. Client (pemakai) bisa memakai method tanpa tahu cara kerjanya.",
          "Yang terlihat oleh client hanya **method header**: nama, argumen masukan (opsional), dan nilai kembali (opsional). Isi **method body** tersembunyi seperti kotak hitam (*black box*). Inilah **encapsulation** atau *information hiding*."
        ],
        callout: { type: "ANALOGI", text: "Seperti mesin ATM: kamu memasukkan kartu dan nominal (argumen), lalu menerima uang (nilai kembali). Kamu tidak perlu tahu bagaimana mesin itu menghubungi server bank." },
        changed: [["+", "get_weight(self)"], ["+", "set_weight(self, weight)"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Private", title: "Kapsul dan private variable",
        text: [
          "Menurut slide, **enkapsulasi** adalah membungkus data dan method yang bekerja pada data itu dalam **satu unit**, yaitu class. Gambarannya seperti kapsul obat: method dan variabel ada di dalam satu cangkang.",
          "Agar tidak berubah tanpa sengaja, variabel objek dibuat hanya bisa diubah oleh method milik objek itu sendiri. Variabel seperti ini disebut **private variable**. Di Python, caranya dengan dua garis bawah di depan nama: `self.__weight`."
        ],
        changed: [["~", "self.weight → self.__weight"]],
        frames: steps[2]
      },
      {
        kind: "KASUS", short: "Ditolak", title: "Kasus: akses langsung ditolak",
        text: [
          "Coba baca `bernard.__weight` dari luar class. Python menolak: *AttributeError: 'Man' object has no attribute '__weight'*.",
          "Data berat sekarang tidak bisa disentuh langsung dari luar. Lalu bagaimana cara mengubahnya secara sah?"
        ],
        changed: [["+", "AttributeError"]],
        frames: steps[3]
      },
      {
        kind: "SOLUSI", short: "Lewat method", title: "Mengubah data lewat method",
        text: [
          "`set_weight()` adalah satu-satunya pintu untuk mengubah berat. Di dalamnya ada pengecekan (ilustrasi): berat harus lebih dari 0.",
          "`set_weight(72)` diterima. `set_weight(-70)` ditolak dengan pesan *Berat tidak valid: -70*, dan berat tetap 72. Untuk membaca, dipakai `get_weight()`."
        ],
        changed: [["~", "berat 70 → 72"], ["+", "-70 ditolak"], ["~", "Data tak valid diterima 1 → 0"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "Modifier", title: "Visibility modifier",
        text: [
          "**Visibility (accessibility) modifier** melindungi anggota class. Tabel di slide: **public** bisa diakses dari mana saja, **protected** dari class itu, package yang sama, dan subclass-nya, **private** hanya dari dalam class itu sendiri. Ada juga *no access modifier* dan **package**. Tabel ini berasal dari Java.",
          "Python menandainya dengan garis bawah: `name` (public), `_hair` (protected), dan `__weight` (private). `_hair` tetap bisa dibaca dari luar karena hanya kesepakatan, sedangkan `__weight` ditolak."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Python sebenarnya mengganti nama __weight menjadi _Man__weight (name mangling). Jadi private di Python adalah perlindungan dari ketidaksengajaan, bukan kunci mutlak." },
        changed: [["+", "_hair (protected)"], ["+", "public ✓, protected ✓, private ✕"]],
        frames: steps[5]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Enkapsulasi menyembunyikan data di dalam objek dan membuka akses hanya lewat method."],
        bullets: [
          "Method abstraction: client memakai method tanpa tahu isinya (black box).",
          "Enkapsulasi: data dan method dibungkus dalam satu unit, yaitu class.",
          "Private variable (__nama) hanya diubah oleh method milik objek.",
          "Method seperti set_weight() bisa memeriksa data sebelum mengubahnya.",
          "Modifier: public (nama), protected (_nama), private (__nama)."
        ],
        quiz: [
          { q: "Bagaimana menulis private variable di Python?", options: ["self.weight", "self._weight", "self.__weight", "private weight"], answer: 2, why: "Dua garis bawah di depan nama." },
          { q: "print(bernard.__weight) dari luar class menghasilkan…", options: ["70", "AttributeError", "None", "-70"], answer: 1, why: "Private variable tidak bisa diakses langsung dari luar class." },
          { q: "Yang dilihat client dari sebuah method adalah…", options: ["Method body", "Method header", "Semua baris kodenya", "Variabel private"], answer: 1, why: "Body tersembunyi seperti black box." }
        ],
        changed: [],
        frames: steps[6]
      }
    ],
    next: "Pelajaran berikutnya: **Jenis-Jenis Inheritance**, yaitu GeometricObject, Circle, dan Rectangle dari slide."
  });
})();
