/* Pelajaran: Generic Method & Bounded Type (Modul 10 · Sesi 10 · LO 2, LO 4)
 * Mengikuti slide "Generic Methods": public static <E> void print(E[] list),
 * GenericMethodDemo.<Integer>print(integers) dan print(integers). Data dari Liang Listing 19.2.
 * max dengan <E extends Comparable<E>> (bounded generic type) dari Liang Bab 19.
 * Semua output dan pesan error sudah dicocokkan dengan javac/java 21.
 */
(function () {
  const DEMO = { u: -3.4, v: 0 };
  const AI = { u: 2.6, v: -1.6 }, AS = { u: 2.2, v: 2.4 }, AD = { u: 5.6, v: -0.6 };
  const CU = 0.2, CV = [-1.6, -0.4, 0.8, 2.0];

  const M = {
    pi: { id: "pi", label: "printInteger(Integer[])", kind: "method" },
    ps: { id: "ps", label: "printString(String[])", kind: "method" },
    pg: { id: "pg", label: "<E> void print(E[])", kind: "method" },
    mx: { id: "mx", label: "<E> E max(E[])", kind: "method" },
    mb: { id: "mx", label: "<E extends Comparable<E>> E max(E[])", kind: "method" }
  };
  const demo = (...ks) => ({ id: "D", title: "GenericMethodDemo", ...DEMO, theme: "blue", members: ks.map((k) => M[k]) });
  const arrInt = () => ({ id: "ai", title: "Integer[]", ...AI, theme: "sand", attrs: [["isi", "1, 2, 3, 4, 5"]] });
  const arrStr = () => ({ id: "as", title: "String[]", ...AS, theme: "sand", attrs: [["isi", "London … Austin"]] });
  const arrDbl = () => ({ id: "ad", title: "Double[]", ...AD, theme: "sand", attrs: [["isi", "3.5, 2.0"]] });
  const vI = () => ({ id: "integers", label: "integers", u: AI.u + 1.3, v: AI.v - 0.2, to: "ai" });
  const vS = () => ({ id: "strings", label: "strings", u: AS.u + 1.2, v: AS.v + 1.2, to: "as" });
  const vD = () => ({ id: "nilai", label: "nilai", u: AD.u + 1.0, v: AD.v + 1.3, to: "ad" });
  const call = (id, text, i) => ({ id, text, u: CU, v: CV[i], cls: "call" });

  // ---------- kode ----------
  const MAIN0 = [["", ""], ["", "    public static void main(String[] args) {"],
    ["ai", "        Integer[] integers = {1, 2, 3, 4, 5};"],
    ["as", "        String[] strings = {\"London\", \"Paris\", \"New York\", \"Austin\"};"]];
  const END = [["", "    }"], ["", "}"]];
  const PRINT = (mark) => [
    [(mark ? "+" : "") + "pg", "    public static <E> void print(E[] list) {"],
    ["pgb", "        for (E x : list) System.out.print(x + \" \");"],
    ["", "        System.out.println();"],
    ["", "    }"]
  ];
  const MAXB = (head) => [
    [head[0], head[1]],
    ["mx1", "        E m = list[0];"],
    ["mx2", "        for (E x : list)"],
    ["mx3", "            if (x.compareTo(m) > 0) m = x;"],
    ["mx4", "        return m;"],
    ["", "    }"]
  ];
  const CODE = {
    dup: [["k", "public class GenericMethodDemo {"],
      ["pi", "    public static void printInteger(Integer[] list) {"],
      ["pib", "        for (Integer x : list) System.out.print(x + \" \");"],
      ["", "        System.out.println();"],
      ["", "    }"],
      ["ps", "    public static void printString(String[] list) {"],
      ["psb", "        for (String x : list) System.out.print(x + \" \");"],
      ["", "        System.out.println();"],
      ["", "    }"],
      ...MAIN0,
      ["c1", "        printInteger(integers);"],
      ["c2", "        printString(strings);"],
      ...END],
    gen: [["k", "public class GenericMethodDemo {"], ...PRINT(true), ...MAIN0,
      ["+c1", "        GenericMethodDemo.<Integer>print(integers);"],
      ["+c2", "        GenericMethodDemo.<String>print(strings);"],
      ...END],
    infer: [["k", "public class GenericMethodDemo {"], ...PRINT(false), ...MAIN0,
      ["+ad", "        Double[] nilai = {3.5, 2.0};"],
      ["+c1", "        print(integers);"],
      ["+c2", "        print(strings);"],
      ["+c3", "        print(nilai);"],
      ...END],
    wrong: [["k", "public class GenericMethodDemo {"], ...PRINT(false), ...MAIN0,
      ["+c4", "        GenericMethodDemo.<String>print(integers);"],
      ...END],
    max: [["k", "public class GenericMethodDemo {"], ...MAXB(["+mx", "    public static <E> E max(E[] list) {"]), ...MAIN0,
      ["m1", "        System.out.println(max(integers));"],
      ...END],
    bound: [["k", "public class GenericMethodDemo {"], ...MAXB(["+mx", "    public static <E extends Comparable<E>> E max(E[] list) {"]), ...MAIN0,
      ["m1", "        System.out.println(max(integers));"],
      ["m2", "        System.out.println(max(strings));"],
      ...END],
    campur: [["k", "public class GenericMethodDemo {"], ...MAXB(["mx", "    public static <E extends Comparable<E>> E max(E[] list) {"]), ...MAIN0,
      ["+oc", "        Object[] campur = {1, \"Paris\"};"],
      ["+m3", "        System.out.println(max(campur));"],
      ...END]
  };
  const lineOf = (ver, id) => CODE[ver].findIndex((l) => l[0].replace(/^\+/, "") === id) + 1;
  const ERR = (ver, id, msg) => "!GenericMethodDemo.java:" + lineOf(ver, id) + ": error: " + msg;

  // ---------- metrik ----------
  const metricsOf = (f) => {
    const d = (f.classes || []).find((c) => c.id === "D");
    const out = f.out || [];
    return {
      meth: d ? d.members.length : 0,
      types: f.types || 0,
      lines: out.filter((l) => !l.startsWith("!")).length,
      err: out.filter((l) => /^!\S+\.java:\d+: error/.test(l)).length
    };
  };

  const S = OOPStory({ classes: [demo("pi", "ps")], objects: [], vars: [], loose: [], out: [], code: "dup", types: 0 }, metricsOf);
  const steps = [];

  // 1 — MASALAH: dua method kembar
  S.s.objects = [arrInt(), arrStr()];
  S.s.vars = [vI(), vS()];
  S.snap({ line: ["ai", "as"], note: "Dua array: satu berisi Integer, satu berisi String", marks: { "o:ai": "new", "o:as": "new" }, dur: 1800 });
  S.s.loose = [call("c1", "printInteger(integers)", 0)];
  S.s.out = ["1 2 3 4 5"];
  S.s.types = 1;
  S.snap({ line: "c1", note: "Untuk Integer[] perlu printInteger", flow: { path: ["l:c1", "c:D.m:pi"] }, marks: { "c:D.m:pi": "ok" }, dur: 1900 });
  S.s.loose.push(call("c2", "printString(strings)", 1));
  S.s.out.push("London Paris New York Austin");
  S.s.types = 2;
  S.snap({ line: "c2", note: "Untuk String[] perlu printString", flow: { path: ["l:c2", "c:D.m:ps"] }, marks: { "c:D.m:ps": "ok" }, dur: 1900 });
  S.snap({ line: ["pib", "psb"], note: "Isinya sama persis, hanya tipenya yang beda. Double[] butuh method ketiga?", tone: "alert", marks: { "c:D.m:pi": "hl", "c:D.m:ps": "hl" }, dur: 2600 });
  steps.push(S.take());

  // 2 — generic method
  S.s.code = "gen";
  S.s.classes = [demo("pg")];
  S.s.loose = [];
  S.s.out = [];
  S.s.types = 0;
  S.snap({ line: "pg", note: "Satu method: <E> ditulis sebelum tipe kembalian void", marks: { "c:D.m:pg": "new" }, dur: 2300 });
  steps.push(S.take());

  // 3 — tipe ditulis eksplisit
  S.s.loose = [call("c1", "GenericMethodDemo.<Integer>print(integers)", 0)];
  S.s.out = ["1 2 3 4 5"];
  S.s.types = 1;
  S.snap({ line: "c1", note: "<Integer> di depan nama method: E = Integer", tone: "done", flow: { path: ["l:c1", "c:D.m:pg"] }, marks: { "c:D.m:pg": "ok", "o:ai": "hl" }, dur: 2300 });
  S.s.loose.push(call("c2", "GenericMethodDemo.<String>print(strings)", 1));
  S.s.out.push("London Paris New York Austin");
  S.s.types = 2;
  S.snap({ line: "c2", note: "<String>: method yang sama, E = String", tone: "done", flow: { path: ["l:c2", "c:D.m:pg"] }, marks: { "c:D.m:pg": "ok", "o:as": "hl" }, dur: 2300 });
  steps.push(S.take());

  // 4 — SOLUSI: inferensi tipe
  S.s.code = "infer";
  S.s.loose = [];
  S.s.out = [];
  S.s.types = 0;
  S.s.objects.push(arrDbl());
  S.s.vars.push(vD());
  S.snap({ line: "ad", note: "Array ketiga: Double[]", marks: { "o:ad": "new" }, dur: 1500 });
  [["c1", "print(integers)", "1 2 3 4 5", "ai"], ["c2", "print(strings)", "London Paris New York Austin", "as"], ["c3", "print(nilai)", "3.5 2.0", "ad"]].forEach(([id, t, o, arr], i) => {
    S.s.loose.push(call(id, t, i));
    S.s.out.push(o);
    S.s.types = i + 1;
    S.snap({ line: id, note: i === 0 ? "Cukup print(integers): compiler menyimpulkan E dari argumen" : i === 1 ? "E = String" : "E = Double: tidak perlu method baru", tone: "done", flow: { path: ["l:" + id, "c:D.m:pg"] }, marks: { "c:D.m:pg": "ok", ["o:" + arr]: "hl" }, dur: i === 0 ? 2400 : 1800 });
  });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 5 — KASUS: tipe eksplisit salah
  S.s.code = "wrong";
  S.s.objects = [arrInt(), arrStr()];
  S.s.vars = [vI(), vS()];
  S.s.loose = [call("c4", "GenericMethodDemo.<String>print(integers)", 1)];
  S.s.out = [];
  S.s.types = 0;
  S.snap({ line: "c4", note: "E dipaksa String, tetapi yang dikirim Integer[]", marks: { "o:ai": "hl" }, flow: { path: ["l:c4", "c:D.m:pg"], kind: "err" }, dur: 2000 });
  S.s.out = [ERR("wrong", "c4", "incompatible types: Integer[] cannot be converted to String[]")];
  S.snap({ line: "c4", note: "Ditolak compiler: tipe tidak cocok", tone: "alert", marks: { "l:c4": "err", "o:ai": "err" }, dur: 2400 });
  steps.push(S.take());

  // 6 — KASUS: max tanpa batasan
  S.s.code = "max";
  S.s.classes = [demo("mx")];
  S.s.loose = [];
  S.s.out = [];
  S.snap({ line: "mx", note: "Method baru: cari nilai terbesar di array apa pun", marks: { "c:D.m:mx": "new" }, dur: 1900 });
  S.s.out = [ERR("max", "mx3", "cannot find symbol"), "!  symbol:   method compareTo(E)", "!  E extends Object declared in method <E>max(E[])"];
  S.snap({ line: "mx3", note: "E bisa tipe apa saja. Tidak semua tipe punya compareTo", tone: "alert", marks: { "c:D.m:mx": "err" }, dur: 2700 });
  steps.push(S.take());

  // 7 — TEKNIK: bounded type
  S.s.code = "bound";
  S.s.classes = [demo("mb")];
  S.s.out = [];
  S.s.types = 0;
  S.snap({ line: "mx", note: "<E extends Comparable<E>>: E wajib bisa dibandingkan", marks: { "c:D.m:mx": "new" }, dur: 2300 });
  S.s.loose = [call("m1", "max(integers)", 0)];
  S.s.out = ["5"];
  S.s.types = 1;
  S.snap({ line: "m1", note: "Integer bisa dibandingkan → 5", tone: "done", flow: { path: ["l:m1", "c:D.m:mx"] }, marks: { "c:D.m:mx": "ok", "o:ai": "hl" }, dur: 2000 });
  S.s.loose.push(call("m2", "max(strings)", 1));
  S.s.out.push("Paris");
  S.s.types = 2;
  S.snap({ line: "m2", note: "String dibandingkan menurut abjad → Paris", tone: "done", flow: { path: ["l:m2", "c:D.m:mx"] }, marks: { "c:D.m:mx": "ok", "o:as": "hl" }, dur: 2200 });
  steps.push(S.take());

  // 8 — KASUS: Object[] ditolak
  S.s.code = "campur";
  S.s.loose = [];
  S.s.out = [];
  S.s.types = 0;
  S.s.objects = [{ id: "oc", title: "Object[]", ...AI, theme: "rose", attrs: [["isi", "1, \"Paris\""]] }];
  S.s.vars = [{ id: "campur", label: "campur", u: AI.u + 1.3, v: AI.v - 0.2, to: "oc" }];
  S.snap({ line: "oc", note: "Array campuran: angka dan teks", marks: { "o:oc": "new" }, dur: 1700 });
  S.s.loose = [call("m3", "max(campur)", 1)];
  S.s.out = [ERR("campur", "m3", "method max in class GenericMethodDemo cannot be applied to given types;"), "!  reason: inference variable E has incompatible bounds"];
  S.snap({ line: "m3", note: "Object bukan Comparable: ditolak sebelum program berjalan", tone: "alert", flow: { path: ["l:m3", "c:D.m:mx"], kind: "err" }, marks: { "l:m3": "err", "o:oc": "err" }, dur: 2600 });
  steps.push(S.take());

  // 9 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: "pg", note: "Satu method untuk banyak tipe, dengan batasan bila perlu", tone: "done", marks: { "c:D.m:pg": "ok" }, dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "generic-method",
    renderer: "oop",
    lang: "java",
    title: "Generic Method & Bounded Type",
    subtitle: "Dua method kembar yang hanya beda tipe bisa dilebur menjadi satu. Lalu kita batasi tipenya agar method boleh membandingkan isi array.",
    minutes: 15,
    level: "Menengah",
    lo: "LO 2, LO 4",
    learn: [
      { text: "Menulis generic method `<E> void print(E[] list)`", at: 1 },
      { text: "Memanggil dengan tipe eksplisit `<Integer>print(...)`", at: 2 },
      { text: "Inferensi tipe: cukup `print(integers)`", at: 3 },
      { text: "Bounded type `<E extends Comparable<E>>`", at: 6 },
      { text: "Kesalahan tipe yang ditangkap compiler", at: 4 }
    ],
    metrics: [
      { key: "meth", label: "Method", icon: "ƒ" },
      { key: "types", label: "Tipe dilayani", icon: "⧉" },
      { key: "lines", label: "Baris output", icon: "≡" },
      { key: "err", label: "Error kompilasi", icon: "!" }
    ],
    legend: [
      { color: "#38bdf8", label: "Class" },
      { color: "#f5c542", label: "Array" },
      { color: "#6366f1", round: true, label: "Pemanggilan" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Method kembar", title: "Dua method, isi sama persis",
        text: [
          "Kita ingin mencetak isi array. Untuk `Integer[]` ditulis `printInteger`, untuk `String[]` ditulis `printString`. Hasilnya benar: `1 2 3 4 5` dan `London Paris New York Austin`.",
          "Tetapi badan kedua method **sama persis**; yang berbeda hanya tipenya. Kalau nanti ada `Double[]`, kita harus menyalin method ketiga."
        ],
        changed: [["+", "printInteger dan printString"], ["+", "2 baris output"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "<E> print", title: "Generic method",
        text: [
          "**Generic method** adalah method yang punya parameter tipe sendiri. Caranya: tulis `<E>` **sebelum tipe kembalian**, tepat setelah `static`: `public static <E> void print(E[] list)`.",
          "Sekarang `E` bisa dipakai di dalam method seperti tipe biasa. Berbeda dengan generic class, `E` di sini hanya berlaku **di dalam method itu**."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Slide: generic method boleh static maupun non-static, dan constructor pun boleh generic." },
        changed: [["-", "printInteger, printString"], ["+", "<E> void print(E[] list)"], ["~", "Method 2 → 1"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Eksplisit", title: "Menyebut tipe saat memanggil",
        text: [
          "Untuk memanggilnya, slide menulis tipe nyata di dalam kurung sudut **sebelum nama method**: `GenericMethodDemo.<Integer>print(integers)`. Untuk panggilan ini, `E = Integer`.",
          "`GenericMethodDemo.<String>print(strings)` memakai method yang sama dengan `E = String`. Output-nya sama dengan dua method lama."
        ],
        changed: [["+", "Output: 1 2 3 4 5"], ["+", "Output: London Paris New York Austin"]],
        frames: steps[2]
      },
      {
        kind: "SOLUSI", short: "Inferensi", title: "Cukup print(integers)",
        text: [
          "Menulis `<Integer>` sebenarnya tidak wajib. Compiler bisa **menyimpulkan** (infer) `E` dari argumen: `print(integers)` berarti E = Integer.",
          "Array ketiga `Double[] nilai` langsung bisa dicetak: `3.5 2.0`. Satu method melayani **3 tipe** tanpa disalin. Inilah **code reuse**."
        ],
        callout: { type: "ANALOGI", text: "Satu mesin fotokopi bisa menggandakan surat, foto, atau formulir. Mesinnya tidak perlu tahu jenis kertasnya, cukup menyalin apa yang dimasukkan." },
        changed: [["+", "Double[] nilai"], ["~", "Tipe dilayani 2 → 3"]],
        frames: steps[3]
      },
      {
        kind: "KASUS", short: "Tipe salah", title: "Kasus: tipe eksplisit yang salah",
        text: [
          "Bagaimana jika ditulis `GenericMethodDemo.<String>print(integers)`? Kita memaksa `E = String`, padahal yang dikirim `Integer[]`.",
          "Compiler menolak: *Integer[] cannot be converted to String[]*. Generic method tetap **type safe**."
        ],
        changed: [["+", "Error kompilasi: incompatible types"]],
        frames: steps[4]
      },
      {
        kind: "KASUS", short: "compareTo?", title: "Kasus: mencari nilai terbesar",
        text: [
          "Kita buat `<E> E max(E[] list)` untuk mencari elemen terbesar. Di dalamnya ada `x.compareTo(m)`.",
          "Compiler menolak: *cannot find symbol: method compareTo(E)*. Alasannya, `E` boleh **tipe apa saja**, termasuk tipe yang tidak bisa dibandingkan. Compiler tidak mau mengambil risiko."
        ],
        changed: [["+", "<E> E max(E[])"], ["+", "Error kompilasi: cannot find symbol"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "extends", title: "Bounded type: batasi E",
        text: [
          "Solusinya **membatasi** E: `<E extends Comparable<E>>`, artinya *E boleh tipe apa saja asalkan bisa dibandingkan*. `Comparable<E>` sendiri adalah contoh **generic interface**.",
          "`max(integers)` menghasilkan `5`. `max(strings)` menghasilkan `Paris`, karena String dibandingkan menurut abjad: Austin < London < New York < Paris."
        ],
        callout: { type: "IDE KUNCI", text: "`<E>` = tipe apa saja. `<E extends X>` = tipe apa saja yang merupakan X atau turunannya. Batasan membuka akses ke method milik X." },
        changed: [["~", "<E> → <E extends Comparable<E>>"], ["+", "Output: 5, Paris"]],
        frames: steps[6]
      },
      {
        kind: "KASUS", short: "Object[]", title: "Kasus: array campuran",
        text: [
          "`Object[] campur = {1, \"Paris\"}`: angka dan teks dalam satu array. Bisakah dicari yang terbesar?",
          "Tidak. `Object` bukan `Comparable`, jadi tidak memenuhi batasan E. Compiler menolak: *inference variable E has incompatible bounds*. Membandingkan angka dengan teks memang tidak bermakna."
        ],
        changed: [["+", "Error kompilasi: incompatible bounds"]],
        frames: steps[7]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Generic method menghapus method kembar: satu method melayani banyak tipe, dan batasan `extends` memastikan tipe itu punya kemampuan yang dibutuhkan."],
        bullets: [
          "Generic method: `<E>` ditulis sebelum tipe kembalian.",
          "Panggil eksplisit `Kelas.<Integer>print(...)` atau biarkan compiler menyimpulkan.",
          "Parameter tipe method hanya berlaku di dalam method itu.",
          "`<E extends Comparable<E>>` membatasi E agar bisa dibandingkan.",
          "Tipe yang tidak cocok ditolak saat kompilasi."
        ],
        quiz: [
          { q: "Di mana `<E>` ditulis pada generic method static?", options: ["Setelah nama method", "Sebelum tipe kembalian, setelah static", "Di akhir parameter", "Di nama class"], answer: 1, why: "Contoh slide: public static <E> void print(E[] list)." },
          { q: "Kenapa `x.compareTo(m)` ditolak pada `<E> E max(E[] list)`?", options: ["compareTo tidak ada di Java", "E bisa tipe apa saja, belum tentu punya compareTo", "Array tidak boleh generic", "Method static tidak boleh generic"], answer: 1, why: "Tanpa batasan, E dianggap Object; perlu <E extends Comparable<E>>." },
          { q: "`max(new String[]{\"Medan\", \"Aceh\", \"Binjai\"})` dengan versi bounded menghasilkan…", options: ["Aceh", "Binjai", "Medan", "Error"], answer: 2, why: "String dibandingkan menurut abjad; Medan paling akhir." }
        ],
        changed: [],
        frames: steps[8]
      }
    ],
    next: "Latihan: buat generic method `<E> void tukar(E[] a, int i, int j)` yang menukar dua elemen array, lalu coba dengan Integer[] dan String[]."
  });
})();
