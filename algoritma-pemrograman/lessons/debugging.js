/* Pelajaran: Error Handling & Jenis-Jenis Error (Modul 05 · Teori 11 · LO 3)
 * Mengikuti slide Session 11 "Error Handling and Debugging": kenapa exception handling penting (aplikasi crash,
 * contoh unggah gambar > 24 MB), Try and Except dengan divide32 (output 4.0 / Oops / 2.0), dan enam jenis error:
 * ValueError, ImportError, OSError, TypeError, NameError, IndexError.
 * Semua traceback dan output dicocokkan dengan Python 3.13 (termasuk saran "Did you mean" pada NameError).
 */
(function () {
  const val = (id, text, u, v, cls) => ({ id, text, u, v, cls: cls || "val" });
  const err = (name, msg, pos) => ({ id: "e", title: name, ...(pos || { u: 10, v: -7 }), theme: "rose", attrs: [["pesan", msg]] });
  const T = (file, line, code, mark, last, fn) => ["!Traceback (most recent call last):", "!  File \"" + file + "\", line " + line + ", in " + (fn || "<module>"), "!    " + code, ...(mark ? ["!    " + mark] : []), "!" + last];

  // Pohon kelas exception yang tumbuh selama pelajaran
  // u = posisi mendatar, v = posisi tegak (ke bawah)
  const EXC = { id: "X", title: "Exception", u: 0, v: -7, theme: "slate", kind: "block", members: [{ id: "m", label: "induk semua error", kind: "attr" }] };
  const KIDS = {
    Z: { title: "ZeroDivisionError", u: -12.6, v: 0, theme: "rose", ex: "32 / 0" },
    V: { title: "ValueError", u: -8.4, v: 0, theme: "sand", ex: "int('dua puluh')" },
    I: { title: "ImportError", u: -4.2, v: 0, theme: "violet", ex: "import requestz" },
    O: { title: "OSError", u: 0, v: 0, theme: "teal", ex: "file, folder, izin" },
    T: { title: "TypeError", u: 4.2, v: 0, theme: "blue", ex: "'Umur: ' + 20" },
    N: { title: "NameError", u: 8.4, v: 0, theme: "warm", ex: "print(nilai_ahkir)" },
    D: { title: "IndexError", u: 12.6, v: 0, theme: "sand", ex: "nilai[9]" }
  };
  const SUB = {
    M: { title: "ModuleNotFoundError", u: -4.2, v: 7, parent: "I", theme: "violet" },
    F: { title: "FileNotFoundError", u: 0.6, v: 7, parent: "O", theme: "teal" }
  };
  const tree = (keys) => [EXC].concat(keys.map((k) => {
    const d = KIDS[k] || SUB[k];
    return { id: k, title: d.title, u: d.u, v: d.v, theme: d.theme, kind: "block", parent: d.parent || "X", extLabel: false, members: d.ex ? [{ id: "m", label: d.ex, kind: "method" }] : [] };
  }));

  // ---------- kode ----------
  const CODE = {
    crash: [
      ["def", "def divide32(x):"],
      ["div", "    result = 32 / x"],
      ["pr", "    print(result)"],
      ["", ""],
      ["c1", "divide32(8)"],
      ["c2", "divide32(0)"],
      ["c3", "divide32(16)"]
    ],
    d32: [
      ["def", "def divide32(x):"],
      ["+t", "    try:"],
      ["div", "        result = 32 / x"],
      ["pr", "        print(result)"],
      ["+e", "    except ZeroDivisionError:"],
      ["+m", "        print(\"Oops! You can't divide by zero!\")"],
      ["", ""],
      ["c1", "divide32(8)"],
      ["c2", "divide32(0)"],
      ["c3", "divide32(16)"]
    ],
    val: [["bad", "umur = int('dua puluh')"]],
    valfix: [["+t", "try:"], ["bad", "    umur = int(input(\"Umur: \"))"], ["+e", "except ValueError:"], ["+m", "    print(\"Umur harus ditulis dengan angka, misalnya 20.\")"]],
    imp: [["bad", "import requestz"]],
    impfix: [["+t", "try:"], ["bad", "    import requestz"], ["+e", "except ImportError:"], ["+m", "    print(\"Modul requestz belum terpasang.\")"]],
    os: [["imp", "from pathlib import Path"], ["", ""], ["bad", "Path('arsip/catatan.txt').write_text('halo')"]],
    osfix: [["imp", "from pathlib import Path"], ["", ""], ["+t", "try:"], ["bad", "    Path(\"arsip/catatan.txt\").write_text(\"halo\")"], ["+e", "except OSError as e:"], ["+m", "    print(f\"Gagal menyimpan: {e}\")"]],
    typ: [["u", "umur = 20"], ["bad", "print('Umur: ' + umur)"]],
    typfix: [["u", "umur = 20"], ["+fix", "print('Umur: ' + str(umur))     # atau f'Umur: {umur}'"]],
    nam: [["u", "nilai_akhir = 85"], ["bad", "print(nilai_ahkir)"]],
    namfix: [["u", "nilai_akhir = 85"], ["+fix", "print(nilai_akhir)"]],
    idx: [["u", "nilai = [80, 75, 90, 65, 70]"], ["bad", "print(nilai[9])"]],
    idxfix: [["u", "nilai = [80, 75, 90, 65, 70]"], ["+fix", "if 9 < len(nilai):"], ["+fix2", "    print(nilai[9])"], ["+fix3", "else:"], ["+fix4", "    print(f\"Hanya ada {len(nilai)} nilai.\")"]],
    multi: [
      ["u", "nilai = [80, 75, 90, 65, 70]"],
      ["t", "try:"],
      ["in", "    posisi = int(input(\"Nomor mahasiswa (0-4): \"))"],
      ["pr", "    print(f\"Nilai: {nilai[posisi]}\")"],
      ["e1", "except ValueError:"],
      ["m1", "    print(\"Masukkan angka, bukan huruf!\")"],
      ["e2", "except IndexError:"],
      ["m2", "    print(f\"Hanya ada {len(nilai)} mahasiswa (0-{len(nilai) - 1}).\")"]
    ]
  };
  const lineOf = (ver, id) => CODE[ver].findIndex((l) => l[0].replace(/^\+/, "") === id) + 1;
  const TB32 = ["!Traceback (most recent call last):", "!  File \"divide32.py\", line " + lineOf("crash", "c2") + ", in <module>", "!    divide32(0)", "!    ~~~~~~~~^^^", "!  File \"divide32.py\", line " + lineOf("crash", "div") + ", in divide32", "!    result = 32 / x", "!             ~~~^~~", "!ZeroDivisionError: division by zero"];

  // ---------- metrik ----------
  const metricsOf = (f) => ({
    kinds: (f.classes || []).filter((c) => c.id !== "X").length,
    tb: (f.out || []).filter((l) => l === "!Traceback (most recent call last):").length,
    handled: f.handled || 0
  });
  const S = OOPStory({ classes: [], objects: [], vars: [], loose: [], out: [], code: "crash", handled: 0 }, metricsOf);
  const steps = [];

  // 1 — MASALAH: aplikasi berhenti
  S.s.loose = [val("x", "divide32(8)", 0.6, -1.2, "call")];
  S.s.out = ["4.0"];
  S.snap({ line: "c1", note: "32 / 8 = 4.0", tone: "done", dur: 1500 });
  S.s.loose = [val("x", "divide32(0)", 0.6, -1.2, "call")];
  S.s.objects = [err("ZeroDivisionError", "division by zero", { u: 3.4, v: -1.0 })];
  S.s.out = ["4.0", ...TB32];
  S.snap({ line: "c2", note: "32 / 0: program berhenti", tone: "alert", flow: { path: ["l:x", "o:e"], kind: "err" }, marks: { "o:e": "new" }, dur: 2400 });
  S.s.loose = [val("x", "divide32(16)", 0.6, -1.2, "call")];
  S.snap({ line: "c3", note: "divide32(16) tidak pernah dijalankan", tone: "alert", marks: { "l:x": "ghost" }, dur: 2200 });
  steps.push(S.take());

  // 2 — try/except divide32
  S.s.code = "d32";
  S.s.objects = [];
  S.s.out = [];
  S.s.loose = [];
  S.s.classes = [{ id: "try", title: "try:", u: -3.6, v: -0.8, theme: "blue", kind: "block", members: [{ id: "s0", label: "result = 32 / x", kind: "attr" }, { id: "s1", label: "print(result)", kind: "method" }] },
    { id: "exc", title: "except ZeroDivisionError:", u: 0.4, v: 2.4, theme: "rose", kind: "block", members: [{ id: "s0", label: "print(\"Oops! …\")", kind: "method" }] }];
  [[8, "4.0", true], [0, "Oops! You can't divide by zero!", false], [16, "2.0", true]].forEach(([x, o, ok], k) => {
    S.s.loose = [val("x", "divide32(" + x + ")", 3.6, -1.6, "call")];
    S.s.objects = ok ? [] : [err("ZeroDivisionError", "division by zero", { u: -0.4, v: 0.8 })];
    S.s.out.push(o);
    if (!ok) S.s.handled = 1;
    S.snap({ line: ok ? ["div", "pr"] : ["e", "m"], note: ok ? "32 / " + x + " = " + o : "Error ditangkap: pesan ramah, program lanjut", tone: ok ? "done" : "keep", flow: { path: ok ? ["l:x", "c:try"] : ["l:x", "c:try", "o:e", "c:exc"], kind: ok ? "go" : "err" }, marks: ok ? { "c:try": "ok" } : { "c:exc": "ok", "o:e": "new" }, dur: k === 1 ? 2400 : 1700 });
  });
  steps.push(S.take());
  const afterTry = JSON.parse(JSON.stringify(S.s));

  // 3 — membaca traceback
  S.s.code = "crash";
  S.s.classes = tree(["Z"]);
  S.s.loose = [];
  S.s.objects = [];
  S.s.out = TB32.slice();
  S.snap({ line: "c2", note: "Baca dari bawah: baris terakhir = jenis error + pesannya", marks: { "c:Z": "new" }, dur: 2400 });
  S.snap({ line: "div", note: "Naik ke atas: File … line " + lineOf("crash", "div") + " = tempat error terjadi; ~~~^~~ menunjuk bagiannya", marks: { "c:Z": "hl" }, dur: 2600 });
  S.snap({ line: "c2", note: "Paling atas: baris yang memanggil fungsi itu (line " + lineOf("crash", "c2") + ")", marks: { "c:X": "hl" }, dur: 2200 });
  steps.push(S.take());

  // 4..9 — enam jenis error
  const kinds = ["Z"];
  const errStep = (k, ver, fix, crashOut, handled, fixOut, noteBad, noteFix, extraKids) => {
    kinds.push(k, ...(extraKids || []));
    S.s.code = ver;
    S.s.classes = tree(kinds);
    S.s.objects = [];
    S.s.out = crashOut;
    S.snap({ line: "bad", note: noteBad, tone: "alert", marks: { ["c:" + (extraKids ? extraKids[0] : k)]: "new" }, dur: 2600 });
    S.s.code = fix;
    S.s.out = fixOut;
    if (handled) S.s.handled += 1;
    S.snap({ line: handled ? ["e", "m"] : "fix", note: noteFix, tone: "done", marks: { ["c:" + (extraKids ? extraKids[0] : k)]: "ok" }, dur: 2500 });
    steps.push(S.take());
  };
  errStep("V", "val", "valfix", T("umur.py", 1, "umur = int('dua puluh')", null, "ValueError: invalid literal for int() with base 10: 'dua puluh'"), true,
    ["Umur: dua puluh", "Umur harus ditulis dengan angka, misalnya 20."], "Tipe datanya benar (string), isinya tidak bisa diubah menjadi angka", "except ValueError: beri tahu format yang benar");
  errStep("I", "imp", "impfix", T("app.py", 1, "import requestz", null, "ModuleNotFoundError: No module named 'requestz'"), true,
    ["Modul requestz belum terpasang."], "Modul tidak ditemukan: ModuleNotFoundError, anak dari ImportError", "except ImportError juga menangkap anaknya", ["M"]);
  errStep("O", "os", "osfix", ["!Traceback (most recent call last):", "!  File \"simpan.py\", line " + lineOf("os", "bad") + ", in <module>", "!    Path('arsip/catatan.txt').write_text('halo')", "!  … (bagian dari dalam pathlib) …", "!FileNotFoundError: [Errno 2] No such file or directory: 'arsip/catatan.txt'"], true,
    ["Gagal menyimpan: [Errno 2] No such file or directory: 'arsip/catatan.txt'"], "Folder arsip/ tidak ada: FileNotFoundError, anggota keluarga OSError", "except OSError as e: tangkap semua masalah sistem file, e berisi pesannya", ["F"]);
  errStep("T", "typ", "typfix", T("umur.py", lineOf("typ", "bad"), "print('Umur: ' + umur)", "      ~~~~~~~~~^~~~~~", "TypeError: can only concatenate str (not \"int\") to str"), false,
    ["Umur: 20"], "Teks + angka: operasi ini tidak didukung untuk tipe tersebut", "Perbaiki kodenya: ubah angka menjadi teks dengan str()");
  errStep("N", "nam", "namfix", T("nilai.py", lineOf("nam", "bad"), "print(nilai_ahkir)", "      ^^^^^^^^^^^", "NameError: name 'nilai_ahkir' is not defined. Did you mean: 'nilai_akhir'?"), false,
    ["85"], "Salah ketik nama variabel. Python 3.13 bahkan menyarankan: Did you mean …?", "Perbaiki ejaannya: nilai_akhir");
  errStep("D", "idx", "idxfix", T("nilai.py", lineOf("idx", "bad"), "print(nilai[9])", "      ~~~~~^^^", "IndexError: list index out of range"), false,
    ["Hanya ada 5 nilai."], "Minta item ke-10 dari list berisi 5: indeks di luar batas", "Periksa dulu dengan len() sebelum mengakses");
  const allKinds = JSON.parse(JSON.stringify(S.s.classes));

  // 10 — SOLUSI: beberapa except sekaligus
  S.s.code = "multi";
  S.s.classes = tree(["V", "D"]);
  S.s.out = [];
  S.s.handled = 0;
  [["dua", "Masukkan angka, bukan huruf!", "V", "m1"], ["9", "Hanya ada 5 mahasiswa (0-4).", "D", "m2"], ["2", "Nilai: 90", null, "pr"]].forEach(([inp, o, k, ln]) => {
    S.s.out.push("Nomor mahasiswa (0-4): " + inp, o);
    if (k) S.s.handled += 1;
    S.s.objects = k ? [err(KIDS[k].title, k === "V" ? "invalid literal for int()" : "list index out of range", { u: 0, v: 8 })] : [];
    S.snap({ line: ln, note: k ? "Input '" + inp + "' → " + KIDS[k].title + " → except yang cocok" : "Input '2' → tidak ada error → nilai[2] = 90", tone: k ? "keep" : "done", flow: k ? { path: ["o:e", "c:" + k] } : undefined, marks: k ? { ["c:" + k]: "ok", "o:e": "new" } : {}, dur: 2400 });
  });
  steps.push(S.take());

  // 11 — RANGKUMAN
  S.s.classes = allKinds;
  S.s.objects = [];
  S.s.code = "multi";
  S.snap({ line: ["e1", "e2"], note: "Kenali jenisnya dari baris terakhir traceback", tone: "done", dur: 900 });
  steps.push(S.take());

  Kelas.registerLesson({
    slug: "debugging",
    renderer: "oop",
    title: "Error Handling & Jenis-Jenis Error",
    subtitle: "Aplikasi yang tiba-tiba berhenti membuat pengguna bingung. Kenali enam jenis error dari slide, cara membaca traceback, dan kapan error ditangkap atau diperbaiki.",
    minutes: 18,
    level: "Pemula",
    lo: "LO 3",
    learn: [
      { text: "Kenapa exception handling penting bagi pengguna", at: 0 },
      { text: "try dan except di dalam fungsi (divide32)", at: 1 },
      { text: "Membaca traceback untuk debugging", at: 2 },
      { text: "ValueError, ImportError, OSError, TypeError, NameError, IndexError", at: 3 },
      { text: "Beberapa except dalam satu try", at: 9 }
    ],
    metrics: [
      { key: "kinds", label: "Jenis error dikenal", icon: "◆" },
      { key: "tb", label: "Traceback (crash)", icon: "✕" },
      { key: "handled", label: "Error ditangani", icon: "✓" }
    ],
    legend: [
      { color: "#94a3b8", label: "Exception (induk)" },
      { color: "#fb7185", label: "Objek error" },
      { color: "#10b981", label: "Nilai / output" }
    ],
    code: CODE,
    initial: steps[0][0],
    steps: [
      {
        kind: "MASALAH", short: "Crash", title: "Aplikasi yang berhenti mendadak",
        text: [
          "Pernah melihat pesan *This application has stopped responding*? Itulah yang terjadi bila error tidak ditangani. Di sini `divide32(0)` membuat program berhenti, sehingga `divide32(16)` **tidak pernah dijalankan**.",
          "Slide mencontohkan aplikasi media sosial: saat kita mengunggah gambar lebih dari 24 MB, aplikasi tidak diam atau crash, tetapi menampilkan pesan bahwa ukurannya terlalu besar. Itulah **exception handling**."
        ],
        changed: [["+", "Output: 4.0"], ["+", "Traceback ZeroDivisionError"]],
        frames: steps[0]
      },
      {
        kind: "TEKNIK", short: "try-except", title: "try dan except di dalam fungsi",
        text: [
          "Blok `try` berisi kode yang **mungkin error**; blok `except` berisi **rencana cadangan** untuk jenis error tertentu. Keduanya bisa diletakkan di dalam fungsi.",
          "Output-nya sama dengan slide: `4.0`, `Oops! You can't divide by zero!`, `2.0`. Ketiga pemanggilan berjalan sampai selesai."
        ],
        callout: { type: "ANALOGI", text: "try seperti jaring pengaman di bawah pemain akrobat. Jika aksinya berhasil, jaring tidak terpakai; jika jatuh, jaring menangkapnya dan pertunjukan berlanjut." },
        changed: [["+", "try / except ZeroDivisionError"], ["~", "Traceback 1 → 0"]],
        frames: steps[1]
      },
      {
        kind: "TEKNIK", short: "Traceback", title: "Membaca traceback",
        text: [
          "Debugging dimulai dari membaca traceback **dari bawah ke atas**. Baris terakhir menyebut **jenis error dan pesannya**: `ZeroDivisionError: division by zero`.",
          "Di atasnya ada **lokasi**: `File …, line 2, in divide32`, dengan tanda `~~~^~~` di bawah bagian yang salah. Paling atas adalah baris yang **memanggil** fungsi itu (line 6). Semua jenis error adalah turunan dari kelas `Exception`."
        ],
        callout: { type: "IDE KUNCI", text: "Baris terakhir menjawab \"apa yang salah\". Baris File … line N menjawab \"di mana\". Mulailah selalu dari situ." },
        changed: [["+", "Pohon kelas: Exception → ZeroDivisionError"]],
        frames: steps[2]
      },
      {
        kind: "TEKNIK", short: "ValueError", title: "ValueError",
        text: [
          "**ValueError** muncul saat fungsi menerima tipe yang benar, tetapi **nilainya** tidak bisa dipakai. `int('dua puluh')`: argumennya string, tetapi isinya bukan angka. Slide mengibaratkannya pasak persegi di lubang bulat, misalnya mengunggah PDF ke tempat yang hanya menerima gambar.",
          "Karena asalnya dari input pengguna, error ini **ditangkap**: `except ValueError:` lalu beri tahu format yang benar."
        ],
        changed: [["+", "ValueError"], ["+", "except ValueError"]],
        frames: steps[3]
      },
      {
        kind: "TEKNIK", short: "ImportError", title: "ImportError",
        text: [
          "**ImportError** terjadi saat modul tidak bisa diimpor, misalnya belum terpasang, salah ketik namanya, atau gagal diunduh karena jaringan. `import requestz` menghasilkan `ModuleNotFoundError`, yaitu **anak** dari ImportError.",
          "Karena hubungan induk–anak itu, `except ImportError:` juga menangkap ModuleNotFoundError."
        ],
        changed: [["+", "ImportError → ModuleNotFoundError"]],
        frames: steps[4]
      },
      {
        kind: "TEKNIK", short: "OSError", title: "OSError",
        text: [
          "**OSError** adalah keluarga error dari **sistem operasi**: file atau folder tidak ada, izin akses ditolak, disk penuh, atau perangkat yang tidak didukung. Slide menyebut contoh aplikasi yang tidak cocok dengan versi sistem operasinya.",
          "Menyimpan ke folder `arsip/` yang belum ada menghasilkan `FileNotFoundError`, anggota keluarga OSError. `except OSError as e:` menangkap semuanya; `as e` menyimpan objek error sehingga pesannya bisa ditampilkan."
        ],
        changed: [["+", "OSError → FileNotFoundError"], ["+", "except OSError as e"]],
        frames: steps[5]
      },
      {
        kind: "TEKNIK", short: "TypeError", title: "TypeError",
        text: [
          "**TypeError** muncul saat operasi dipakai pada **tipe data yang tidak cocok**. `'Umur: ' + umur` mencoba menjumlahkan teks dengan angka: *can only concatenate str (not \"int\") to str*.",
          "Ini **bug di kode kita**, jadi lebih baik **diperbaiki** daripada ditangkap: `str(umur)` atau f-string `f'Umur: {umur}'`."
        ],
        changed: [["+", "TypeError"], ["~", "Diperbaiki dengan str()"]],
        frames: steps[6]
      },
      {
        kind: "TEKNIK", short: "NameError", title: "NameError",
        text: [
          "**NameError**: memanggil variabel atau fungsi yang **belum didefinisikan**, sering karena salah ketik. Slide mengibaratkannya mencari nama di buku telepon, tetapi namanya tidak ada.",
          "Python 3.13 membantu: `NameError: name 'nilai_ahkir' is not defined. Did you mean: 'nilai_akhir'?` Perbaiki ejaannya."
        ],
        changed: [["+", "NameError"], ["~", "nilai_ahkir → nilai_akhir"]],
        frames: steps[7]
      },
      {
        kind: "TEKNIK", short: "IndexError", title: "IndexError",
        text: [
          "**IndexError**: indeks di luar batas list. Seperti contoh slide, meminta item ke-10 dari list berisi 5: `nilai[9]` → *list index out of range*. Indeks yang sah hanya 0 sampai 4.",
          "Periksa dulu dengan `len()` sebelum mengakses, atau tangkap bila indeksnya berasal dari input pengguna (langkah berikutnya)."
        ],
        changed: [["+", "IndexError"], ["~", "Cek len(nilai) dulu"]],
        frames: steps[8]
      },
      {
        kind: "SOLUSI", short: "Multi except", title: "Beberapa except sekaligus",
        text: [
          "Satu `try` boleh punya **beberapa except**. Program meminta nomor mahasiswa: `dua` memicu ValueError, `9` memicu IndexError, dan `2` berhasil menampilkan `Nilai: 90`.",
          "Python memeriksa except **dari atas ke bawah** dan menjalankan yang pertama cocok. Program tidak pernah crash, dan setiap pesan menjelaskan apa yang salah."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Error dari luar program (input pengguna, file, jaringan, modul) sebaiknya ditangkap. Error karena kode kita sendiri (TypeError, NameError) sebaiknya diperbaiki, bukan disembunyikan dengan except." },
        changed: [["+", "except ValueError + except IndexError"], ["+", "3 input, 0 crash"]],
        frames: steps[9]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Exception handling membuat aplikasi memberi penjelasan alih-alih berhenti; traceback memberi tahu jenis dan lokasi error saat debugging."],
        bullets: [
          "try: kode yang mungkin error · except Jenis: rencana cadangan.",
          "Traceback dibaca dari bawah: jenis + pesan, lalu File … line N.",
          "ValueError (nilai tak sesuai), ImportError (modul), OSError (sistem/file).",
          "TypeError (tipe tak cocok), NameError (nama tak dikenal), IndexError (indeks di luar batas).",
          "except induk menangkap anaknya: ImportError ⊃ ModuleNotFoundError, OSError ⊃ FileNotFoundError."
        ],
        quiz: [
          { q: "`nilai = [1, 2, 3]` lalu `print(nilai[3])`. Error yang muncul…", options: ["ValueError", "IndexError", "NameError", "TypeError"], answer: 1, why: "Indeks yang sah 0–2; indeks 3 di luar batas." },
          { q: "`'Total: ' + 100` menghasilkan…", options: ["ValueError", "TypeError", "OSError", "Tidak error"], answer: 1, why: "String tidak bisa disambung langsung dengan int." },
          { q: "Bagian traceback yang menyebut jenis error ada di…", options: ["Baris paling atas", "Baris terakhir", "Baris File … line N", "Tidak disebutkan"], answer: 1, why: "Baris terakhir berisi jenis error dan pesannya." },
          { q: "`except OSError:` juga menangkap…", options: ["ValueError", "FileNotFoundError", "NameError", "IndexError"], answer: 1, why: "FileNotFoundError adalah turunan OSError." }
        ],
        changed: [],
        frames: steps[10]
      }
    ],
    next: "Latihan: buat program yang meminta nama file dan nomor baris, lalu menampilkan baris tersebut. Tangani FileNotFoundError, ValueError, dan IndexError dengan pesan yang jelas."
  });
})();
