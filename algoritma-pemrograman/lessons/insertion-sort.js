/* Pelajaran: Insertion Sort (Modul 06 · Teori 12 · LO 4)
 * Mengikuti slide Session 12 "Insertion sort": wadah bantu (Temp), membandingkan dengan indeks sebelumnya, n − 1 putaran,
 * gambar dengan data [52, 12, 69, 40, 48] (putaran 1–4), dan kode insertionSort(arr) dengan contoh [12, 11, 13, 5, 6].
 * Frame dihasilkan dengan menjalankan algoritmanya sungguhan; isi setiap putaran, jumlah perbandingan dan geseran
 * untuk data acak, terurut, dan terbalik, serta output contoh slide dicocokkan dengan Python 3.13.
 */
(function () {
  const DATA = [52, 12, 69, 40, 48];
  const ITEMS = DATA.map((v, i) => ({ id: "abcde"[i], name: "", v }));
  const START = ITEMS.map((x) => x.id);
  const VALS = Object.fromEntries(ITEMS.map((x) => [x.id, x.v]));
  const SORTED = START.slice().sort((a, b) => VALS[a] - VALS[b]);
  const REVERSED = SORTED.slice().reverse();

  const CODE = {
    ins: [
      ["def", "def insertionSort(arr):"],
      ["n", "    n = len(arr)"],
      ["g1", "    if n <= 1:"],
      ["g2", "        return"],
      ["for", "    for i in range(1, n):"],
      ["key", "        key = arr[i]"],
      ["j", "        j = i-1"],
      ["wh", "        while j >= 0 and key < arr[j]:"],
      ["sh", "            arr[j+1] = arr[j]"],
      ["dec", "            j -= 1"],
      ["put", "        arr[j+1] = key"],
      ["", ""],
      ["arr", "arr = [52, 12, 69, 40, 48]"],
      ["call", "insertionSort(arr)"],
      ["pr", "print(arr)"]
    ]
  };

  const LIFT = 2.0;
  /* Jalankan insertion sort dan rekam setiap kejadian sebagai frame. */
  function trace(start, opts) {
    const order = start.slice(), n = order.length, v = (k) => VALS[order[k]];
    const quick = opts && opts.quick;
    let c = 0, s = 0, p = 0;
    const out = [];
    const listStr = () => "[" + order.map((id) => VALS[id]).join(", ") + "]";
    const teal = (upto, skip) => Object.fromEntries([...Array(upto).keys()].filter((k) => k !== skip).map((k) => [k, "teal"]));
    const push = (fr) => out.push({ order: order.slice(), vals: VALS, code: "ins", metrics: { c, s, p }, ...fr });
    for (let i = 1; i < n; i++) {
      p = i;
      const keyId = order[i], key = VALS[keyId];
      let pos = i, j = i - 1;
      if (!quick) push({ pass: i, type: "take", line: "key", vars: { i, key, j }, lift: { [keyId]: LIFT }, hl: teal(i), ptrs: [{ i: pos, text: "key → Temp" }], note: "Putaran " + i + ": ambil " + key + " ke Temp", tone: "swap", dur: 1300 });
      while (j >= 0) {
        c++;
        const less = key < v(j);
        if (!quick) push({ pass: i, type: "cmp", line: "wh", vars: { i, key, j }, lift: { [keyId]: LIFT }, hl: teal(i, pos), cmp: [j, pos], ptrs: [{ i: j, text: "j" }, { i: pos, text: "key" }], note: key + " < " + v(j) + " ?", dur: 800 });
        if (!less) break;
        [order[j], order[pos]] = [order[pos], order[j]];
        s++;
        pos = j; j--;
        if (!quick) push({ pass: i, type: "shift", line: "sh", result: "move", vars: { i, key, j }, lift: { [keyId]: LIFT }, hl: teal(i + 1, pos), ptrs: [{ i: pos, text: "key" }], note: "Ya → geser " + v(pos + 1) + " ke kanan", tone: "swap", dur: 900 });
      }
      push({ pass: i, type: "put", line: "put", vars: { i, key, j }, hl: teal(i + 1), ptrs: [{ i: pos, text: "arr[j+1] = key" }], note: (pos === i ? key + " tetap di [" + i + "]" : "Sisipkan " + key + " di [" + pos + "]") + " → " + listStr(), tone: "done", dur: quick ? 1400 : 1300 });
    }
    push({ type: "done", line: "pr", vars: {}, sortedFrom: 0, note: "Selesai: " + listStr(), tone: "done", dur: 1100 });
    return out;
  }

  const MAIN = trace(START), BEST = trace(SORTED, { quick: true }), WORST = trace(REVERSED, { quick: true });
  const last = (a) => a[a.length - 1];
  const pass = (k) => MAIN.filter((f) => f.pass === k);
  const FM = last(MAIN).metrics, FB = last(BEST).metrics, FW = last(WORST).metrics;   // 8/5 · 4/0 · 10/10
  const initial = { order: START, vals: VALS, code: "ins", line: "arr", vars: {}, note: "Data dari gambar slide", metrics: {} };

  Kelas.registerLesson({
    slug: "insertion-sort",
    renderer: "sort",
    title: "Insertion Sort",
    subtitle: "Ambil satu nilai ke wadah sementara, geser yang lebih besar ke kanan, lalu sisipkan nilai itu di celah yang benar.",
    minutes: 15,
    level: "Pemula",
    lo: "LO 4",
    learn: [
      { text: "key dan wadah bantu (Temp)", at: 1 },
      { text: "Menggeser elemen yang lebih besar ke kanan", at: 1 },
      { text: "Putaran yang tidak mengubah apa pun", at: 2 },
      { text: "Kasus terbaik (data urut) dan terburuk (data terbalik)", at: 5 },
      { text: "Membaca kode insertionSort dari slide", at: 7 }
    ],
    metrics: [
      { key: "c", label: "Perbandingan", icon: "⇄" },
      { key: "s", label: "Geseran", icon: "→" },
      { key: "p", label: "Putaran", icon: "↻" }
    ],
    legend: [
      { color: "#f59e0b", label: "key / dibandingkan" },
      { color: "#14b8a6", label: "Bagian kiri yang sudah urut" },
      { color: "#10b981", label: "Selesai" }
    ],
    sort: { items: ITEMS, code: CODE, listName: "arr", range: [0, 75], indexLabels: true, top: 6.6 },
    initial,
    steps: [
      {
        kind: "MASALAH", short: "Kartu", title: "Menyisipkan seperti kartu",
        text: [
          "Data dari gambar slide: `[52, 12, 69, 40, 48]`. Insertion sort bekerja seperti merapikan kartu di tangan: kartu-kartu di kiri sudah urut, lalu satu kartu baru **disisipkan** ke celah yang tepat.",
          "Slide menyebut tiga cirinya: memakai **wadah bantu** (*helper container*, di gambar disebut *Temp*), nilai dibandingkan dengan **indeks sebelumnya**, dan ada **n − 1 putaran**."
        ],
        callout: { type: "ANALOGI", text: "Saat main kartu, kita mengambil satu kartu baru, menggeser kartu yang lebih besar sedikit ke kanan, lalu menyelipkan kartu baru di celahnya." },
        changed: [["+", "arr = [52, 12, 69, 40, 48]"]],
        frames: [initial]
      },
      {
        kind: "TEKNIK", short: "Putaran 1", title: "Ambil, geser, sisipkan",
        text: [
          "Bagian kiri mula-mula hanya `[52]`, dan satu nilai pasti sudah urut. (Karena itu kode slide langsung `return` bila `n <= 1`.) Putaran 1: `key = arr[1] = 12` diangkat ke Temp, lalu `j = 0`.",
          "Selama `key < arr[j]`, nilai di `arr[j]` **digeser** ke kanan (`arr[j+1] = arr[j]`) dan `j` mundur. 12 < 52, jadi 52 bergeser. `j` menjadi −1, perulangan berhenti, lalu `arr[j+1] = key` menaruh 12 di `[0]`. Hasil: `[12, 52, 69, 40, 48]`, sama dengan gambar slide."
        ],
        callout: { type: "IDE KUNCI", text: "Insertion sort tidak menukar pasangan; ia menggeser. Setiap geseran memindahkan satu nilai satu langkah ke kanan untuk memberi celah bagi key." },
        changed: [["~", "[52, 12, …] → [12, 52, …]"], ["+", "1 geseran"]],
        frames: pass(1)
      },
      {
        kind: "TEKNIK", short: "Putaran 2", title: "Putaran tanpa perubahan",
        text: [
          "Putaran 2: `key = 69`. Perbandingan pertama 69 < 52? **Tidak**, jadi perulangan langsung berhenti dan 69 kembali ke tempatnya. Hanya **1 perbandingan, 0 geseran**.",
          "Inilah poin slide: *every round did not produce the biggest value or the smallest value*. Berbeda dengan bubble dan selection sort, bagian kiri hanya **urut sementara**, belum final; nilai yang datang belakangan masih bisa menyelinap di antaranya."
        ],
        changed: [["~", "Isi tetap [12, 52, 69, 40, 48]"], ["+", "1 perbandingan, 0 geseran"]],
        frames: pass(2)
      },
      {
        kind: "TEKNIK", short: "Putaran 3", title: "Menggeser dua nilai",
        text: [
          "Putaran 3: `key = 40`. 40 < 69 → geser 69. 40 < 52 → geser 52. 40 < 12? Tidak, berhenti. 40 disisipkan di `[1]`.",
          "Hasil: `[12, 40, 52, 69, 48]`, persis seperti gambar slide putaran 3."
        ],
        changed: [["~", "→ [12, 40, 52, 69, 48]"], ["+", "2 geseran"]],
        frames: pass(3)
      },
      {
        kind: "SOLUSI", short: "Putaran 4", title: "Putaran terakhir",
        text: [
          "Putaran 4: `key = 48`. 69 dan 52 digeser, berhenti di 40, lalu 48 disisipkan di `[2]`. Hasil akhir `[12, 40, 48, 52, 69]`.",
          "Totalnya **" + FM.p + " putaran** (n − 1), **" + FM.c + " perbandingan**, dan **" + FM.s + " geseran**."
        ],
        changed: [["~", "Hasil: [12, 40, 48, 52, 69]"], ["~", "Perbandingan → " + FM.c + ", geseran → " + FM.s]],
        frames: pass(4).concat([last(MAIN)])
      },
      {
        kind: "KASUS", short: "Sudah urut", title: "Kasus: data sudah urut",
        text: [
          "Bagaimana jika data masuk sudah urut: `[12, 40, 48, 52, 69]`? Setiap key hanya dibandingkan **sekali** dengan tetangga kirinya, langsung berhenti, dan tidak ada yang digeser.",
          "Hanya **" + FB.c + " perbandingan, " + FB.s + " geseran**. Inilah keunggulan insertion sort: sangat cepat untuk data yang sudah atau hampir urut, misalnya daftar nilai yang hanya ditambah satu mahasiswa baru."
        ],
        changed: [["~", "Perbandingan " + FM.c + " → " + FB.c], ["~", "Geseran " + FM.s + " → " + FB.s]],
        frames: BEST
      },
      {
        kind: "KASUS", short: "Terbalik", title: "Kasus: data terbalik",
        text: [
          "Kebalikannya, data terbalik `[69, 52, 48, 40, 12]`: setiap key harus melewati **semua** nilai di kirinya.",
          "Hasilnya **" + FW.c + " perbandingan dan " + FW.s + " geseran**, yaitu `n(n − 1)/2`. Untuk 1.000 data terbalik: 499.500 geseran. Kasus terburuk insertion sort tetap **O(n²)**."
        ],
        changed: [["~", "Perbandingan → " + FW.c], ["~", "Geseran → " + FW.s]],
        frames: WORST
      },
      {
        kind: "KASUS", short: "Kode slide", title: "Kasus: contoh kode slide",
        text: [
          "Kode slide menjalankan `insertionSort` pada `[12, 11, 13, 5, 6]` dan mencetak `[5, 6, 11, 12, 13]`.",
          "Catatan kecil: slide menampilkan judul *Sorted array is:* pada output, tetapi kode yang tertulis hanya `print(arr)`, sehingga yang benar-benar tercetak hanya list-nya."
        ],
        changed: [["+", "Output: [5, 6, 11, 12, 13]"]],
        frames: [{ ...last(MAIN), view: "summary", summary: {
          title: "Biaya insertion sort untuk 5 data",
          sub: "Dijalankan pada nilai yang sama dengan tiga urutan awal berbeda.",
          rows: [
            { label: "Data slide [52, 12, 69, 40, 48]", value: FM.c + " banding · " + FM.s + " geser" },
            { label: "Sudah urut", note: "kasus terbaik: n − 1 perbandingan", value: FB.c + " banding · " + FB.s + " geser", hl: true },
            { label: "Terbalik", note: "kasus terburuk: n(n − 1)/2", value: FW.c + " banding · " + FW.s + " geser" },
            { label: "Contoh kode slide [12, 11, 13, 5, 6]", value: "[5, 6, 11, 12, 13]" }
          ],
          foot: "Semakin urut data awalnya, semakin cepat insertion sort selesai." }, dur: 1200 }]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Insertion sort menyisipkan satu key setiap putaran ke bagian kiri yang sudah urut, dengan menggeser nilai yang lebih besar."],
        bullets: [
          "key = arr[i] disimpan di wadah bantu (Temp).",
          "Selama key < arr[j]: geser arr[j] ke kanan, j mundur.",
          "arr[j+1] = key menyisipkan key ke celahnya.",
          "n − 1 putaran; bagian kiri urut sementara, belum final.",
          "Terbaik n − 1 perbandingan (data urut), terburuk n(n − 1)/2 (data terbalik)."
        ],
        quiz: [
          { q: "Data [20, 30, 10]. Setelah putaran 1 (i = 1) insertion sort, isinya…", options: ["[20, 30, 10]", "[10, 20, 30]", "[20, 10, 30]", "[30, 20, 10]"], answer: 0, why: "key = 30 tidak lebih kecil dari 20, jadi tidak ada geseran." },
          { q: "Apa yang dilakukan `arr[j+1] = arr[j]`?", options: ["Menukar dua nilai", "Menggeser arr[j] satu posisi ke kanan", "Menyimpan key", "Menghapus arr[j]"], answer: 1, why: "Nilai yang lebih besar dari key disalin ke kanan untuk memberi celah." },
          { q: "Untuk data yang sudah urut, insertion sort dengan n = 100 melakukan berapa perbandingan?", options: ["99", "100", "4.950", "10.000"], answer: 0, why: "Setiap key hanya sekali dibandingkan dengan tetangga kirinya: n − 1." }
        ],
        changed: [],
        frames: [{ ...last(MAIN), note: "12 · 40 · 48 · 52 · 69", dur: 900 }]
      }
    ],
    next: "Pelajaran berikutnya: **Merge Sort**, yaitu membagi data menjadi dua, mengurutkan masing-masing, lalu menggabungkannya kembali."
  });
})();
