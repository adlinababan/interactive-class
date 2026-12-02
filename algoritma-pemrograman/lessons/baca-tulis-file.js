/* Pelajaran: Membaca & Menulis File (Modul 05 · Teori 10 · Lab 8 · LO 3)
 * Mengikuti slide Session 10 "Files and Exceptions": Reading from a File (read_text, rstrip, path relatif/absolut,
 * splitlines, pi_string, satu juta digit, ulang tahun dalam pi) dan Writing to a File (write_text satu/banyak baris).
 * Semua output dicocokkan dengan menjalankan programnya di Python 3.13. File satu juta digit pi dihitung sendiri
 * (algoritma Chudnovsky) dan dicek: panjang 1000002, 120372 dan 081745 ada di dalamnya, 123456 tidak.
 */
(function () {
  const FILE = { u: -3.6, v: -0.3 }, PATH = { u: -0.4, v: -2.0 }, LIST = { u: 3.6, v: -0.6 };
  const PI3 = ["3.1415926535", "··8979323846", "··2643383279"];   // · = spasi di awal baris
  const file = (name, lines, extra) => Object.assign({ id: "f", title: name, ...FILE, theme: "sand", attrs: lines.map((t, i) => ["baris " + (i + 1), t]) }, extra || {});
  const pathObj = (name) => ({ id: "p", title: "Path", ...PATH, theme: "blue", attrs: [["nama", name]] });
  const pathVar = () => ({ id: "path", label: "path", u: PATH.u + 1.6, v: PATH.v + 0.3, to: "p" });
  const val = (id, text, u, v) => ({ id, text, u, v, cls: "val" });
  const listObj = (items) => ({ id: "ls", title: "list", ...LIST, theme: "teal", attrs: items.map((t, i) => ["[" + i + "]", t]) });

  // ---------- kode ----------
  const IMP = [["imp", "from pathlib import Path"], ["", ""]];
  const RD = [["pa", "path = Path('pi_digits.txt')"], ["rd", "contents = path.read_text()"]];
  const LOOP_STR = (strip) => [
    ["sl", "lines = contents.splitlines()"],
    ["ps0", "pi_string = ''"],
    ["for", "for line in lines:"],
    [strip ? "+acc" : "acc", "    pi_string += line" + (strip ? ".lstrip()" : "")],
    ["pr1", "print(pi_string)"],
    ["pr2", "print(len(pi_string))"]
  ];
  const CODE = {
    read: [...IMP, ...RD, ["pr", "print(contents)"]],
    strip: [...IMP, ...RD, ["+rs", "contents = contents.rstrip()"], ["pr", "print(contents)"]],
    paths: [...IMP,
      ["r1", "path = Path('pi_digits.txt')            # relatif: folder program"],
      ["r2", "path = Path('text_files/filename.txt')  # relatif: subfolder"],
      ["ab", "path = Path('/home/eric/data_files/text_files/filename.txt')  # absolut"]],
    lines: [...IMP, ...RD,
      ["+sl", "lines = contents.splitlines()"],
      ["+for", "for line in lines:"],
      ["+pr", "    print(line)"]],
    pistr: [...IMP, ...RD, ...LOOP_STR(false)],
    pistr2: [...IMP, ...RD, ...LOOP_STR(true)],
    million: [...IMP,
      ["pa", "path = Path('pi_million_digits.txt')"],
      ["rd", "contents = path.read_text()"],
      ["sl", "lines = contents.splitlines()"],
      ["ps0", "pi_string = ''"],
      ["for", "for line in lines:"],
      ["acc", "    pi_string += line.lstrip()"],
      ["pr1", "print(f\"{pi_string[:52]}...\")"],
      ["pr2", "print(len(pi_string))"],
      ["", ""],
      ["+in", "birthday = input(\"Enter your birthday, in the form mmddyy: \")"],
      ["+if", "if birthday in pi_string:"],
      ["+yes", "    print(\"Your birthday appears in the first million digits of pi!\")"],
      ["+el", "else:"],
      ["+no", "    print(\"Your birthday does not appear in the first million digits of pi.\")"]],
    write1: [...IMP,
      ["pa", "path = Path('programming.txt')"],
      ["wr", "path.write_text(\"I love programming.\")"]],
    write3: [...IMP,
      ["c1", "contents = \"I love programming.\\n\""],
      ["c2", "contents += \"I love creating new games.\\n\""],
      ["c3", "contents += \"I also love working with data.\\n\""],
      ["", ""],
      ["pa", "path = Path('programming.txt')"],
      ["wr", "path.write_text(contents)"]],
    over: [...IMP,
      ["pa", "path = Path('programming.txt')"],
      ["+wr", "path.write_text(\"Hari ini belajar file.\\n\")   # isi lama hilang!"],
      ["", ""],
      ["+ap0", "# kalau ingin menambah, gabungkan dengan isi lama:"],
      ["+ap", "path.write_text(path.read_text() + \"Besok belajar exception.\\n\")"]]
  };

  // ---------- metrik ----------
  const metricsOf = (f) => ({ lines: f.fileLines, chars: f.chars, out: (f.out || []).filter((l) => !l.startsWith("!")).length });
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], out: [], code: "read", fileLines: 3 }, metricsOf);
  const steps = [];

  // 1 — MASALAH: variabel hilang, file tetap
  S.s.objects = [file("pi_digits.txt", PI3)];
  S.s.loose = [val("mem", "nilai = [80, 75, 90]", 2.2, 1.6)];
  S.snap({ line: "imp", note: "Variabel hidup di memori (RAM) selama program berjalan", marks: { "l:mem": "new" }, dur: 2100 });
  S.snap({ line: "imp", note: "Program ditutup → variabel ikut hilang. File di disk tetap ada", tone: "alert", marks: { "l:mem": "ghost", "o:f": "ok" }, dur: 2600 });
  S.s.loose = [];
  steps.push(S.take());

  // 2 — read_text
  S.s.objects = [file("pi_digits.txt", PI3), pathObj("pi_digits.txt")];
  S.s.vars = [pathVar()];
  S.snap({ line: "pa", note: "Path('pi_digits.txt'): objek yang menunjuk lokasi file", marks: { "o:p": "new" }, dur: 2000 });
  S.s.loose = [val("contents", "contents = '3.1415926535\\n  89…\\n'", 0.6, 2.0)];
  S.s.chars = 39;
  S.snap({ line: "rd", note: "read_text(): seluruh isi file dibaca menjadi satu string", tone: "done", flow: { path: ["o:f", "l:contents"] }, marks: { "l:contents": "new" }, dur: 2400 });
  S.s.out = ["3.1415926535", "  8979323846", "  2643383279", ""];
  S.snap({ line: "pr", note: "Tercetak 3 baris… plus satu baris kosong di akhir", tone: "alert", dur: 2200 });
  steps.push(S.take());

  // 3 — rstrip
  S.s.code = "strip";
  S.s.out = [];
  S.snap({ line: "rd", note: "Isi string diakhiri karakter baris baru \\n", marks: { "l:contents": "hl" }, dur: 1700 });
  S.s.loose = [val("contents", "contents = '3.1415926535\\n  89…3279'", 0.6, 2.0)];
  S.s.chars = 38;
  S.snap({ line: "rs", note: "rstrip() membuang spasi dan \\n di ujung kanan", marks: { "l:contents": "chg" }, dur: 2000 });
  S.s.out = ["3.1415926535", "  8979323846", "  2643383279"];
  S.snap({ line: "pr", note: "Baris kosong hilang", tone: "done", dur: 1700 });
  steps.push(S.take());

  // 4 — path relatif dan absolut
  S.s.code = "paths";
  S.s.out = [];
  S.s.loose = [];
  S.s.chars = undefined;
  const FOLDERS = (hl) => [
    { id: "pw", title: "python_work/", u: -3.8, v: -0.2, theme: "blue", kind: "block", members: [{ id: "py", label: "file_reader.py", kind: "method" }, { id: "pi", label: "pi_digits.txt", kind: "attr" }] },
    { id: "tf", title: "text_files/", u: 0.4, v: 0.6, theme: "teal", kind: "block", parent: "pw", extLabel: false, members: [{ id: "fn", label: "filename.txt", kind: "attr" }] },
    { id: "df", title: "/home/eric/data_files/", u: 4.2, v: -1.4, theme: "violet", kind: "block", members: [{ id: "tf2", label: "text_files/filename.txt", kind: "attr" }] }
  ];
  S.s.objects = [];
  S.s.vars = [];
  S.s.classes = FOLDERS();
  S.snap({ line: "r1", note: "Nama file saja: Python mencari di folder program (python_work)", flow: { path: ["c:pw.m:py", "c:pw.m:pi"] }, marks: { "c:pw.m:pi": "ok" }, dur: 2400 });
  S.snap({ line: "r2", note: "Path relatif: mulai dari folder program, masuk ke text_files", flow: { path: ["c:pw.m:py", "c:tf.m:fn"] }, marks: { "c:tf.m:fn": "ok" }, dur: 2400 });
  S.snap({ line: "ab", note: "Path absolut: alamat lengkap dari akar sistem, dari mana pun program dijalankan", flow: { path: ["c:pw.m:py", "c:df.m:tf2"] }, marks: { "c:df.m:tf2": "ok" }, dur: 2700 });
  steps.push(S.take());

  // 5 — splitlines + for
  S.s.code = "lines";
  S.s.classes = [];
  S.s.objects = [file("pi_digits.txt", PI3), pathObj("pi_digits.txt")];
  S.s.vars = [pathVar()];
  S.s.loose = [val("contents", "contents = '3.1415926535\\n  89…\\n'", 0.6, 2.0)];
  S.s.chars = 39;
  S.snap({ line: "rd", note: "Mulai lagi dari isi file sebagai satu string panjang", dur: 1500 });
  S.s.objects.push(listObj(["'3.1415926535'", "'  8979323846'", "'  2643383279'"]));
  S.snap({ line: "sl", note: "splitlines(): string dipecah per baris menjadi list", tone: "done", flow: { path: ["l:contents", "o:ls"] }, marks: { "o:ls": "new" }, dur: 2200 });
  PI3.forEach((t, i) => {
    S.s.out.push(t.replace(/·/g, " "));
    S.snap({ line: ["for", "pr"], note: "line = lines[" + i + "] → dicetak", marks: { ["o:ls.a:[" + i + "]"]: "hl" }, dur: i ? 1100 : 1700 });
  });
  steps.push(S.take());

  // 6 — pi_string, lalu lstrip
  S.s.code = "pistr";
  S.s.out = [];
  S.s.loose = [val("contents", "contents = '3.1415926535\\n  89…\\n'", 0.6, 2.0), val("ps", "pi_string = ''", 3.4, 2.6)];
  S.s.chars = 0;
  S.snap({ line: "ps0", note: "Gabungkan semua baris menjadi satu string digit", marks: { "l:ps": "new" }, dur: 1600 });
  const acc = ["3.1415926535", "3.1415926535  8979323846", "3.1415926535  8979323846  2643383279"];
  acc.forEach((a, i) => {
    S.s.loose[1] = val("ps", "pi_string = '" + (a.length > 26 ? a.slice(0, 24) + "…" : a) + "'", 3.4, 2.6);
    S.s.chars = a.length;
    S.snap({ line: ["for", "acc"], note: "pi_string += lines[" + i + "]", flow: { path: ["o:ls.a:[" + i + "]", "l:ps"] }, marks: { "l:ps": "chg" }, dur: 1200 });
  });
  S.s.out = ["3.1415926535  8979323846  2643383279", "36"];
  S.snap({ line: ["pr1", "pr2"], note: "36 karakter: spasi di awal baris ikut masuk", tone: "alert", dur: 2200 });
  S.s.code = "pistr2";
  S.s.out = [];
  S.s.loose[1] = val("ps", "pi_string = '3.141592653589793…'", 3.4, 2.6);
  S.s.chars = 32;
  S.snap({ line: "acc", note: "line.lstrip(): buang spasi di kiri setiap baris", marks: { "l:ps": "chg" }, dur: 2000 });
  S.s.out = ["3.141592653589793238462643383279", "32"];
  S.snap({ line: ["pr1", "pr2"], note: "32 karakter: \"3\", titik, dan 30 digit desimal", tone: "done", dur: 2200 });
  steps.push(S.take());
  const baseline = JSON.parse(JSON.stringify(S.s));

  // 7 — KASUS: satu juta digit
  S.s.code = "million";
  S.s.out = [];
  S.s.fileLines = undefined;
  S.s.objects = [file("pi_million_digits.txt", ["3.14159265358979…", "··58209749445923…", "… ribuan baris lagi …", "··…5779458151"]), pathObj("pi_million_digits.txt")];
  S.s.loose = [];
  S.s.chars = undefined;
  S.snap({ line: "pa", note: "Program yang sama, hanya nama filenya diganti", marks: { "o:f": "new" }, dur: 2000 });
  S.s.loose = [val("ps", "pi_string = '3.1415926535897932…'", 3.4, 2.6)];
  S.s.chars = 1000002;
  S.s.out = ["3.14159265358979323846264338327950288419716939937510...", "1000002"];
  S.snap({ line: ["acc", "pr1", "pr2"], note: "1.000.002 karakter: satu juta digit desimal + \"3.\"", tone: "done", marks: { "l:ps": "new" }, dur: 2500 });
  [["120372", true], ["081745", true], ["123456", false]].forEach(([b, yes], j) => {
    S.s.loose[1] = val("bd", "birthday = '" + b + "'", -0.2, 2.6);
    S.s.out.push("Enter your birthday, in the form mmddyy: " + b, yes ? "Your birthday appears in the first million digits of pi!" : "Your birthday does not appear in the first million digits of pi.");
    S.snap({ line: yes ? ["if", "yes"] : ["if", "no"], note: j === 0 ? "Contoh slide 120372: ada" : j === 1 ? "17 Agustus 1945 (081745): ada!" : "123456: tidak ada di sejuta digit pertama", tone: yes ? "done" : "alert", marks: { "l:bd": yes ? "ok" : "err" }, dur: 2100 });
  });
  steps.push(S.take());

  // 8 — write_text satu baris
  S.s.code = "write1";
  S.s.out = [];
  S.s.fileLines = 0;
  S.s.chars = undefined;
  S.s.loose = [];
  S.s.objects = [pathObj("programming.txt")];
  S.snap({ line: "pa", note: "programming.txt belum ada", dur: 1500 });
  S.s.objects.unshift(file("programming.txt", ["I love programming."]));
  S.s.fileLines = 1;
  S.snap({ line: "wr", note: "write_text(): file dibuat, teks ditulis, file ditutup rapi", tone: "done", flow: { path: ["o:p", "o:f"] }, marks: { "o:f": "new" }, dur: 2400 });
  S.snap({ line: "wr", note: "Tidak ada output di terminal: hasilnya ada di file", dur: 1600 });
  steps.push(S.take());

  // 9 — banyak baris
  S.s.code = "write3";
  const L3 = ["I love programming.", "I love creating new games.", "I also love working with data."];
  S.s.objects = [file("programming.txt", ["I love programming."]), pathObj("programming.txt")];
  L3.forEach((t, i) => {
    S.s.loose = [val("c", "contents = '" + (i === 0 ? "I love programming.\\n" : "…" + t.slice(-14) + "\\n") + "'", 1.6, 2.4)];
    S.snap({ line: "c" + (i + 1), note: i ? "+= menambah baris berikutnya, \\n menandai pindah baris" : "Bangun dulu isi lengkapnya dalam satu string", marks: { "l:c": i ? "chg" : "new" }, dur: 1500 });
  });
  S.s.objects[0] = file("programming.txt", L3);
  S.s.fileLines = 3;
  S.snap({ line: "wr", note: "Satu kali write_text: tiga baris tersimpan", tone: "done", flow: { path: ["l:c", "o:f"] }, marks: { "o:f": "ok" }, dur: 2200 });
  steps.push(S.take());

  // 10 — KASUS: menimpa isi lama
  S.s.code = "over";
  S.s.loose = [];
  S.snap({ line: "pa", note: "programming.txt sudah berisi 3 baris", marks: { "o:f": "hl" }, dur: 1500 });
  S.s.objects[0] = file("programming.txt", ["Hari ini belajar file."]);
  S.s.fileLines = 1;
  S.snap({ line: "wr", note: "write_text() lagi: isi lama DITIMPA, tinggal 1 baris", tone: "alert", marks: { "o:f": "err" }, dur: 2500 });
  S.s.objects[0] = file("programming.txt", ["Hari ini belajar file.", "Besok belajar exception."]);
  S.s.fileLines = 2;
  S.snap({ line: "ap", note: "Untuk menambah: baca isi lama, sambung, lalu tulis ulang", tone: "done", flow: { path: ["o:f", "o:p", "o:f"] }, marks: { "o:f.a:baris 2": "new" }, dur: 2500 });
  steps.push(S.take());

  // 11 — RANGKUMAN
  Object.assign(S.s, JSON.parse(JSON.stringify(baseline)));
  S.snap({ line: "acc", note: "File = data yang tetap ada setelah program ditutup", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "baca-tulis-file",
    renderer: "oop",
    title: "Membaca & Menulis File",
    subtitle: "Variabel hilang saat program ditutup, file tidak. Ikuti isi file berpindah dari disk ke string, ke list, lalu kembali ke disk.",
    minutes: 15,
    level: "Pemula",
    lo: "LO 3",
    learn: [
      { text: "read_text() dan rstrip()", at: 1 },
      { text: "Path relatif vs absolut", at: 3 },
      { text: "splitlines() dan membaca baris demi baris", at: 4 },
      { text: "Mengolah isi file: lstrip(), len(), operator in", at: 5 },
      { text: "write_text(): menulis satu dan banyak baris, dan bahaya menimpa", at: 7 }
    ],
    metrics: [
      { key: "lines", label: "Baris di file", icon: "≡" },
      { key: "chars", label: "Panjang string", icon: "Aa" },
      { key: "out", label: "Baris output", icon: "›" }
    ],
    legend: [
      { color: "#f5c542", label: "File di disk" },
      { color: "#10b981", label: "Nilai di memori" },
      { color: "#2dd4bf", label: "List" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Data hilang", title: "Data yang hilang saat program ditutup",
        text: [
          "Semua variabel yang kita buat selama ini hidup di **memori (RAM)**. Begitu program selesai, isinya hilang. Pengguna harus mengetik ulang datanya setiap kali program dijalankan.",
          "**File** di disk tetap ada setelah program ditutup. Program bisa membacanya lagi, dan pengguna bisa melanjutkan pekerjaan dari titik terakhir."
        ],
        callout: { type: "ANALOGI", text: "Memori itu seperti papan tulis kelas: dihapus setiap selesai kuliah. File itu seperti buku catatan: dibawa pulang dan masih ada minggu depan." },
        changed: [["-", "Variabel nilai hilang saat program selesai"], ["+", "pi_digits.txt tetap di disk"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "read_text", title: "Membaca seluruh isi file",
        text: [
          "`Path('pi_digits.txt')` dari modul `pathlib` membuat objek yang **menunjuk lokasi file**. Method `read_text()` membaca seluruh isi file menjadi **satu string** bernama `contents`.",
          "`print(contents)` menampilkan tiga baris digit pi, ditambah **satu baris kosong** di akhir."
        ],
        changed: [["+", "path = Path('pi_digits.txt')"], ["+", "contents (39 karakter)"], ["+", "Output: 3 baris + 1 baris kosong"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "rstrip", title: "Membuang baris kosong",
        text: [
          "Baris kosong itu muncul karena isi file diakhiri karakter **baris baru** (`\\n`), lalu `print()` menambah satu baris baru lagi.",
          "`contents.rstrip()` membuang spasi dan baris baru di **ujung kanan** string. Output sekarang tepat tiga baris."
        ],
        changed: [["~", "Panjang string 39 → 38"], ["-", "Baris kosong di output"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "Path", title: "Path relatif dan absolut",
        text: [
          "Jika hanya diberi nama file, Python mencari di **folder tempat program berada** (`python_work`). File di subfolder ditulis dengan **path relatif**: `Path('text_files/filename.txt')`.",
          "**Path absolut** menulis alamat lengkap dari akar sistem: `Path('/home/eric/data_files/text_files/filename.txt')`. Lebih panjang, tetapi berlaku dari mana pun program dijalankan."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Windows menampilkan path dengan garis miring terbalik (\\), tetapi di kode tetap tulis garis miring biasa (/). pathlib akan menyesuaikan sendiri." },
        changed: [["+", "Relatif: 'pi_digits.txt', 'text_files/filename.txt'"], ["+", "Absolut: '/home/eric/…'"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "splitlines", title: "Membaca baris demi baris",
        text: [
          "Sering kita ingin memeriksa file **per baris**, misalnya mencari baris yang mengandung kata tertentu. `contents.splitlines()` memecah string panjang menjadi **list** berisi baris-baris.",
          "Lalu `for line in lines:` memproses satu baris setiap putaran."
        ],
        changed: [["+", "lines = list berisi 3 string"], ["+", "Output: 3 baris"]],
        frames: steps[4]
      },
      {
        kind: "SOLUSI", short: "pi_string", title: "Mengolah isi file",
        text: [
          "Setelah ada di memori, isi file bisa diolah sesuka kita. Kita gabungkan semua baris menjadi satu string `pi_string`. Hasil pertama **36 karakter**, karena baris 2 dan 3 diawali dua spasi (ditandai `··` di file).",
          "`line.lstrip()` membuang spasi di **kiri** setiap baris. Hasilnya `3.141592653589793238462643383279`: **32 karakter**, yaitu angka 3, titik, dan 30 digit desimal."
        ],
        callout: { type: "IDE KUNCI", text: "rstrip() membuang di kanan, lstrip() di kiri, strip() di kedua sisi. Isi file selalu dibaca sebagai teks (string)." },
        changed: [["+", "pi_string: 36 karakter"], ["~", "Dengan lstrip(): 36 → 32"]],
        frames: steps[5]
      },
      {
        kind: "KASUS", short: "Sejuta digit", title: "Kasus: file satu juta digit",
        text: [
          "Program yang sama bekerja untuk file berisi **satu juta digit** pi; cukup ganti nama filenya. `len(pi_string)` = **1.000.002**, dan `pi_string[:52]` menampilkan 50 digit desimal pertama.",
          "Operator `in` memeriksa apakah tanggal lahir (format mmddyy) muncul di dalamnya. Contoh slide `120372` ada, **17 Agustus 1945** (`081745`) juga ada, tetapi `123456` tidak ada di sejuta digit pertama."
        ],
        changed: [["~", "Panjang string 32 → 1.000.002"], ["+", "120372 dan 081745 ditemukan"]],
        frames: steps[6]
      },
      {
        kind: "TEKNIK", short: "write_text", title: "Menulis ke file",
        text: [
          "Arah sebaliknya: `path.write_text(\"I love programming.\")`. Jika file belum ada, Python **membuatnya**, menulis teksnya, lalu **menutup file dengan benar** agar data tidak rusak.",
          "Program ini tidak mencetak apa pun di terminal. Hasilnya ada di file `programming.txt`, dan tetap ada setelah program selesai."
        ],
        changed: [["+", "programming.txt: 1 baris"]],
        frames: steps[7]
      },
      {
        kind: "TEKNIK", short: "Banyak baris", title: "Menulis banyak baris",
        text: [
          "`write_text()` hanya menerima **satu string**. Untuk beberapa baris, bangun dulu isinya: `contents = \"…\\n\"` lalu `contents += \"…\\n\"`. Karakter `\\n` menandai pindah baris.",
          "Satu kali `write_text(contents)` menulis ketiga baris sekaligus."
        ],
        changed: [["~", "programming.txt: 1 → 3 baris"]],
        frames: steps[8]
      },
      {
        kind: "KASUS", short: "Menimpa", title: "Kasus: isi lama tertimpa",
        text: [
          "Hati-hati: `write_text()` **selalu mengganti seluruh isi file**. Menulis `\"Hari ini belajar file.\\n\"` ke programming.txt menghapus ketiga baris lama.",
          "Untuk menambah tanpa menghapus, baca isi lama dulu, sambungkan, lalu tulis ulang: `path.write_text(path.read_text() + \"…\")`."
        ],
        changed: [["~", "programming.txt: 3 → 1 baris (tertimpa)"], ["~", "Lalu 1 → 2 baris (disambung)"]],
        frames: steps[9]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["File membuat data bertahan setelah program ditutup: baca ke memori, olah sebagai string atau list, lalu tulis kembali ke disk."],
        bullets: [
          "`Path('nama.txt')` menunjuk file; path relatif atau absolut.",
          "`read_text()` → satu string; `splitlines()` → list baris.",
          "`rstrip()`, `lstrip()`, `strip()` membuang spasi dan baris baru.",
          "`write_text(teks)` membuat file bila belum ada dan menutupnya dengan benar.",
          "`write_text()` menimpa seluruh isi lama."
        ],
        quiz: [
          { q: "Apa yang dikembalikan `path.read_text()`?", options: ["List berisi baris", "Satu string berisi seluruh isi file", "Jumlah baris", "Objek Path baru"], answer: 1, why: "read_text() membaca semuanya menjadi satu string; splitlines() yang mengubahnya menjadi list." },
          { q: "Baris file `'  8979323846'`. Setelah `.lstrip()` panjangnya…", options: ["12", "11", "10", "8"], answer: 2, why: "Dua spasi di kiri dibuang, tersisa 10 digit." },
          { q: "programming.txt berisi 3 baris. Lalu dijalankan `path.write_text(\"Halo\")`. Isinya sekarang…", options: ["4 baris", "3 baris + Halo di awal", "Hanya Halo", "Error karena file sudah ada"], answer: 2, why: "write_text() mengganti seluruh isi file." }
        ],
        changed: [],
        frames: steps[10]
      }
    ],
    next: "Pelajaran berikutnya: **Exception: try & except**, yaitu program yang tetap berjalan walau file tidak ada atau pengguna membagi dengan nol."
  });
})();
