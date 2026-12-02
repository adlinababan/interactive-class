/* Pelajaran: Generic Class & Type Safety (Modul 10 · Sesi 10 · LO 2, LO 4)
 * Mengikuti slide "What is generic?", "Advantages of Generics", "Generic Classes and Interfaces".
 * ArrayList<String> dan GenericStack<E> (London, Paris, Berlin; 1, 2, 3) dari slide / Liang Listing 19.1.
 * Semua output dan pesan error sudah dicocokkan dengan javac/java 21.
 */
(function () {
  const STK = { u: -3.6, v: 0 };
  const O1 = { u: 3.0, v: -0.2 }, O2 = { u: 5.8, v: 0.6 };

  const stackCls = () => ({ id: "GS", title: "GenericStack<E>", ...STK, theme: "teal", members: [
    { id: "list", label: "ArrayList<E> list", kind: "attr" },
    { id: "push", label: "void push(E o)", kind: "method" },
    { id: "pop", label: "E pop()", kind: "method" },
    { id: "peek", label: "E peek()", kind: "method" },
    { id: "size", label: "int getSize()", kind: "method" }
  ] });
  // isi tumpukan: elemen teratas ditulis paling atas
  const stackAttrs = (items) => items.map((x, i) => ["[" + i + "]", x]).reverse();

  // ---------- kode ----------
  const HEAD = [["imp", "import java.util.ArrayList;"], ["", ""], ["", "public class Main {"], ["", "    public static void main(String[] args) {"]];
  const END = [["", "    }"], ["", "}"]];
  const CLS = [
    ["imp", "import java.util.ArrayList;"],
    ["", ""],
    ["c_cls", "class GenericStack<E> {"],
    ["c_list", "    private ArrayList<E> list = new ArrayList<>();"],
    ["", ""],
    ["c_size", "    public int getSize()  { return list.size(); }"],
    ["c_peek", "    public E peek()       { return list.get(getSize() - 1); }"],
    ["c_push", "    public void push(E o) { list.add(o); }"],
    ["c_pop", "    public E pop()        { return list.remove(getSize() - 1); }"],
    ["", "}"],
    ["", ""],
    ["", "public class Main {"],
    ["", "    public static void main(String[] args) {"]
  ];
  const S1 = [
    ["s1", "        GenericStack<String> stack1 = new GenericStack<>();"],
    ["p1", "        stack1.push(\"London\");"],
    ["p2", "        stack1.push(\"Paris\");"],
    ["p3", "        stack1.push(\"Berlin\");"],
    ["pop1", "        System.out.println(stack1.pop());"],
    ["sz1", "        System.out.println(stack1.getSize());"]
  ];
  const mark = (rows) => rows.map(([id, t]) => [id ? "+" + id : id, t]);
  const CODE = {
    raw: [...HEAD,
      ["r_mk", "        ArrayList list = new ArrayList();   // tanpa tipe"],
      ["r_a1", "        list.add(\"Red\");"],
      ["r_a2", "        list.add(1);                      // diterima compiler"],
      ["r_g1", "        String a = (String) list.get(0);"],
      ["r_g2", "        String b = (String) list.get(1);"],
      ["r_pr", "        System.out.println(a + b);"],
      ...END],
    gen: [...HEAD,
      ["+g_mk", "        ArrayList<String> list = new ArrayList<>();"],
      ["g_a1", "        list.add(\"Red\");"],
      ["g_a2", "        list.add(1);                      // ditolak compiler"],
      ...END],
    gen2: [...HEAD,
      ["g_mk", "        ArrayList<String> list = new ArrayList<>();"],
      ["g_a1", "        list.add(\"Red\");"],
      ["+g_g1", "        String a = list.get(0);           // tanpa casting"],
      ["+g_pr", "        System.out.println(a.length());"],
      ...END],
    stack: [...CLS, ...S1, ...END],
    stack2: [...CLS, ...S1,
      ...mark([
        ["", ""],
        ["s2", "        GenericStack<Integer> stack2 = new GenericStack<>();"],
        ["q1", "        stack2.push(1);   // autoboxing: 1 → Integer"],
        ["q2", "        stack2.push(2);"],
        ["q3", "        stack2.push(3);"],
        ["x", "        int x = stack2.pop() + 10;"],
        ["px", "        System.out.println(x);"]
      ]),
      ...END],
    salah: [...CLS,
      ["s1", "        GenericStack<String> stack1 = new GenericStack<>();"],
      ["p1", "        stack1.push(\"London\");"],
      ["+bad", "        stack1.push(1);"],
      ...END],
    prim: [...CLS,
      ["+s3", "        GenericStack<int> stack3 = new GenericStack<>();"],
      ...END]
  };
  const lineOf = (ver, id) => CODE[ver].findIndex((l) => l[0].replace(/^\+/, "") === id) + 1;

  // ---------- metrik ----------
  const metricsOf = (f) => {
    const out = f.out || [];
    return {
      cast: (CODE[f.code] || []).filter((l) => /\(String\)/.test(l[1])).length,
      obj: (f.objects || []).length,
      cerr: out.filter((l) => /^!\S+\.java:\d+: error/.test(l)).length,
      rerr: out.filter((l) => /^!Exception/.test(l)).length
    };
  };

  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], out: [], code: "raw" }, metricsOf);
  const steps = [];
  const L = { u: O1.u - 0.9, v: 2.6 };

  // 1 — MASALAH: ArrayList tanpa tipe
  S.s.objects = [{ id: "al", title: "ArrayList", ...O1, theme: "sand", attrs: [] }];
  S.s.vars = [{ id: "list", label: "ArrayList list", ...L, to: "al" }];
  S.snap({ line: "r_mk", note: "Daftar tanpa tipe: boleh diisi apa saja", marks: { "o:al": "new" }, dur: 1700 });
  S.setAttr("al", "[0]", "\"Red\"");
  S.snap({ line: "r_a1", note: "Masuk sebuah String", marks: { "o:al.a:[0]": "new" }, dur: 1500 });
  S.setAttr("al", "[1]", "1");
  S.s.out = ["Note: Main.java uses unchecked or unsafe operations."];
  S.snap({ line: "r_a2", note: "Masuk sebuah angka. Compiler hanya memberi catatan, bukan error", tone: "alert", marks: { "o:al.a:[1]": "chg" }, dur: 2300 });
  S.s.loose = [{ id: "a", text: "String a = \"Red\"", u: 0.2, v: 2.4 }];
  S.snap({ line: "r_g1", note: "Ambil [0] lalu cast ke String: aman", tone: "done", flow: { path: ["o:al.a:[0]", "l:a"] }, marks: { "o:al.a:[0]": "ok", "l:a": "new" }, dur: 2000 });
  S.s.out.push("!Exception in thread \"main\" java.lang.ClassCastException:", "!  class java.lang.Integer cannot be cast to class java.lang.String", "!  at Main.main(Main.java:" + lineOf("raw", "r_g2") + ")");
  S.snap({ line: "r_g2", note: "Ambil [1] lalu cast ke String: program crash saat berjalan", tone: "alert", flow: { path: ["o:al.a:[1]", "l:a"], kind: "err" }, marks: { "o:al.a:[1]": "err" }, dur: 2700 });
  steps.push(S.take());

  // 2 — ArrayList<String>
  S.s.code = "gen";
  S.s.out = [];
  S.s.loose = [];
  S.s.objects = [{ id: "al", title: "ArrayList<String>", ...O1, theme: "teal", attrs: [] }];
  S.s.vars = [{ id: "list", label: "ArrayList<String> list", ...L, to: "al" }];
  S.snap({ line: "g_mk", note: "<String>: daftar ini hanya untuk String", marks: { "o:al": "new" }, dur: 1900 });
  S.setAttr("al", "[0]", "\"Red\"");
  S.snap({ line: "g_a1", note: "\"Red\" adalah String: diterima", tone: "done", marks: { "o:al.a:[0]": "ok" }, dur: 1600 });
  S.s.loose = [{ id: "one", text: "1 (int)", u: 0.4, v: 1.6 }];
  S.s.out = ["!Main.java:" + lineOf("gen", "g_a2") + ": error: incompatible types: int cannot be converted to String"];
  S.snap({ line: "g_a2", note: "Angka 1 ditolak sebelum program berjalan", tone: "alert", flow: { path: ["l:one", "o:al"], kind: "err" }, marks: { "l:one": "err" }, dur: 2600 });
  steps.push(S.take());

  // 3 — tanpa casting
  S.s.code = "gen2";
  S.s.out = [];
  S.s.loose = [];
  S.snap({ line: "g_a1", note: "Isinya pasti String", marks: { "o:al.a:[0]": "hl" }, dur: 1300 });
  S.s.loose = [{ id: "a", text: "String a = \"Red\"", u: 0.2, v: 2.4 }];
  S.snap({ line: "g_g1", note: "get(0) sudah bertipe String: tidak perlu (String)", tone: "done", flow: { path: ["o:al.a:[0]", "l:a"] }, marks: { "l:a": "new" }, dur: 2200 });
  S.s.out = ["3"];
  S.snap({ line: "g_pr", note: "a.length() langsung bisa dipakai → 3", tone: "done", marks: { "l:a": "ok" }, dur: 1800 });
  steps.push(S.take());

  // 4 — generic class
  S.s.code = "stack";
  S.s.out = [];
  S.s.loose = [];
  S.s.objects = [];
  S.s.vars = [];
  S.s.classes = [stackCls()];
  S.snap({ line: "c_cls", note: "GenericStack<E>: E adalah parameter tipe", marks: { "c:GS": "new" }, dur: 2000 });
  S.snap({ line: ["c_push", "c_pop"], note: "push menerima E, pop mengembalikan E", marks: { "c:GS.m:push": "hl", "c:GS.m:pop": "hl", "c:GS.m:list": "hl" }, dur: 2200 });
  steps.push(S.take());

  // 5 — SOLUSI: GenericStack<String>
  S.s.objects = [{ id: "st1", title: "GenericStack<String>", ...O1, theme: "teal", attrs: [] }];
  S.s.vars = [{ id: "stack1", label: "stack1", u: O1.u - 0.7, v: 2.4, to: "st1" }];
  S.snap({ line: "s1", note: "E = String", marks: { "o:st1": "new" }, dur: 1500 });
  const t1 = [];
  [["p1", "\"London\""], ["p2", "\"Paris\""], ["p3", "\"Berlin\""]].forEach(([ln, v], i) => {
    t1.push(v);
    S.s.objects[0].attrs = stackAttrs(t1);
    S.snap({ line: ln, note: "push(" + v + ")", flow: { path: ["v:stack1", "o:st1", "c:GS.m:push"] }, marks: { ["o:st1.a:[" + i + "]"]: "new", "c:GS.m:push": "hl" }, dur: 1300 });
  });
  S.snap({ line: "pop1", note: "pop() mengambil yang paling atas", marks: { "o:st1.a:[2]": "hl", "c:GS.m:pop": "hl" }, dur: 1400 });
  t1.pop();
  S.s.objects[0].attrs = stackAttrs(t1);
  S.s.out = ["Berlin"];
  S.snap({ line: "pop1", note: "Masuk terakhir, keluar pertama: Berlin", tone: "done", flow: { path: ["v:stack1", "o:st1", "c:GS.m:pop"] }, marks: { "c:GS.m:pop": "ok" }, dur: 2000 });
  S.s.out.push("2");
  S.snap({ line: "sz1", note: "Sisa 2 elemen", tone: "done", marks: { "c:GS.m:size": "ok" }, dur: 1500 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 6 — GenericStack<Integer>
  S.s.code = "stack2";
  S.s.objects.push({ id: "st2", title: "GenericStack<Integer>", ...O2, theme: "violet", attrs: [] });
  S.s.vars.push({ id: "stack2", label: "stack2", u: O2.u - 0.2, v: 2.9, to: "st2" });
  S.snap({ line: "s2", note: "Class yang sama, sekarang E = Integer", marks: { "o:st2": "new" }, dur: 1900 });
  const t2 = [];
  [["q1", "1"], ["q2", "2"], ["q3", "3"]].forEach(([ln, v], i) => {
    t2.push(v);
    S.s.objects[1].attrs = stackAttrs(t2);
    S.snap({ line: ln, note: i === 0 ? "int 1 dibungkus otomatis menjadi Integer (autoboxing)" : "push(" + v + ")", flow: { path: ["v:stack2", "o:st2", "c:GS.m:push"] }, marks: { ["o:st2.a:[" + i + "]"]: "new" }, dur: i === 0 ? 2200 : 1100 });
  });
  t2.pop();
  S.s.objects[1].attrs = stackAttrs(t2);
  S.s.loose = [{ id: "x", text: "int x = 13", u: O2.u + 1.2, v: 3.2 }];
  S.s.out.push("13");
  S.snap({ line: ["x", "px"], note: "pop() memberi Integer 3, langsung dijumlah: 3 + 10 = 13", tone: "done", flow: { path: ["v:stack2", "o:st2", "c:GS.m:pop"] }, marks: { "l:x": "new", "c:GS.m:pop": "ok" }, dur: 2500 });
  steps.push(S.take());

  // 7 — KASUS: tipe salah
  S.s.code = "salah";
  S.s.out = [];
  S.s.loose = [];
  S.s.objects = [{ id: "st1", title: "GenericStack<String>", ...O1, theme: "teal", attrs: stackAttrs(["\"London\""]) }];
  S.s.vars = [{ id: "stack1", label: "stack1", u: O1.u - 0.7, v: 2.4, to: "st1" }];
  S.snap({ line: "p1", note: "stack1 berisi \"London\"", marks: { "o:st1.a:[0]": "hl" }, dur: 1400 });
  S.s.loose = [{ id: "one", text: "1 (int)", u: 0.4, v: 1.6 }];
  S.s.out = ["!Main.java:" + lineOf("salah", "bad") + ": error: incompatible types: int cannot be converted to String"];
  S.snap({ line: "bad", note: "push(1) ke tumpukan String: ditolak compiler", tone: "alert", flow: { path: ["l:one", "o:st1"], kind: "err" }, marks: { "l:one": "err", "c:GS.m:push": "miss" }, dur: 2600 });
  steps.push(S.take());

  // 8 — KASUS: tipe primitif
  S.s.code = "prim";
  S.s.objects = [];
  S.s.vars = [];
  S.s.loose = [{ id: "int", text: "E = int ?", u: 1.6, v: 0.8 }];
  S.s.out = [];
  S.snap({ line: "s3", note: "Bisakah E diisi int?", marks: { "l:int": "hl" }, dur: 1600 });
  S.s.out = ["!Main.java:" + lineOf("prim", "s3") + ": error: unexpected type", "!  required: reference", "!  found:    int"];
  S.snap({ line: "s3", note: "Tidak: E harus tipe objek. Pakai Integer, bukan int", tone: "alert", marks: { "l:int": "err", "c:GS": "miss" }, dur: 2600 });
  steps.push(S.take());

  // 9 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: "c_cls", note: "Satu class, banyak tipe, diperiksa saat kompilasi", tone: "done", marks: { "c:GS": "ok" }, dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "generic-class",
    renderer: "oop",
    lang: "java",
    title: "Generic Class & Type Safety",
    subtitle: "Daftar yang boleh diisi apa saja baru ketahuan salah saat program crash. Generic memindahkan kesalahan itu ke saat kompilasi.",
    minutes: 15,
    level: "Menengah",
    lo: "LO 2, LO 4",
    learn: [
      { text: "Kenapa ArrayList tanpa tipe bisa crash saat runtime", at: 0 },
      { text: "Type safety: `ArrayList<String>` menolak tipe lain saat kompilasi", at: 1 },
      { text: "Tidak perlu casting saat mengambil data", at: 2 },
      { text: "Membuat generic class `GenericStack<E>`", at: 3 },
      { text: "Satu class untuk String dan Integer, plus autoboxing", at: 5 }
    ],
    metrics: [
      { key: "cast", label: "Casting manual", icon: "( )" },
      { key: "obj", label: "Objek", icon: "▣" },
      { key: "cerr", label: "Error kompilasi", icon: "!" },
      { key: "rerr", label: "Crash runtime", icon: "✕" }
    ],
    legend: [
      { color: "#14b8a6", label: "Generic class / objek" },
      { color: "#f59e0b", label: "Tanpa tipe" },
      { color: "#6366f1", round: true, label: "Aliran data" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Tanpa tipe", title: "Daftar yang menerima apa saja",
        text: [
          "`ArrayList` tanpa tipe menyimpan semuanya sebagai `Object`. Kita memasukkan teks `\"Red\"` lalu angka `1`, dan compiler **diam saja**, hanya memberi catatan *unchecked*.",
          "Masalahnya muncul belakangan. Saat elemen [1] diambil dan di-*cast* (dipaksa) menjadi String, program **crash** dengan `ClassCastException`. Kesalahan baru ketahuan ketika program sudah dipakai."
        ],
        callout: { type: "ANALOGI", text: "Lemari arsip tanpa label: siapa pun bisa memasukkan map apa saja. Baru ketahuan salah isi ketika kita membutuhkan map itu." },
        changed: [["+", "ArrayList berisi \"Red\" dan 1"], ["+", "Crash: ClassCastException"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "<String>", title: "Type safety dengan <String>",
        text: [
          "**Generic** memungkinkan kita menyebut tipe isi: `ArrayList<String>` artinya *daftar yang hanya berisi String*. Tanda `<>` di sisi kanan (*diamond*) membiarkan Java menyimpulkan tipenya.",
          "Sekarang `list.add(1)` **ditolak compiler**: *incompatible types*. Kesalahan yang sama ketahuan **sebelum program berjalan**. Inilah **type safety**, keuntungan utama generic menurut slide."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Slide menulis `list.add(new Integer(1))`. Hasilnya sama-sama ditolak. `new Integer(...)` sudah usang di Java terbaru; cukup tulis `1`." },
        changed: [["~", "ArrayList → ArrayList<String>"], ["+", "Error kompilasi: incompatible types"], ["~", "Crash runtime 1 → 0"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Tanpa cast", title: "Tidak perlu casting",
        text: [
          "Karena compiler tahu isinya pasti String, `list.get(0)` langsung bertipe String. Tidak perlu lagi menulis `(String)` setiap kali mengambil data.",
          "`a.length()` bisa langsung dipanggil dan mencetak `3`. Slide menyebut ini keuntungan kedua: *individual type casting is not needed*."
        ],
        changed: [["~", "Casting manual 2 → 0"], ["+", "Output: 3"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Generic class", title: "Membuat generic class",
        text: [
          "Kita juga bisa membuat class generic sendiri. `GenericStack<E>` adalah tumpukan (stack) dengan **parameter tipe** `E`. Huruf `E` (element) hanyalah nama sementara untuk tipe yang belum ditentukan.",
          "Di dalam class, `E` dipakai seperti tipe biasa: `push(E o)` menerima E, `pop()` dan `peek()` mengembalikan E. Isinya disimpan di `ArrayList<E>`."
        ],
        callout: { type: "ANALOGI", text: "Cetakan kue dengan tulisan \"rasa: ___\". Cetakannya satu, rasanya diisi saat kue dibuat: cokelat, keju, atau pandan." },
        changed: [["+", "class GenericStack<E>"], ["+", "push(E), pop(), peek(), getSize()"]],
        frames: steps[3]
      },
      {
        kind: "SOLUSI", short: "Stack String", title: "GenericStack<String>",
        text: [
          "Contoh slide: `GenericStack<String> stack1` lalu push `\"London\"`, `\"Paris\"`, `\"Berlin\"`. Saat objek dibuat, `E` diganti `String`.",
          "Stack bekerja dengan prinsip **LIFO** (*last in, first out*): `pop()` mengambil yang terakhir masuk, yaitu `Berlin`. Sisanya `2` elemen."
        ],
        changed: [["+", "Objek GenericStack<String>"], ["+", "Output: Berlin, 2"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "Stack Integer", title: "Satu class, tipe berbeda",
        text: [
          "Class yang **sama** dipakai untuk angka: `GenericStack<Integer> stack2`. Ini keuntungan **code reuse**: ditulis sekali, dipakai untuk tipe apa pun.",
          "`stack2.push(1)`: angka `int` 1 otomatis dibungkus menjadi objek `Integer` (**autoboxing**). `stack2.pop() + 10` langsung menghasilkan `13`, tanpa casting."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Interface juga bisa generic, cara menulisnya sama: `interface Nama<E> { … }`. Contoh yang sudah sering dipakai: `List<E>` dan `Comparable<T>` (dibahas di pelajaran berikutnya)." },
        changed: [["+", "Objek GenericStack<Integer>"], ["~", "Objek 1 → 2"], ["+", "Output: 13"]],
        frames: steps[5]
      },
      {
        kind: "KASUS", short: "Tipe salah", title: "Kasus: push angka ke stack String",
        text: [
          "`stack1` dideklarasikan `GenericStack<String>`. Bagaimana kalau seseorang menulis `stack1.push(1)`?",
          "Ditolak compiler: *int cannot be converted to String*. Seandainya stack memakai `Object`, kode ini lolos dan baru crash saat dipakai, persis seperti langkah 1."
        ],
        callout: { type: "IDE KUNCI", text: "Lebih baik error saat kompilasi daripada crash saat runtime. Generic memindahkan kesalahan tipe ke compiler." },
        changed: [["+", "Error kompilasi: incompatible types"]],
        frames: steps[6]
      },
      {
        kind: "KASUS", short: "Tipe primitif", title: "Kasus: GenericStack<int>",
        text: [
          "Parameter tipe hanya boleh diisi **tipe objek** (reference type), bukan tipe primitif seperti `int`, `double`, atau `char`.",
          "`GenericStack<int>` ditolak: *unexpected type, required: reference, found: int*. Gunakan pembungkusnya: `Integer`, `Double`, `Character`. Autoboxing yang mengurus konversinya."
        ],
        changed: [["+", "Error kompilasi: unexpected type"]],
        frames: steps[7]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Generic membuat satu class bisa dipakai untuk banyak tipe, dan compiler memastikan setiap objek hanya diisi tipe yang benar."],
        bullets: [
          "Tanpa generic, kesalahan tipe baru ketahuan saat runtime (ClassCastException).",
          "`ArrayList<String>`: tipe lain ditolak saat kompilasi (type safety).",
          "Tidak perlu casting saat mengambil data.",
          "Generic class `GenericStack<E>`: E diganti tipe nyata saat objek dibuat.",
          "Parameter tipe harus tipe objek: Integer, bukan int."
        ],
        quiz: [
          { q: "Apa keuntungan utama `ArrayList<String>` dibanding `ArrayList` tanpa tipe?", options: ["Program berjalan lebih cepat", "Kesalahan tipe ketahuan saat kompilasi", "Bisa menyimpan semua tipe", "Tidak perlu import"], answer: 1, why: "Generic memberi type safety: compiler menolak tipe yang salah sebelum program berjalan." },
          { q: "`GenericStack<String> s` lalu push \"A\", \"B\", \"C\". `s.pop()` menghasilkan…", options: ["\"A\"", "\"B\"", "\"C\"", "Error"], answer: 2, why: "Stack bersifat LIFO: yang terakhir masuk keluar pertama." },
          { q: "Deklarasi mana yang ditolak compiler?", options: ["GenericStack<Integer> s", "GenericStack<String> s", "GenericStack<int> s", "GenericStack<Double> s"], answer: 2, why: "Parameter tipe harus tipe objek; int adalah tipe primitif." }
        ],
        changed: [],
        frames: steps[8]
      }
    ],
    next: "Pelajaran berikutnya: **Generic Method & Bounded Type**, yaitu satu method yang bisa mencetak dan membandingkan array tipe apa pun."
  });
})();
