/* Pelajaran: Selection Sort (Modul 06 · Teori 12 · LO 4)
 * Mengikuti slide Session 12 "Selection sort": kode selectionSort(array, size) yang mencari nilai terkecil (min_index)
 * dan gambar slide yang mencari nilai terbesar (Imak) lalu menaruhnya di akhir, dengan data [52, 12, 69, 40, 18].
 * Frame dihasilkan dengan menjalankan algoritmanya sungguhan (fungsi trace). Hasil setiap putaran, jumlah perbandingan,
 * dan output contoh slide ([-2, 45, 0, 11, -9, 88, -97, -202, 747]) dicocokkan dengan Python 3.13.
 */
(function () {
  const DATA = [52, 12, 69, 40, 18];
  const ITEMS = DATA.map((v, i) => ({ id: "abcde"[i], name: "", v }));
  const START = ITEMS.map((x) => x.id);
  const VALS = Object.fromEntries(ITEMS.map((x) => [x.id, x.v]));

  const CODE = {
    min: [
      ["def", "def selectionSort(array, size):"],
      ["for", "    for ind in range(size):"],
      ["mi", "        min_index = ind"],
      ["forj", "        for j in range(ind + 1, size):"],
      ["c1", "            # select the minimum element in every iteration"],
      ["if", "            if array[j] < array[min_index]:"],
      ["set", "                min_index = j"],
      ["c2", "        # swapping the elements to sort the array"],
      ["swap", "        (array[ind], array[min_index]) = (array[min_index], array[ind])"],
      ["", ""],
      ["arr", "arr = [52, 12, 69, 40, 18]"],
      ["call", "selectionSort(arr, len(arr))"],
      ["pr", "print(arr)"]
    ],
    max: [
      ["def", "def selectionSortMax(array, size):"],
      ["for", "    for akhir in range(size - 1, 0, -1):"],
      ["mi", "        imak = 0"],
      ["forj", "        for j in range(1, akhir + 1):"],
      ["if", "            if array[j] > array[imak]:"],
      ["set", "                imak = j"],
      ["swap", "        (array[akhir], array[imak]) = (array[imak], array[akhir])"],
      ["", ""],
      ["arr", "arr = [52, 12, 69, 40, 18]"],
      ["call", "selectionSortMax(arr, len(arr))"],
      ["pr", "print(arr)"]
    ]
  };

  /* Selection sort (minimum ke depan), setiap kejadian menjadi frame. */
  function traceMin() {
    const order = START.slice(), n = order.length, v = (k) => VALS[order[k]];
    let c = 0, s = 0, p = 0;
    const out = [];
    const push = (fr) => out.push({ order: order.slice(), vals: VALS, code: "min", done: [...Array(fr.doneN).keys()], metrics: { c, s, p }, ...fr });
    for (let ind = 0; ind < n; ind++) {
      let mi = ind;
      p = ind + 1;
      const ptr = (j) => [{ i: ind, text: "ind" }, { i: mi, text: "min_index" }].concat(j == null ? [] : [{ i: j, text: "j" }]);
      push({ pass: ind, type: "start", line: "mi", doneN: ind, vars: { ind, min_index: mi }, ptrs: ptr(), hl: { [mi]: "violet" }, note: "Putaran " + (ind + 1) + ": anggap " + v(mi) + " yang terkecil", dur: 1100 });
      for (let j = ind + 1; j < n; j++) {
        c++;
        const less = v(j) < v(mi);
        push({ pass: ind, type: "cmp", line: "if", doneN: ind, cmp: [mi, j].sort((a, b) => a - b), vars: { ind, min_index: mi, j }, ptrs: ptr(j), note: v(j) + " < " + v(mi) + " ?", dur: 800 });
        if (less) mi = j;
        push({ pass: ind, type: less ? "newmin" : "keep", line: less ? "set" : "if", doneN: ind, vars: { ind, min_index: mi, j }, ptrs: ptr(j), hl: { [mi]: "violet" }, note: less ? "Ya → min_index = " + j + " (" + v(mi) + ")" : "Tidak → terkecil tetap " + v(mi), tone: less ? "swap" : "keep", dur: 750 });
      }
      if (mi !== ind) {
        [order[ind], order[mi]] = [order[mi], order[ind]];
        s++;
        push({ pass: ind, type: "swap", line: "swap", doneN: ind + 1, cmp: [ind, mi], result: "swap", vars: { ind, min_index: mi }, ptrs: [{ i: ind, text: "ind" }, { i: mi, text: "min_index" }], note: "Tukar: " + v(ind) + " ke posisi [" + ind + "]", tone: "swap", dur: 1100 });
      } else {
        push({ pass: ind, type: "self", line: "swap", doneN: ind + 1, vars: { ind, min_index: mi }, ptrs: [{ i: ind, text: "ind · min_index" }], note: v(ind) + " sudah di tempatnya (tukar dengan dirinya sendiri)", tone: "keep", dur: 1100 });
      }
    }
    push({ type: "done", line: "pr", doneN: n, vars: {}, note: "Selesai: [" + order.map((id) => VALS[id]).join(", ") + "]", tone: "done", dur: 1000 });
    return out;
  }

  /* Versi gambar slide: cari terbesar (imak), taruh di akhir. */
  function traceMax() {
    const order = START.slice(), n = order.length, v = (k) => VALS[order[k]];
    let c = 0, s = 0, p = 0;
    const out = [];
    for (let akhir = n - 1; akhir > 0; akhir--) {
      p++;
      let im = 0;
      for (let j = 1; j <= akhir; j++) { c++; if (v(j) > v(im)) im = j; }
      out.push({ order: order.slice(), vals: VALS, code: "max", sortedFrom: akhir + 1, metrics: { c, s, p }, line: "set", vars: { akhir, imak: im }, ptrs: [{ i: im, text: "imak" }, { i: akhir, text: "akhir" }], hl: { [im]: "violet" }, note: "Putaran " + p + ": terbesar " + v(im) + " di [" + im + "]", dur: 1500 });
      if (im !== akhir) { [order[akhir], order[im]] = [order[im], order[akhir]]; s++; }
      out.push({ order: order.slice(), vals: VALS, code: "max", sortedFrom: akhir, metrics: { c, s, p }, line: "swap", cmp: im !== akhir ? [im, akhir] : [], result: "swap", vars: { akhir, imak: im }, ptrs: [{ i: akhir, text: "akhir" }], note: "→ [" + order.map((id) => VALS[id]).join(", ") + "]", tone: "swap", dur: 1500 });
    }
    out.push({ order: order.slice(), vals: VALS, code: "max", sortedFrom: 0, metrics: { c, s, p }, line: "pr", vars: {}, note: "Hasil sama: [" + order.map((id) => VALS[id]).join(", ") + "]", tone: "done", dur: 1200 });
    return out;
  }

  const MIN = traceMin(), MAX = traceMax();
  const passFrames = (k) => MIN.filter((f) => f.pass === k);
  const last = (a) => a[a.length - 1];
  const FIN = last(MIN).metrics;          // c = 10, s = 4, p = 5
  const initial = { order: START, vals: VALS, code: "min", line: "arr", vars: {}, note: "Lima nilai dari gambar slide", metrics: {} };
  const p0 = passFrames(0);

  Kelas.registerLesson({
    slug: "selection-sort",
    renderer: "sort",
    title: "Selection Sort",
    subtitle: "Setiap putaran memilih satu nilai, yaitu yang terkecil, lalu menaruhnya di posisi yang benar dengan satu kali tukar.",
    minutes: 15,
    level: "Pemula",
    lo: "LO 4",
    learn: [
      { text: "Mencari nilai terkecil dengan min_index", at: 1 },
      { text: "Satu tukar per putaran", at: 2 },
      { text: "Jumlah putaran dan perbandingan", at: 4 },
      { text: "Variasi slide: cari terbesar, taruh di akhir", at: 5 },
      { text: "Membandingkan biaya dengan bubble sort", at: 6 }
    ],
    metrics: [
      { key: "c", label: "Perbandingan", icon: "⇄" },
      { key: "s", label: "Pertukaran", icon: "↔" },
      { key: "p", label: "Putaran", icon: "↻" }
    ],
    legend: [
      { color: "#f59e0b", label: "Dibandingkan / ditukar" },
      { color: "#8b5cf6", label: "Terkecil sementara" },
      { color: "#10b981", label: "Sudah di posisi akhir" }
    ],
    sort: { items: ITEMS, code: CODE, listName: "arr", range: [0, 75], indexLabels: true },
    initial,
    steps: [
      {
        kind: "MASALAH", short: "Data acak", title: "Lima nilai, belum berurutan",
        text: [
          "Data dari gambar slide: `[52, 12, 69, 40, 18]`. Bubble sort mengurutkannya dengan menukar tetangga, dan untuk data ini butuh **6 pertukaran**.",
          "**Selection sort** berpikir lain: di setiap putaran, **pilih** (*select*) satu nilai yang tepat, lalu taruh di posisinya dengan **satu kali tukar**."
        ],
        callout: { type: "ANALOGI", text: "Seperti menyusun barisan upacara dari yang terpendek: cari siswa terpendek, suruh berdiri paling depan. Lalu cari yang terpendek dari sisanya, dan seterusnya." },
        changed: [["+", "arr = [52, 12, 69, 40, 18]"]],
        frames: [initial]
      },
      {
        kind: "TEKNIK", short: "Cari minimum", title: "Mencari yang terkecil",
        text: [
          "Putaran 1 dimulai dari `ind = 0`. Anggap dulu `array[0] = 52` yang terkecil: `min_index = 0`.",
          "Lalu `j` menyusuri sisa list. Setiap kali `array[j] < array[min_index]`, catat posisi baru di `min_index`. Di akhir penyusuran, terkecilnya adalah **12** di indeks 1. Belum ada yang ditukar."
        ],
        changed: [["+", "min_index = 1 (nilai 12)"], ["~", "Perbandingan 0 → 4"]],
        frames: p0.filter((f) => f.type !== "swap")
      },
      {
        kind: "TEKNIK", short: "Tukar", title: "Satu tukar ke depan",
        text: [
          "Baru setelah penyusuran selesai, `array[ind]` ditukar dengan `array[min_index]`: 52 dan 12 bertukar tempat.",
          "Posisi `[0]` sekarang **final**: 12 adalah nilai terkecil dan tidak akan berpindah lagi."
        ],
        callout: { type: "IDE KUNCI", text: "Bubble sort menukar setiap kali menemukan pasangan terbalik. Selection sort hanya mencatat posisi (min_index) dan menukar sekali di akhir putaran." },
        changed: [["~", "[52, 12, …] → [12, 52, …]"], ["+", "[0] final"]],
        frames: p0.filter((f) => f.type === "swap")
      },
      {
        kind: "TEKNIK", short: "Putaran 2", title: "Putaran 2: sisanya saja",
        text: [
          "Putaran 2 mulai dari `ind = 1`; bagian yang sudah final tidak disentuh lagi. Dari `[52, 69, 40, 18]` terkecilnya **18** di indeks 4.",
          "Tukar 52 dan 18. Sekarang `[12, 18, 69, 40, 52]`: dua posisi pertama final. Perbandingan di putaran ini hanya 3."
        ],
        changed: [["~", "[12, 52, 69, 40, 18] → [12, 18, 69, 40, 52]"], ["~", "Perbandingan 4 → 7"]],
        frames: passFrames(1)
      },
      {
        kind: "SOLUSI", short: "Selesai", title: "Putaran 3 sampai 5",
        text: [
          "Putaran 3: terkecil dari `[69, 40, 52]` adalah 40 → tukar dengan 69. Putaran 4: dari `[69, 52]` terkecilnya 52 → tukar. Putaran 5 hanya tersisa satu nilai, sehingga tidak ada perbandingan.",
          "Hasil: `[12, 18, 40, 52, 69]`. Totalnya **" + FIN.c + " perbandingan** dan **" + FIN.s + " pertukaran**. Kode slide berputar `range(size)` = 5 kali, padahal putaran terakhir tidak mengubah apa pun; slide sendiri menyebut cukup **n − 1** putaran."
        ],
        changed: [["~", "Hasil: [12, 18, 40, 52, 69]"], ["~", "Perbandingan 7 → " + FIN.c], ["~", "Pertukaran 2 → " + FIN.s]],
        frames: MIN.filter((f) => f.pass >= 2 || f.type === "done")
      },
      {
        kind: "KASUS", short: "Versi slide", title: "Kasus: cari yang terbesar",
        text: [
          "Gambar di slide memakai variasi lain: setiap putaran mencari **nilai terbesar** (dicatat sebagai `Imak`) lalu menaruhnya **di akhir**. Teks slide pun menulis *search for the biggest value put at the end of array*.",
          "Hasil per putaran sama dengan gambar: `[52, 12, 18, 40, 69]` → `[40, 12, 18, 52, 69]` → `[18, 12, 40, 52, 69]` → `[12, 18, 40, 52, 69]`. Arahnya berlawanan, idenya sama: pilih satu nilai ekstrem, tukar sekali."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "Kode di slide memakai versi minimum (min_index), sedangkan gambarnya memakai versi maksimum (Imak). Keduanya benar dan sama-sama selection sort." },
        changed: [["+", "Variasi: imak, taruh di akhir"], ["~", "4 putaran, 10 perbandingan, 4 pertukaran"]],
        frames: MAX
      },
      {
        kind: "KASUS", short: "Biaya", title: "Kasus: berapa biayanya?",
        text: [
          "Perbandingan selection sort **selalu** `n(n − 1)/2`, berapa pun kondisi datanya: 10 untuk 5 data, 499.500 untuk 1.000 data. Ia tidak bisa berhenti lebih awal seperti bubble sort.",
          "Kelebihannya ada di pertukaran: paling banyak **n − 1**. Untuk 1.000 data, paling banyak 999 kali tukar, sedangkan bubble sort bisa sampai 499.500 kali. Contoh kode slide `[-2, 45, 0, 11, -9, 88, -97, -202, 747]` menghasilkan `[-202, -97, -9, -2, 0, 11, 45, 88, 747]`."
        ],
        changed: [["+", "Perbandingan selalu n(n − 1)/2"], ["+", "Pertukaran ≤ n − 1"]],
        frames: [{ ...last(MIN), view: "summary", summary: {
          title: "Selection sort vs bubble sort",
          sub: "Data slide [52, 12, 69, 40, 18] dan perkiraan untuk 1.000 data.",
          rows: [
            { label: "Perbandingan (5 data)", note: "selection = bubble versi dasar", value: "10" },
            { label: "Pertukaran bubble sort (5 data)", value: "6" },
            { label: "Pertukaran selection sort (5 data)", value: "4", hl: true },
            { label: "Perbandingan (1.000 data)", note: "keduanya, kasus terburuk", value: "499.500" },
            { label: "Pertukaran maksimum selection sort (1.000 data)", value: "999", hl: true },
            { label: "Pertukaran maksimum bubble sort (1.000 data)", value: "499.500" }
          ],
          foot: "Kompleksitas waktu keduanya **O(n²)**, seperti komentar di kode slide: *time complexity O(n\\*n)*." }, dur: 1200 }]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Selection sort memilih nilai terkecil di setiap putaran dan menukarnya sekali ke depan."],
        bullets: [
          "Cari min_index di bagian yang belum urut, lalu tukar dengan array[ind].",
          "Setelah putaran ke-k, k posisi pertama sudah final.",
          "Cukup n − 1 putaran; perbandingan selalu n(n − 1)/2.",
          "Pertukaran paling banyak n − 1, jauh lebih sedikit daripada bubble sort.",
          "Variasi lain: cari terbesar (imak) dan taruh di akhir."
        ],
        quiz: [
          { q: "Data [30, 10, 20]. Setelah putaran pertama selection sort (versi minimum), isinya…", options: ["[10, 30, 20]", "[10, 20, 30]", "[30, 20, 10]", "[20, 10, 30]"], answer: 0, why: "Terkecil 10 ditukar dengan 30 di posisi [0]; sisanya belum disentuh." },
          { q: "Berapa perbandingan selection sort untuk 6 data?", options: ["5", "6", "15", "36"], answer: 2, why: "n(n − 1)/2 = 6 × 5 / 2 = 15." },
          { q: "Kelebihan utama selection sort dibanding bubble sort adalah…", options: ["Perbandingannya lebih sedikit", "Pertukarannya paling banyak n − 1", "Bisa berhenti lebih awal", "Kompleksitasnya O(n log n)"], answer: 1, why: "Selection sort hanya menukar sekali per putaran." }
        ],
        changed: [],
        frames: [{ ...last(MIN), note: "12 · 18 · 40 · 52 · 69", dur: 900 }]
      }
    ],
    next: "Pelajaran berikutnya: **Insertion Sort**, yaitu menyisipkan satu kartu ke tempatnya di antara kartu yang sudah urut."
  });
})();
