/* Pelajaran: Menyimpan Data dengan JSON (Modul 05 · Teori 10 · Lab 8 · LO 3)
 * Mengikuti slide Session 10 "Storing Data": json.dumps() dan json.loads(), menyimpan dan membaca nama pengguna,
 * remember_me.py dengan path.exists(), dan refactoring menjadi greet_user(), get_stored_username(), get_new_username().
 * Semua output dan isi file dicocokkan dengan menjalankan programnya di Python 3.13.
 * Baris print(numbers[0] + numbers[1]) adalah tambahan untuk menunjukkan bahwa hasil loads() kembali menjadi list.
 */
(function () {
  const FILE = { u: -3.6, v: -0.4 };
  const jfile = (name, text, extra) => Object.assign({ id: "f", title: name, ...FILE, theme: "sand", attrs: [["isi", text]] }, extra || {});
  const val = (id, text, u, v, cls) => ({ id, text, u, v, cls: cls || "val" });
  const listObj = (u, v) => ({ id: "ls", title: "list", u, v, theme: "teal", attrs: [["[0]", "2"], ["[1]", "3"], ["…", "…"], ["[5]", "13"]] });
  const fn = (id, title, u, v, lines, theme) => ({ id, title: "def " + title, u, v, theme: theme || "blue", kind: "block", members: lines.map((t, i) => ({ id: "s" + i, label: t, kind: "method" })) });

  // ---------- kode ----------
  const IMP = [["imp", "from pathlib import Path"], ["imp", "import json"], ["", ""]];
  const STORED = [
    ["gs", "def get_stored_username(path):"],
    ["", "    \"\"\"Get stored username if available.\"\"\""],
    ["gs1", "    if path.exists():"],
    ["gs2", "        contents = path.read_text()"],
    ["gs3", "        username = json.loads(contents)"],
    ["gs4", "        return username"],
    ["gs5", "    else:"],
    ["gs6", "        return None"]
  ];
  const CODE = {
    plain: [["in", "username = input(\"What is your name? \")"], ["pr", "print(f\"Hello, {username}!\")"]],
    dump: [...IMP,
      ["nb", "numbers = [2, 3, 5, 7, 11, 13]"],
      ["", ""],
      ["pa", "path = Path('numbers.json')"],
      ["du", "contents = json.dumps(numbers)"],
      ["wr", "path.write_text(contents)"]],
    load: [...IMP,
      ["pa", "path = Path('numbers.json')"],
      ["rd", "contents = path.read_text()"],
      ["lo", "numbers = json.loads(contents)"],
      ["", ""],
      ["pr", "print(numbers)"],
      ["+p2", "print(numbers[0] + numbers[1])"]],
    save: [...IMP,
      ["in", "username = input(\"What is your name? \")"],
      ["pa", "path = Path('username.json')"],
      ["du", "contents = json.dumps(username)"],
      ["wr", "path.write_text(contents)"],
      ["pr", "print(f\"We'll remember you when you come back, {username}!\")"]],
    greet: [...IMP,
      ["pa", "path = Path('username.json')"],
      ["rd", "contents = path.read_text()"],
      ["lo", "username = json.loads(contents)"],
      ["pr", "print(f\"Welcome back, {username}!\")"]],
    remember: [...IMP,
      ["pa", "path = Path('username.json')"],
      ["+ex", "if path.exists():"],
      ["rd", "    contents = path.read_text()"],
      ["lo", "    username = json.loads(contents)"],
      ["wb", "    print(f\"Welcome back, {username}!\")"],
      ["+el", "else:"],
      ["in", "    username = input(\"What is your name? \")"],
      ["du", "    contents = json.dumps(username)"],
      ["wr", "    path.write_text(contents)"],
      ["rm", "    print(f\"We'll remember you when you come back, {username}!\")"]],
    ref1: [...IMP, ...STORED.map(([id, t]) => [id ? "+" + id : "", t]),
      ["", ""],
      ["gu", "def greet_user():"],
      ["", "    \"\"\"Greet the user by name.\"\"\""],
      ["pa", "    path = Path('username.json')"],
      ["+g1", "    username = get_stored_username(path)"],
      ["g2", "    if username:"],
      ["wb", "        print(f\"Welcome back, {username}!\")"],
      ["el", "    else:"],
      ["in", "        username = input(\"What is your name? \")"],
      ["du", "        contents = json.dumps(username)"],
      ["wr", "        path.write_text(contents)"],
      ["rm", "        print(f\"We'll remember you when you come back, {username}!\")"],
      ["", ""],
      ["call", "greet_user()"]],
    ref2: [...IMP, ...STORED,
      ["", ""],
      ["+gn", "def get_new_username(path):"],
      ["+", "    \"\"\"Prompt for a new username.\"\"\""],
      ["+in", "    username = input(\"What is your name? \")"],
      ["+du", "    contents = json.dumps(username)"],
      ["+wr", "    path.write_text(contents)"],
      ["+rt", "    return username"],
      ["", ""],
      ["gu", "def greet_user():"],
      ["", "    \"\"\"Greet the user by name.\"\"\""],
      ["pa", "    path = Path('username.json')"],
      ["g1", "    username = get_stored_username(path)"],
      ["g2", "    if username:"],
      ["wb", "        print(f\"Welcome back, {username}!\")"],
      ["el", "    else:"],
      ["+g3", "        username = get_new_username(path)"],
      ["rm", "        print(f\"We'll remember you when you come back, {username}!\")"],
      ["", ""],
      ["call", "greet_user()"]]
  };

  // ---------- metrik ----------
  const metricsOf = (f) => ({ files: (f.objects || []).filter((o) => /\.json$/.test(o.title)).length, asks: (f.out || []).filter((l) => l.startsWith("What is your name?")).length, fns: (f.classes || []).length });
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], out: [], code: "plain" }, metricsOf);
  const steps = [];

  // 1 — MASALAH: selalu bertanya
  S.s.out = ["What is your name? Eric", "Hello, Eric!"];
  S.s.loose = [val("u", "username = 'Eric'", 0.4, 0.4)];
  S.snap({ line: ["in", "pr"], note: "Run pertama: Eric mengetik namanya", marks: { "l:u": "new" }, dur: 1900 });
  S.s.loose = [val("u", "username = 'Eric'", 0.4, 0.4)];
  S.snap({ line: "pr", note: "Program selesai: username hilang dari memori", tone: "alert", marks: { "l:u": "ghost" }, dur: 1900 });
  S.s.out.push("── dijalankan lagi ──", "What is your name? Eric", "Hello, Eric!");
  S.snap({ line: "in", note: "Run kedua: Eric harus mengetik namanya lagi", tone: "alert", marks: { "l:u": "new" }, dur: 2300 });
  steps.push(S.take());

  // 2 — json.dumps + write_text
  S.s.code = "dump";
  S.s.out = [];
  S.s.loose = [];
  S.s.objects = [listObj(2.4, -1.4)];
  S.s.vars = [{ id: "numbers", label: "numbers", u: 3.6, v: 0.4, to: "ls" }];
  S.snap({ line: "nb", note: "Data Python di memori: sebuah list", marks: { "o:ls": "new" }, dur: 1700 });
  S.s.loose = [val("c", "contents = '[2, 3, 5, 7, 11, 13]'", 0.6, 2.4)];
  S.snap({ line: "du", note: "json.dumps(): data Python → string berformat JSON", tone: "done", flow: { path: ["o:ls", "l:c"] }, marks: { "l:c": "new" }, dur: 2300 });
  S.s.objects.unshift(jfile("numbers.json", "[2, 3, 5, 7, 11, 13]"));
  S.snap({ line: "wr", note: "write_text(): string itu disimpan ke numbers.json", tone: "done", flow: { path: ["l:c", "o:f"] }, marks: { "o:f": "new" }, dur: 2100 });
  steps.push(S.take());

  // 3 — json.loads
  S.s.code = "load";
  S.s.objects = [jfile("numbers.json", "[2, 3, 5, 7, 11, 13]")];
  S.s.vars = [];
  S.s.loose = [val("c", "contents = '[2, 3, 5, 7, 11, 13]'", 0.6, 2.4)];
  S.snap({ line: "rd", note: "Program lain membaca file: hasilnya masih string", flow: { path: ["o:f", "l:c"] }, marks: { "l:c": "new" }, dur: 2000 });
  S.s.objects.push(listObj(2.4, -1.4));
  S.s.vars = [{ id: "numbers", label: "numbers", u: 3.6, v: 0.4, to: "ls" }];
  S.snap({ line: "lo", note: "json.loads(): string JSON → list Python lagi", tone: "done", flow: { path: ["l:c", "o:ls"] }, marks: { "o:ls": "new" }, dur: 2200 });
  S.s.out = ["[2, 3, 5, 7, 11, 13]", "5"];
  S.snap({ line: ["pr", "p2"], note: "Karena sudah list, numbers[0] + numbers[1] = 2 + 3 = 5", tone: "done", marks: { "o:ls.a:[0]": "hl", "o:ls.a:[1]": "hl" }, dur: 2200 });
  steps.push(S.take());

  // 4 — menyimpan nama pengguna
  S.s.code = "save";
  S.s.out = ["What is your name? Eric"];
  S.s.objects = [];
  S.s.vars = [];
  S.s.loose = [val("u", "username = 'Eric'", 2.2, -1.0)];
  S.snap({ line: "in", note: "Data dari pengguna: sebuah string", marks: { "l:u": "new" }, dur: 1600 });
  S.s.loose.push(val("c", "contents = '\"Eric\"'", 0.6, 2.4));
  S.s.objects = [jfile("username.json", "\"Eric\"")];
  S.s.out.push("We'll remember you when you come back, Eric!");
  S.snap({ line: ["du", "wr", "pr"], note: "Tersimpan di username.json. Perhatikan: JSON menulis string dengan tanda kutip", tone: "done", flow: { path: ["l:u", "l:c", "o:f"] }, marks: { "o:f": "new" }, dur: 2700 });
  steps.push(S.take());

  // 5 — membaca nama pengguna
  S.s.code = "greet";
  S.s.out = [];
  S.s.loose = [];
  S.snap({ line: "pa", note: "Program lain, dijalankan kemudian: username.json masih ada", marks: { "o:f": "hl" }, dur: 1700 });
  S.s.loose = [val("u", "username = 'Eric'", 2.2, -1.0)];
  S.s.out = ["Welcome back, Eric!"];
  S.snap({ line: ["rd", "lo", "pr"], note: "read_text() + json.loads() → 'Eric' tanpa tanda kutip", tone: "done", flow: { path: ["o:f", "l:u"] }, marks: { "l:u": "new" }, dur: 2400 });
  steps.push(S.take());

  // 6 — SOLUSI: remember_me dengan exists()
  S.s.code = "remember";
  S.s.out = [];
  S.s.loose = [];
  S.s.objects = [];
  S.s.loose = [val("q", "path.exists() → False", 0.4, -1.6, "call")];
  S.snap({ line: "ex", note: "Run pertama: username.json belum ada", tone: "alert", marks: { "l:q": "err" }, dur: 1900 });
  S.s.out = ["What is your name? Eric", "We'll remember you when you come back, Eric!"];
  S.s.objects = [jfile("username.json", "\"Eric\"")];
  S.snap({ line: ["el", "in", "wr", "rm"], note: "else: tanya nama, simpan ke file", tone: "done", marks: { "o:f": "new" }, dur: 2300 });
  S.s.out.push("── dijalankan lagi ──");
  S.s.loose = [val("q", "path.exists() → True", 0.4, -1.6, "call")];
  S.snap({ line: "ex", note: "Run kedua: file sudah ada", marks: { "l:q": "ok", "o:f": "hl" }, dur: 1700 });
  S.s.out.push("Welcome back, Eric!");
  S.snap({ line: ["rd", "lo", "wb"], note: "Tidak bertanya lagi: Eric langsung disambut", tone: "done", flow: { path: ["o:f", "l:q"] }, dur: 2200 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 7 — refactoring 1
  S.s.code = "ref1";
  S.s.out = [];
  S.s.loose = [];
  S.s.objects = [jfile("username.json", "\"Eric\"", { u: 0.4, v: -0.2 })];
  S.s.classes = [fn("gu", "greet_user()", -1.2, 3.2, ["sapa atau tanya nama"]), fn("gs", "get_stored_username(path)", 3.6, -1.6, ["file ada → return username", "tidak ada → return None"], "teal")];
  S.snap({ line: "gs", note: "Refactoring: pindahkan tugas \"ambil nama tersimpan\" ke fungsi sendiri", marks: { "c:gs": "new" }, dur: 2400 });
  S.s.out = ["Welcome back, Eric!"];
  S.snap({ line: ["g1", "g2", "wb"], note: "greet_user() memanggilnya. Ada nama → disambut", tone: "done", flow: { path: ["c:gu", "c:gs", "o:f"] }, marks: { "c:gs.m:s0": "ok" }, dur: 2400 });
  steps.push(S.take());

  // 8 — refactoring 2
  S.s.code = "ref2";
  S.s.out = [];
  S.s.classes.push(fn("gn", "get_new_username(path)", -4.0, -2.0, ["tanya nama, simpan, return"], "violet"));
  S.snap({ line: "gn", note: "Tugas \"tanya nama baru\" juga mendapat fungsi sendiri", marks: { "c:gn": "new" }, dur: 2100 });
  S.s.objects = [];
  S.s.out = ["What is your name? Eric", "We'll remember you when you come back, Eric!"];
  S.snap({ line: ["g1", "gs6", "g3"], note: "File belum ada: get_stored_username() → None, lalu get_new_username()", flow: { path: ["c:gu", "c:gs", "c:gu", "c:gn"] }, marks: { "c:gs.m:s1": "hl", "c:gn": "ok" }, dur: 2700 });
  S.s.objects = [jfile("username.json", "\"Eric\"", { u: 0.4, v: -0.2 })];
  S.s.out.push("── dijalankan lagi ──", "Welcome back, Eric!");
  S.snap({ line: ["g1", "gs4", "wb"], note: "Setiap fungsi punya satu tugas yang jelas", tone: "done", flow: { path: ["c:gu", "c:gs", "o:f"] }, marks: { "c:gs.m:s0": "ok", "o:f": "new" }, dur: 2500 });
  steps.push(S.take());

  // 9 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: "ex", note: "dumps → simpan · baca → loads · exists() menentukan jalannya", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "menyimpan-data-json",
    renderer: "oop",
    title: "Menyimpan Data dengan JSON",
    subtitle: "Program yang mengingat penggunanya: simpan data Python ke file JSON, baca kembali saat dijalankan lagi, lalu rapikan kodenya menjadi fungsi-fungsi kecil.",
    minutes: 15,
    level: "Pemula",
    lo: "LO 3",
    learn: [
      { text: "json.dumps(): data Python → string JSON", at: 1 },
      { text: "json.loads(): string JSON → data Python", at: 2 },
      { text: "Menyimpan dan membaca data dari pengguna", at: 3 },
      { text: "path.exists() untuk memilih jalur program", at: 5 },
      { text: "Refactoring: satu fungsi, satu tugas", at: 6 }
    ],
    metrics: [
      { key: "files", label: "File JSON", icon: "{ }" },
      { key: "asks", label: "Ditanya nama", icon: "?" },
      { key: "fns", label: "Fungsi", icon: "ƒ" }
    ],
    legend: [
      { color: "#f5c542", label: "File di disk" },
      { color: "#10b981", label: "Nilai di memori" },
      { color: "#38bdf8", label: "Fungsi" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Lupa lagi", title: "Program yang selalu lupa",
        text: [
          "Program menanyakan nama, lalu menyapa. Saat dijalankan lagi, ia bertanya **lagi**, karena variabel `username` hilang setiap kali program selesai.",
          "Data yang diketik pengguna perlu disimpan ke file. Cara sederhana untuk menyimpan list, dictionary, atau string adalah **JSON**."
        ],
        changed: [["+", "2 kali ditanya nama"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "dumps", title: "json.dumps(): data → teks",
        text: [
          "**JSON** (JavaScript Object Notation) adalah format teks untuk menyimpan data. Awalnya dari JavaScript, sekarang dipakai hampir semua bahasa pemrograman, sehingga data bisa dibagikan antarprogram.",
          "`json.dumps(numbers)` mengubah list Python menjadi string `'[2, 3, 5, 7, 11, 13]'`, lalu `write_text()` menyimpannya ke `numbers.json`."
        ],
        callout: { type: "ANALOGI", text: "dumps seperti mengemas barang ke dalam kardus berlabel standar agar bisa dikirim. loads adalah membongkar kardus itu kembali menjadi barang yang bisa dipakai." },
        changed: [["+", "numbers.json: [2, 3, 5, 7, 11, 13]"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "loads", title: "json.loads(): teks → data",
        text: [
          "Program kedua membaca file dengan `read_text()`. Hasilnya masih **string**; `contents[0]` hanyalah karakter `'['`.",
          "`json.loads(contents)` mengubahnya kembali menjadi **list**. Sekarang `numbers[0] + numbers[1]` bernilai `5`."
        ],
        changed: [["+", "numbers kembali menjadi list"], ["+", "Output: [2, 3, 5, 7, 11, 13] dan 5"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Simpan nama", title: "Menyimpan data dari pengguna",
        text: [
          "Cara yang sama untuk data yang diketik pengguna: `username = input(...)`, lalu `json.dumps(username)` dan `write_text()` ke `username.json`.",
          "Isi filenya `\"Eric\"`, **lengkap dengan tanda kutip**. Begitulah JSON menulis sebuah string."
        ],
        changed: [["+", "username.json: \"Eric\""]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "Baca nama", title: "Membaca nama yang tersimpan",
        text: [
          "Program lain, dijalankan kapan pun nanti, membaca `username.json` dan memakai `json.loads()` untuk mendapatkan string `'Eric'` kembali.",
          "Hasilnya `Welcome back, Eric!`, tanpa bertanya."
        ],
        changed: [["+", "Output: Welcome back, Eric!"]],
        frames: steps[4]
      },
      {
        kind: "SOLUSI", short: "exists()", title: "remember_me.py",
        text: [
          "Gabungkan keduanya dalam satu program. `path.exists()` memeriksa apakah file sudah ada. **Belum ada** → tanya nama lalu simpan. **Sudah ada** → baca lalu sambut.",
          "Run pertama bertanya; run kedua langsung menyapa. Slide memilih `exists()` di sini, walaupun `try-except FileNotFoundError` juga bisa dipakai."
        ],
        callout: { type: "IDE KUNCI", text: "Simpan: data → json.dumps() → write_text(). Baca: read_text() → json.loads() → data." },
        changed: [["+", "if path.exists(): … else: …"], ["~", "Ditanya nama 2 → 1"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "Refactor 1", title: "Refactoring: ambil nama tersimpan",
        text: [
          "Kode sudah bekerja, tetapi bisa dirapikan. **Refactoring** memecah kode menjadi fungsi-fungsi dengan tugas yang jelas, tanpa mengubah hasilnya.",
          "`get_stored_username(path)` hanya bertugas mengambil nama tersimpan. Ia mengembalikan nama itu, atau `None` bila file tidak ada. Slide menyebut ini kebiasaan baik: fungsi mengembalikan nilai yang diharapkan, atau `None`."
        ],
        changed: [["+", "get_stored_username(path)"], ["~", "Fungsi 0 → 2"]],
        frames: steps[6]
      },
      {
        kind: "TEKNIK", short: "Refactor 2", title: "Refactoring: satu fungsi, satu tugas",
        text: [
          "Tugas menanyakan dan menyimpan nama baru dipindah ke `get_new_username(path)`. Sekarang `greet_user()` hanya menyapa dan memanggil fungsi lain bila perlu.",
          "Setiap fungsi punya **satu tugas yang jelas**, sehingga kode lebih mudah dibaca, diperbaiki, dan dikembangkan."
        ],
        changed: [["+", "get_new_username(path)"], ["~", "Fungsi 2 → 3"]],
        frames: steps[7]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["JSON membuat data Python bertahan setelah program ditutup, dan refactoring menjaga kodenya tetap rapi."],
        bullets: [
          "`json.dumps(data)` → string JSON; `json.loads(teks)` → data Python.",
          "Simpan dengan `write_text()`, baca dengan `read_text()`.",
          "JSON menulis string dengan tanda kutip: `\"Eric\"`.",
          "`path.exists()` memilih jalur: baca data lama atau minta data baru.",
          "Refactoring: pecah kode menjadi fungsi dengan satu tugas; kembalikan `None` bila tidak ada hasil."
        ],
        quiz: [
          { q: "Fungsi yang mengubah list Python menjadi string JSON adalah…", options: ["json.loads()", "json.dumps()", "path.read_text()", "str.split()"], answer: 1, why: "dumps = dump to string; loads = load from string." },
          { q: "`numbers.json` berisi `[2, 3, 5]`. Setelah `contents = path.read_text()`, nilai `contents[0]` adalah…", options: ["2", "'2'", "'['", "Error"], answer: 2, why: "read_text() memberi string; karakter pertamanya '['. Perlu json.loads() agar menjadi list." },
          { q: "Apa yang dikembalikan `get_stored_username()` bila username.json tidak ada?", options: ["''", "None", "False", "Error FileNotFoundError"], answer: 1, why: "Fungsi memeriksa path.exists() dan mengembalikan None bila file tidak ada." }
        ],
        changed: [],
        frames: steps[8]
      }
    ],
    next: "Latihan: simpan **angka favorit** pengguna ke `favorite_number.json`, lalu buat program kedua yang membacanya dan mencetak `I know your favorite number! It's …`."
  });
})();
