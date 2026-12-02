/* Pelajaran: Exception: try & except (Modul 05 · Teori 10–11 · Lab 8 · LO 3)
 * Mengikuti slide Session 10 "Exceptions": ZeroDivisionError, try-except, kalkulator pembagian, blok else,
 * FileNotFoundError, menghitung kata, banyak file, failing silently, dan memutuskan error mana yang dilaporkan.
 * Traceback dan output dicocokkan dengan Python 3.13. Kasus ValueError ('lima') adalah contoh tambahan.
 * Jumlah kata alice/moby_dick/little_women adalah angka buku Python Crash Course (teks Project Gutenberg);
 * logika programnya diuji dengan file pengganti.
 */
(function () {
  const TRY = { u: -3.8, v: -0.8 }, EXC = { u: 0.2, v: 2.2 }, ELS = { u: 3.6, v: -1.6 };
  const block = (id, title, u, v, theme, lines) => ({ id, title, u, v, theme, kind: "block", members: lines.map((t, i) => ({ id: "s" + i, label: t, kind: i ? "method" : "attr" })) });
  const errObj = (name, msg, pos) => ({ id: "e", title: name, ...(pos || { u: -0.6, v: -2.4 }), theme: "rose", attrs: [["pesan", msg]] });
  const val = (id, text, u, v, cls) => ({ id, text, u, v, cls: cls || "val" });
  const tb = (file, line, code, mark, err) => ["!Traceback (most recent call last):", "!  File \"" + file + "\", line " + line + ", in <module>", "!    " + code, ...(mark ? ["!    " + mark] : []), "!" + err];

  // ---------- kode ----------
  const CALC_HEAD = [
    ["h1", "print(\"Give me two numbers, and I'll divide them.\")"],
    ["h2", "print(\"Enter 'q' to quit.\")"],
    ["", ""],
    ["wh", "while True:"],
    ["in1", "    first_number = input(\"\\nFirst number: \")"],
    ["q1", "    if first_number == 'q':"],
    ["q1", "        break"],
    ["in2", "    second_number = input(\"Second number: \")"],
    ["q2", "    if second_number == 'q':"],
    ["q2", "        break"]
  ];
  const COUNT = (silent) => [
    ["imp", "from pathlib import Path"],
    ["", ""],
    ["def", "def count_words(path):"],
    ["", "    \"\"\"Count the approximate number of words in a file.\"\"\""],
    ["try", "    try:"],
    ["rd", "        contents = path.read_text(encoding='utf-8')"],
    ["ex", "    except FileNotFoundError:"],
    silent ? ["+msg", "        pass"] : ["msg", "        print(f\"Sorry, the file {path} does not exist.\")"],
    ["el", "    else:"],
    ["sp", "        words = contents.split()"],
    ["", "        num_words = len(words)"],
    ["pr", "        print(f\"The file {path} has about {num_words} words.\")"],
    ["", ""],
    ["fl", "filenames = ['alice.txt', 'siddhartha.txt', 'moby_dick.txt',"],
    ["fl", "             'little_women.txt']"],
    ["for", "for filename in filenames:"],
    ["", "    path = Path(filename)"],
    ["call", "    count_words(path)"]
  ];
  const CODE = {
    zero: [["p", "print(5/0)"]],
    try1: [["+t", "try:"], ["p", "    print(5/0)"], ["+e", "except ZeroDivisionError:"], ["+m", "    print(\"You can't divide by zero!\")"]],
    calc: [...CALC_HEAD,
      ["div", "    answer = int(first_number) / int(second_number)"],
      ["pr", "    print(answer)"]],
    calc2: [...CALC_HEAD,
      ["+t", "    try:"],
      ["div", "        answer = int(first_number) / int(second_number)"],
      ["+e", "    except ZeroDivisionError:"],
      ["+m", "        print(\"You can't divide by 0!\")"],
      ["+el", "    else:"],
      ["pr", "        print(answer)"]],
    calc3: [...CALC_HEAD,
      ["t", "    try:"],
      ["div", "        answer = int(first_number) / int(second_number)"],
      ["e", "    except ZeroDivisionError:"],
      ["m", "        print(\"You can't divide by 0!\")"],
      ["+e2", "    except ValueError:"],
      ["+m2", "        print(\"Masukkan angka, bukan huruf!\")"],
      ["el", "    else:"],
      ["pr", "        print(answer)"]],
    alice: [["imp", "from pathlib import Path"], ["", ""], ["pa", "path = Path('alice.txt')"], ["rd", "contents = path.read_text(encoding='utf-8')"]],
    alice2: [["imp", "from pathlib import Path"], ["", ""], ["pa", "path = Path('alice.txt')"],
      ["+t", "try:"], ["rd", "    contents = path.read_text(encoding='utf-8')"],
      ["+e", "except FileNotFoundError:"], ["+m", "    print(f\"Sorry, the file {path} does not exist.\")"]],
    alice3: [["imp", "from pathlib import Path"], ["", ""], ["pa", "path = Path('alice.txt')"],
      ["t", "try:"], ["rd", "    contents = path.read_text(encoding='utf-8')"],
      ["e", "except FileNotFoundError:"], ["m", "    print(f\"Sorry, the file {path} does not exist.\")"],
      ["+el", "else:"], ["+cm", "    # Count the approximate number of words in the file:"],
      ["+sp", "    words = contents.split()"], ["+nw", "    num_words = len(words)"],
      ["+pr", "    print(f\"The file {path} has about {num_words} words.\")"]],
    multi: COUNT(false),
    silent: COUNT(true)
  };
  const lineOf = (ver, id) => CODE[ver].findIndex((l) => l[0].replace(/^\+/, "") === id) + 1;

  // ---------- metrik ----------
  const metricsOf = (f) => {
    const out = f.out || [];
    return { tb: out.filter((l) => l === "!Traceback (most recent call last):").length, handled: f.handled || 0, out: out.filter((l) => !l.startsWith("!") && l !== "").length };
  };
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], out: [], code: "zero", handled: 0 }, metricsOf);
  const steps = [];

  // 1 — MASALAH: traceback
  S.s.loose = [val("op", "5 / 0", -1.2, 0.8, "call")];
  S.snap({ line: "p", note: "Membagi dengan nol: Python tidak tahu harus berbuat apa", marks: { "l:op": "hl" }, dur: 1800 });
  S.s.objects = [errObj("ZeroDivisionError", "division by zero")];
  S.s.out = tb("division_calculator.py", 1, "print(5/0)", "      ~^~", "ZeroDivisionError: division by zero");
  S.snap({ line: "p", note: "Python membuat objek exception, lalu program berhenti dengan traceback", tone: "alert", flow: { path: ["l:op", "o:e"], kind: "err" }, marks: { "o:e": "new" }, dur: 2700 });
  steps.push(S.take());

  // 2 — try-except
  S.s.code = "try1";
  S.s.out = [];
  S.s.objects = [];
  S.s.loose = [];
  const tryB = (lines) => block("try", "try:", TRY.u, TRY.v, "blue", lines);
  const excB = (title, lines, theme) => block("exc", title, EXC.u, EXC.v, theme || "rose", lines);
  S.s.classes = [tryB(["print(5/0)"]), excB("except ZeroDivisionError:", ["print(\"You can't…\")"])];
  S.snap({ line: ["t", "e"], note: "try: coba jalankan · except: rencana cadangan bila error tertentu terjadi", marks: { "c:try": "new", "c:exc": "new" }, dur: 2400 });
  S.s.objects = [errObj("ZeroDivisionError", "division by zero")];
  S.snap({ line: "p", note: "Error terjadi di dalam try…", tone: "alert", flow: { path: ["c:try.m:s0", "o:e"], kind: "err" }, marks: { "c:try.m:s0": "err", "o:e": "new" }, dur: 1900 });
  S.s.out = ["You can't divide by zero!"];
  S.s.handled = 1;
  S.snap({ line: ["e", "m"], note: "…ditangkap except yang cocok: pesan ramah, tanpa traceback", tone: "done", flow: { path: ["o:e", "c:exc"] }, marks: { "c:exc": "ok" }, dur: 2400 });
  steps.push(S.take());

  // 3 — KASUS: kalkulator crash
  S.s.code = "calc";
  S.s.classes = [];
  S.s.objects = [];
  S.s.handled = 0;
  S.s.out = ["Give me two numbers, and I'll divide them.", "Enter 'q' to quit.", "", "First number: 5", "Second number: 2", "2.5"];
  S.s.loose = [val("a", "first_number = '5'", 0.6, -1.6), val("b", "second_number = '2'", 0.6, 0.2)];
  S.snap({ line: ["div", "pr"], note: "5 / 2 = 2.5, perulangan meminta angka lagi", tone: "done", dur: 2000 });
  S.s.loose = [val("a", "first_number = '5'", 0.6, -1.6), val("b", "second_number = '0'", 0.6, 0.2)];
  S.s.out.push("", "First number: 5", "Second number: 0");
  S.snap({ line: "in2", note: "Pengguna memasukkan 0", marks: { "l:b": "hl" }, dur: 1500 });
  S.s.objects = [errObj("ZeroDivisionError", "division by zero", { u: 3.4, v: -0.6 })];
  S.s.out.push(...tb("division_calculator.py", lineOf("calc", "div"), "answer = int(first_number) / int(second_number)", "         ~~~~~~~~~~~~~~~~~~^~~~~~~~~~~~~~~~~~~~", "ZeroDivisionError: division by zero"));
  S.snap({ line: "div", note: "Crash: perulangan ikut berhenti, dan pengguna melihat isi kode program", tone: "alert", flow: { path: ["l:b", "o:e"], kind: "err" }, marks: { "o:e": "new", "l:b": "err" }, dur: 2800 });
  steps.push(S.take());

  // 4 — SOLUSI: try-except-else
  S.s.code = "calc2";
  S.s.objects = [];
  S.s.out = ["Give me two numbers, and I'll divide them.", "Enter 'q' to quit."];
  S.s.classes = [tryB(["answer = int(…) / int(…)"]), excB("except ZeroDivisionError:", ["print(\"You can't divide by 0!\")"]), block("els", "else:", ELS.u, ELS.v, "teal", ["print(answer)"])];
  S.s.loose = [];
  S.snap({ line: ["t", "e", "el"], note: "else: hanya jalan bila try berhasil", marks: { "c:els": "new" }, dur: 2100 });
  S.s.loose = [val("b", "5 / 0", -0.6, -2.6, "call")];
  S.s.objects = [errObj("ZeroDivisionError", "division by zero", { u: -0.4, v: 0.6 })];
  S.s.out.push("", "First number: 5", "Second number: 0", "You can't divide by 0!");
  S.s.handled = 1;
  S.snap({ line: ["div", "m"], note: "5 / 0 → except: pesan ramah, perulangan TETAP jalan", tone: "done", flow: { path: ["c:try.m:s0", "o:e", "c:exc"] }, marks: { "c:exc": "ok" }, dur: 2600 });
  S.s.objects = [];
  S.s.loose = [val("b", "5 / 2", -0.6, -2.6, "call")];
  S.s.out.push("", "First number: 5", "Second number: 2", "2.5");
  S.snap({ line: ["div", "el", "pr"], note: "5 / 2 berhasil → else mencetak 2.5", tone: "done", flow: { path: ["c:try.m:s0", "c:els"] }, marks: { "c:els": "ok" }, dur: 2300 });
  S.s.loose = [];
  S.s.out.push("", "First number: q");
  S.snap({ line: "q1", note: "q → break: program selesai dengan normal", dur: 1700 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 5 — KASUS: ValueError
  S.s.out = ["Give me two numbers, and I'll divide them.", "Enter 'q' to quit.", "", "First number: lima", "Second number: 2"];
  S.s.loose = [val("b", "int('lima')", -0.6, -2.6, "call")];
  S.s.objects = [errObj("ValueError", "invalid literal for int()", { u: -0.4, v: 0.6 })];
  S.snap({ line: "div", note: "Pengguna mengetik huruf: int('lima') gagal dengan ValueError", tone: "alert", flow: { path: ["c:try.m:s0", "o:e"], kind: "err" }, marks: { "o:e": "new" }, dur: 2300 });
  S.s.out.push(...tb("division_calculator.py", lineOf("calc2", "div"), "answer = int(first_number) / int(second_number)", "         ~~~^^^^^^^^^^^^^^", "ValueError: invalid literal for int() with base 10: 'lima'"));
  S.snap({ line: "e", note: "except ZeroDivisionError tidak cocok → tetap crash", tone: "alert", marks: { "c:exc": "miss" }, dur: 2400 });
  S.s.code = "calc3";
  S.s.classes = [tryB(["answer = int(…) / int(…)"]), excB("except ZeroDivisionError:", ["print(\"You can't divide by 0!\")"]),
    block("exc2", "except ValueError:", 4.2, 2.2, "violet", ["print(\"Masukkan angka…\")"]), block("els", "else:", ELS.u, ELS.v, "teal", ["print(answer)"])];
  S.s.out = ["Give me two numbers, and I'll divide them.", "Enter 'q' to quit.", "", "First number: lima", "Second number: 2", "Masukkan angka, bukan huruf!"];
  S.s.handled = 1;
  S.snap({ line: ["e2", "m2"], note: "Tambah except ValueError: setiap jenis error punya penanganan sendiri", tone: "done", flow: { path: ["c:try.m:s0", "o:e", "c:exc2"] }, marks: { "c:exc2": "new" }, dur: 2700 });
  steps.push(S.take());

  // 6 — FileNotFoundError
  S.s.code = "alice";
  S.s.classes = [];
  S.s.handled = 0;
  const book = (id, name, u, v, miss) => ({ id, title: name, u, v, theme: miss ? "rose" : "sand", attrs: [["isi", miss ? "(tidak ada)" : "teks buku"]] });
  S.s.objects = [book("al", "alice.txt", 2.6, -0.6, true)];
  S.s.loose = [val("pa", "path = Path('alice.txt')", -2.0, 1.2)];
  S.s.out = [];
  S.snap({ line: "pa", note: "alice.txt belum disimpan di folder program", marks: { "o:al": "miss" }, dur: 1800 });
  S.s.objects.push(errObj("FileNotFoundError", "No such file or directory", { u: -0.4, v: -2.4 }));
  S.s.out = ["!Traceback (most recent call last):", "!  File \"alice.py\", line " + lineOf("alice", "rd") + ", in <module>", "!    contents = path.read_text(encoding='utf-8')", "!  … (4 baris dari dalam pathlib) …", "!FileNotFoundError: [Errno 2] No such file or directory: 'alice.txt'"];
  S.snap({ line: "rd", note: "read_text() pada file yang tidak ada → FileNotFoundError", tone: "alert", flow: { path: ["l:pa", "o:al", "o:e"], kind: "err" }, marks: { "o:al": "miss", "o:e": "new" }, dur: 2600 });
  S.s.code = "alice2";
  S.s.objects = [book("al", "alice.txt", 2.6, -0.6, true)];
  S.s.out = ["Sorry, the file alice.txt does not exist."];
  S.s.handled = 1;
  S.snap({ line: ["e", "m"], note: "Baris yang disebut traceback dibungkus try: pesannya jadi ramah", tone: "done", marks: { "o:al": "miss" }, dur: 2400 });
  steps.push(S.take());

  // 7 — menghitung kata (else)
  S.s.code = "alice3";
  S.s.handled = 0;
  S.s.objects = [book("al", "alice.txt", 2.6, -0.6, false)];
  S.s.loose = [val("pa", "path = Path('alice.txt')", -2.0, 1.2)];
  S.s.out = [];
  S.snap({ line: "rd", note: "File sudah ada: try berhasil", tone: "done", flow: { path: ["l:pa", "o:al"] }, marks: { "o:al": "ok" }, dur: 1800 });
  S.s.loose.push(val("w", "words = ['Alice', 'was', 'beginning', …]", 0.8, 3.0));
  S.snap({ line: "sp", note: "else: split() memecah teks di setiap spasi menjadi list kata", flow: { path: ["o:al", "l:w"] }, marks: { "l:w": "new" }, dur: 2200 });
  S.s.out = ["The file alice.txt has about 29594 words."];
  S.snap({ line: ["nw", "pr"], note: "len(words) → sekitar 29.594 kata", tone: "done", dur: 2000 });
  steps.push(S.take());

  // 8 — banyak file
  S.s.code = "multi";
  S.s.loose = [];
  S.s.out = [];
  const BOOKS = [["al", "alice.txt", -3.2, -1.6], ["sd", "siddhartha.txt", -0.6, -1.4], ["md", "moby_dick.txt", 2.0, -1.2], ["lw", "little_women.txt", 4.6, -1.0]];
  const COUNTS = { al: "29594", md: "215864", lw: "189142" };
  S.s.objects = BOOKS.map(([id, n, u, v]) => book(id, n, u, v, id === "sd"));
  S.s.classes = [{ id: "fn", title: "def count_words(path)", u: 0.0, v: 3.4, theme: "blue", kind: "block", members: [{ id: "t", label: "try: read_text()", kind: "method" }, { id: "x", label: "except FileNotFoundError", kind: "method" }, { id: "e", label: "else: hitung kata", kind: "method" }] }];
  S.snap({ line: ["def", "fl"], note: "Kode dipindah ke fungsi count_words(), lalu dipanggil untuk 4 file", marks: { "c:fn": "new", "o:sd": "miss" }, dur: 2300 });
  BOOKS.forEach(([id, n]) => {
    const miss = id === "sd";
    S.s.out.push(miss ? "Sorry, the file " + n + " does not exist." : "The file " + n + " has about " + COUNTS[id] + " words.");
    if (miss) S.s.handled = 1;
    S.snap({ line: miss ? ["call", "msg"] : ["call", "pr"], note: miss ? n + " tidak ada: pesan, lalu lanjut ke file berikutnya" : n + ": dihitung", tone: miss ? "alert" : "done", flow: { path: ["o:" + id, "c:fn.m:" + (miss ? "x" : "e")], kind: miss ? "err" : "go" }, marks: { ["o:" + id]: miss ? "miss" : "ok", ["c:fn.m:" + (miss ? "x" : "e")]: miss ? "err" : "ok" }, dur: miss ? 2300 : 1500 });
  });
  steps.push(S.take());

  // 9 — failing silently
  S.s.code = "silent";
  S.s.out = [];
  S.s.handled = 0;
  S.s.classes[0].members[1].label = "except: pass";
  BOOKS.forEach(([id, n]) => {
    const miss = id === "sd";
    if (!miss) S.s.out.push("The file " + n + " has about " + COUNTS[id] + " words.");
    else S.s.handled = 1;
    S.snap({ line: miss ? ["call", "msg"] : ["call", "pr"], note: miss ? "pass: error ditangkap, tetapi tidak ada pesan sama sekali" : n + ": dihitung", tone: miss ? "keep" : "done", marks: { ["o:" + id]: miss ? "miss" : "ok", "c:fn.m:x": miss ? "hl" : undefined }, dur: miss ? 2400 : 1100 });
  });
  steps.push(S.take());

  // 10 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: ["t", "e", "el"], note: "try: coba · except: rencana cadangan · else: lanjutan bila berhasil", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "exception",
    renderer: "oop",
    title: "Exception: try & except",
    subtitle: "Pembagian dengan nol atau file yang tidak ada biasanya menghentikan program. Lihat bagaimana try, except, dan else membuatnya tetap berjalan.",
    minutes: 15,
    level: "Pemula",
    lo: "LO 3",
    learn: [
      { text: "Exception dan traceback", at: 0 },
      { text: "Blok try-except", at: 1 },
      { text: "Blok else untuk kode yang bergantung pada try", at: 3 },
      { text: "FileNotFoundError saat membaca file", at: 5 },
      { text: "Banyak file, failing silently dengan pass", at: 7 }
    ],
    metrics: [
      { key: "tb", label: "Traceback (crash)", icon: "✕" },
      { key: "handled", label: "Error ditangani", icon: "✓" },
      { key: "out", label: "Baris output", icon: "›" }
    ],
    legend: [
      { color: "#38bdf8", label: "try" },
      { color: "#fb7185", label: "except / exception" },
      { color: "#2dd4bf", label: "else" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Traceback", title: "Program berhenti mendadak",
        text: [
          "`print(5/0)`: membagi dengan nol tidak mungkin. Saat Python tidak tahu harus berbuat apa, ia membuat **objek exception**, di sini `ZeroDivisionError`.",
          "Jika exception itu tidak ditangani, program **berhenti** dan menampilkan **traceback**: laporan berisi nama file, nomor baris, dan jenis error."
        ],
        changed: [["+", "Objek ZeroDivisionError"], ["+", "Traceback, program berhenti"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "try-except", title: "Blok try-except",
        text: [
          "Taruh baris yang mungkin error di dalam blok `try`. Jika berhasil, blok `except` dilewati. Jika terjadi error, Python mencari `except` yang **jenisnya cocok** lalu menjalankan isinya.",
          "Hasilnya pesan ramah `You can't divide by zero!`, bukan traceback."
        ],
        callout: { type: "ANALOGI", text: "try-except seperti jaring pengaman di bawah pemain akrobat. Kalau aksinya berhasil, jaring tidak terpakai; kalau jatuh, jaring menangkapnya dan pertunjukan berlanjut." },
        changed: [["~", "Traceback 1 → 0"], ["+", "Output: You can't divide by zero!"]],
        frames: steps[1]
      },
      {
        kind: "KASUS", short: "Kalkulator", title: "Kasus: kalkulator yang crash",
        text: [
          "Kalkulator pembagian meminta dua angka berulang-ulang. 5 / 2 = 2.5 berjalan baik. Saat pengguna memasukkan **0**, program crash dan **perulangannya ikut berhenti**.",
          "Lebih buruk lagi, pengguna melihat traceback berisi nama file dan potongan kode. Slide mengingatkan: penyerang bisa memakai informasi ini untuk mencari celah."
        ],
        changed: [["+", "Output: 2.5"], ["+", "Crash pada baris " + lineOf("calc", "div")]],
        frames: steps[2]
      },
      {
        kind: "SOLUSI", short: "else", title: "try, except, dan else",
        text: [
          "Hanya baris pembagian yang dibungkus `try`. Kode yang **bergantung pada keberhasilan try**, yaitu `print(answer)`, ditaruh di blok `else`.",
          "Sekarang 5 / 0 menghasilkan pesan `You can't divide by 0!` dan perulangan **tetap berjalan**. 5 / 2 mencetak 2.5, dan q menutup program dengan normal."
        ],
        callout: { type: "IDE KUNCI", text: "try berisi baris yang mungkin gagal saja. except berisi rencana cadangan. else berisi lanjutan yang hanya masuk akal bila try berhasil." },
        changed: [["+", "Blok else"], ["~", "Traceback 1 → 0"]],
        frames: steps[3]
      },
      {
        kind: "KASUS", short: "ValueError", title: "Kasus: pengguna mengetik huruf",
        text: [
          "Bagaimana jika pengguna mengetik `lima`? `int('lima')` gagal dengan **ValueError**. Blok `except ZeroDivisionError` tidak cocok, sehingga program tetap crash.",
          "Satu `try` boleh punya **beberapa except**. Dengan `except ValueError:` tambahan, setiap jenis error mendapat pesannya sendiri. (Kasus ini contoh tambahan, bukan dari slide.)"
        ],
        changed: [["+", "except ValueError"], ["+", "Output: Masukkan angka, bukan huruf!"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "File hilang", title: "FileNotFoundError",
        text: [
          "Masalah yang sering muncul saat bekerja dengan file: **file tidak ditemukan**. Mungkin namanya salah ketik, letaknya di folder lain, atau memang belum ada. `read_text()` pada alice.txt yang tidak ada menghasilkan **FileNotFoundError**.",
          "Caranya sama: bungkus baris yang disebut traceback (`read_text()`) dengan `try`, lalu tangkap dengan `except FileNotFoundError:`."
        ],
        changed: [["+", "FileNotFoundError"], ["+", "Output: Sorry, the file alice.txt does not exist."]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "Hitung kata", title: "Menganalisis teks di else",
        text: [
          "Setelah alice.txt tersedia (teks *Alice in Wonderland* dari Project Gutenberg), `try` berhasil dan blok `else` berjalan.",
          "`contents.split()` memecah teks di setiap spasi menjadi list kata, dan `len(words)` menghitungnya: menurut buku, sekitar **29.594 kata**."
        ],
        changed: [["+", "words = contents.split()"], ["+", "Output: about 29594 words"]],
        frames: steps[6]
      },
      {
        kind: "TEKNIK", short: "Banyak file", title: "Banyak file sekaligus",
        text: [
          "Kode dipindah ke fungsi `count_words(path)` lalu dipanggil dalam perulangan untuk empat buku. siddhartha.txt **sengaja tidak ada**.",
          "Hasilnya: tiga buku dihitung, dan untuk siddhartha.txt hanya muncul pesan. File yang hilang **tidak menghentikan** analisis file lainnya."
        ],
        changed: [["+", "Fungsi count_words()"], ["+", "4 baris output, 1 di antaranya pesan error"]],
        frames: steps[7]
      },
      {
        kind: "TEKNIK", short: "pass", title: "Failing silently",
        text: [
          "Tidak setiap error perlu dilaporkan. Dengan `pass` di dalam `except`, error tetap **ditangkap**, tetapi tidak ada pesan apa pun. Pengguna hanya melihat tiga hasil.",
          "Kapan memakai pesan, kapan diam? Jika pengguna tahu buku apa saja yang seharusnya dianalisis, beri tahu mereka. Jika tidak, pesan tambahan bisa justru membingungkan."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Error paling sering datang dari luar program: input pengguna, file yang tidak ada, atau koneksi jaringan. Di situlah try-except paling dibutuhkan." },
        changed: [["~", "print(…) → pass"], ["~", "Baris output 4 → 3"]],
        frames: steps[8]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Exception tidak harus menghentikan program: tangkap jenis error yang mungkin terjadi, beri pesan yang ramah, dan biarkan program melanjutkan pekerjaannya."],
        bullets: [
          "Error saat berjalan → objek exception; tanpa penanganan → traceback dan program berhenti.",
          "try: kode yang mungkin gagal; except Jenis: penanganannya.",
          "else: kode yang hanya jalan bila try berhasil.",
          "Satu try boleh punya beberapa except (ZeroDivisionError, ValueError, FileNotFoundError).",
          "`pass` membuat program gagal dengan diam (failing silently)."
        ],
        quiz: [
          { q: "Kapan blok `else` pada try-except dijalankan?", options: ["Selalu", "Hanya bila terjadi error", "Hanya bila try berhasil tanpa error", "Hanya bila except dijalankan"], answer: 2, why: "else berisi kode yang bergantung pada keberhasilan try." },
          { q: "`int('dua')` menghasilkan exception jenis…", options: ["ZeroDivisionError", "ValueError", "FileNotFoundError", "TypeError"], answer: 1, why: "Teks yang bukan angka tidak bisa diubah menjadi int: ValueError." },
          { q: "Apa efek `pass` di dalam `except FileNotFoundError:`?", options: ["Program berhenti", "Traceback tetap muncul", "Error ditangkap tanpa pesan apa pun", "File dibuat otomatis"], answer: 2, why: "pass berarti tidak melakukan apa-apa; error ditangkap secara diam-diam." }
        ],
        changed: [],
        frames: steps[9]
      }
    ],
    next: "Pelajaran berikutnya: **Menyimpan Data dengan JSON**, yaitu program yang mengingat nama pengguna saat dijalankan lagi."
  });
})();
