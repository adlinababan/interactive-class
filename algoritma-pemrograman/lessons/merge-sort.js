/* Pelajaran: Merge Sort (Modul 06 · Teori 12 · Lab 10 · LO 4)
 * Mengikuti slide Session 12 "Merge sort": bagi data menjadi dua berdasarkan indeks, urutkan masing-masing, gabungkan lagi.
 * Kode merge(arr, l, m, r) dan mergeSort(arr, l, r) dari slide dengan contoh [12, 11, 13, 5, 6, 7]
 * (output "5 6 7 11 12 13"), serta gambar slide dengan 11 data [32, 75, 69, 58, 21, 40, 22, 13, 55, 19, 68].
 * Frame dihasilkan dengan menjalankan algoritmanya sungguhan. Output, isi setiap tahap gambar slide (bottom-up), dan jumlah
 * perbandingan untuk 1.000 data acak (merge 8.702, insertion 257.651, seed 12) dicocokkan dengan Python 3.13.
 */
(function () {
  const DATA = [12, 11, 13, 5, 6, 7];
  const ITEMS = DATA.map((v, i) => ({ id: "abcdef"[i], name: "", v }));
  const START = ITEMS.map((x) => x.id);
  const VALS = Object.fromEntries(ITEMS.map((x) => [x.id, x.v]));

  const CODE = {
    ms: [
      ["mdef", "def merge(arr, l, m, r):"],
      ["n12", "    n1 = m - l + 1;  n2 = r - m"],
      ["tmp", "    L = [0] * (n1);  R = [0] * (n2)"],
      ["cpL", "    for i in range(0, n1): L[i] = arr[l + i]"],
      ["cpR", "    for j in range(0, n2): R[j] = arr[m + 1 + j]"],
      ["ijk", "    i = 0;  j = 0;  k = l"],
      ["wh", "    while i < n1 and j < n2:"],
      ["if", "        if L[i] <= R[j]:"],
      ["tL", "            arr[k] = L[i];  i += 1"],
      ["el", "        else:"],
      ["tR", "            arr[k] = R[j];  j += 1"],
      ["k", "        k += 1"],
      ["rL", "    while i < n1: arr[k] = L[i];  i += 1;  k += 1"],
      ["rR", "    while j < n2: arr[k] = R[j];  j += 1;  k += 1"],
      ["", ""],
      ["sdef", "def mergeSort(arr, l, r):"],
      ["base", "    if l < r:"],
      ["mid", "        m = l+(r-l)//2"],
      ["recL", "        mergeSort(arr, l, m)"],
      ["recR", "        mergeSort(arr, m+1, r)"],
      ["mrg", "        merge(arr, l, m, r)"],
      ["", ""],
      ["arr", "arr = [12, 11, 13, 5, 6, 7]"],
      ["call", "mergeSort(arr, 0, len(arr) - 1)"]
    ]
  };

  const UP = 2.1;
  /* Jalankan merge sort (rekursif, seperti kode slide) dan rekam setiap kejadian sebagai frame. */
  function trace() {
    const order = START.slice(), n = order.length;
    let gaps = [], c = 0, w = 0, phase = "";
    const sortedSeg = [];          // ruas yang sudah digabung, ditandai teal
    const out = [];
    const listStr = (a, b) => "[" + order.slice(a, b + 1).map((id) => VALS[id]).join(", ") + "]";
    const segHl = () => { const o = {}; sortedSeg.forEach(([a, b]) => { for (let x = a; x <= b; x++) o[x] = "teal"; }); return o; };
    const push = (fr) => out.push({ order: order.slice(), vals: VALS, code: "ms", gaps: gaps.slice(), phase, metrics: { c, w, seg: gaps.length + 1 }, ...fr });

    function mergeSort(l, r, depth) {
      if (l < r) {
        const m = l + Math.floor((r - l) / 2);
        gaps.push(m + 1); gaps.sort((a, b) => a - b);
        push({ type: "split", line: "mid", vars: { l, m, r }, hl: segHl(), ptrs: [{ i: l, text: "l" }, { i: m, text: "m" }, { i: r, text: "r" }], note: "Bagi " + listStr(l, r) + " → " + listStr(l, m) + " | " + listStr(m + 1, r), dur: 1400 });
        mergeSort(l, m, depth + 1);
        mergeSort(m + 1, r, depth + 1);
        merge(l, m, r);
      } else {
        sortedSeg.push([l, l]);
        push({ type: "leaf", line: "base", vars: { l, r }, hl: segHl(), ptrs: [{ i: l, text: "l = r" }], note: "Satu elemen (" + VALS[order[l]] + "): sudah urut", tone: "keep", dur: 900 });
      }
    }
    function merge(l, m, r) {
      phase = "m" + l + "-" + r;
      const Lids = order.slice(l, m + 1), Rids = order.slice(m + 1, r + 1);
      let i = 0, j = 0, k = l;
      const merged = [];
      const layout = () => { const rest = Lids.slice(i).concat(Rids.slice(j)); merged.concat(rest).forEach((id, x) => (order[l + x] = id)); };
      const lifts = () => Object.fromEntries(Lids.slice(i).concat(Rids.slice(j)).map((id) => [id, UP]));
      const colors = () => {
        const o = segHl();
        for (let x = l; x <= r; x++) delete o[x];
        Lids.slice(i).forEach((_, x) => (o[l + merged.length + x] = "teal"));
        Rids.slice(j).forEach((_, x) => (o[l + merged.length + (Lids.length - i) + x] = "violet"));
        return o;
      };
      const posL = () => l + merged.length, posR = () => l + merged.length + (Lids.length - i);
      // salin ke L dan R
      gaps = gaps.filter((g) => g !== m + 1);
      push({ type: "copy", line: "cpR", vars: { l, m, r, n1: Lids.length, n2: Rids.length }, lift: lifts(), hl: colors(), gaps: gaps.concat([m + 1]).sort((a, b) => a - b), ptrs: [{ i: l, text: "L" }, { i: m + 1, text: "R" }], note: "Salin ke L = " + listStr(l, m) + " dan R = " + listStr(m + 1, r), tone: "swap", dur: 1500 });
      while (i < Lids.length && j < Rids.length) {
        c++;
        const a = VALS[Lids[i]], b = VALS[Rids[j]];
        push({ type: "cmp", line: "if", vars: { i, j, k }, lift: lifts(), hl: colors(), cmp: [posL(), posR()], ptrs: [{ i: posL(), text: "L[i]" }, { i: posR(), text: "R[j]" }, { i: k, text: "k" }], note: a + " <= " + b + " ?", dur: 850 });
        if (a <= b) { merged.push(Lids[i]); i++; } else { merged.push(Rids[j]); j++; }
        w++; k++;
        layout();
        push({ type: "take", line: a <= b ? "tL" : "tR", result: "move", vars: { i, j, k }, lift: lifts(), hl: colors(), ptrs: [{ i: k - 1, text: "arr[k]" }], note: (a <= b ? "Ya → ambil " + a + " dari L" : "Tidak → ambil " + b + " dari R"), tone: "swap", dur: 900 });
      }
      while (i < Lids.length || j < Rids.length) {
        const fromL = i < Lids.length;
        merged.push(fromL ? Lids[i] : Rids[j]);
        if (fromL) i++; else j++;
        w++; k++;
        layout();
        push({ type: "rest", line: fromL ? "rL" : "rR", result: "move", vars: { i, j, k }, lift: lifts(), hl: colors(), ptrs: [{ i: k - 1, text: "arr[k]" }], note: "Sisa " + (fromL ? "L" : "R") + ": salin " + VALS[merged[merged.length - 1]] + " tanpa membandingkan", tone: "keep", dur: 800 });
      }
      for (let x = sortedSeg.length - 1; x >= 0; x--) if (sortedSeg[x][0] >= l && sortedSeg[x][1] <= r) sortedSeg.splice(x, 1);
      sortedSeg.push([l, r]);
      push({ type: "merged", line: "mrg", vars: { l, m, r }, hl: segHl(), note: "Gabungan urut: " + listStr(l, r), tone: "done", dur: 1300 });
    }
    mergeSort(0, n - 1, 0);
    phase = "done";
    push({ type: "done", line: "call", vars: {}, sortedFrom: 0, note: "Selesai: 5 6 7 11 12 13", tone: "done", dur: 1200 });
    return out;
  }

  const ALL = trace();
  const last = (a) => a[a.length - 1];
  const upto = (pred) => { const k = ALL.findIndex(pred); return k; };
  // potong menurut kejadian penting
  const iMerge01 = upto((f) => f.phase === "m0-1");
  const iMerge02 = upto((f) => f.phase === "m0-1" && f.type === "merged") + 1;
  const iRight = upto((f) => f.type === "split" && f.vars.l === 3);
  const iFinal = upto((f) => f.phase === "m0-5");
  const FIN = last(ALL).metrics;   // c = 9, w = 16
  const initial = { order: START, vals: VALS, code: "ms", line: "arr", vars: {}, note: "Contoh kode slide: 6 nilai", metrics: {} };

  Kelas.registerLesson({
    slug: "merge-sort",
    renderer: "sort",
    title: "Merge Sort",
    subtitle: "Bagi data menjadi dua sampai tinggal satu-satu, lalu gabungkan kembali sambil mengurutkan. Untuk seribu data, perbandingannya turun dari ratusan ribu menjadi sekitar sembilan ribu.",
    minutes: 18,
    level: "Menengah",
    lo: "LO 4",
    learn: [
      { text: "Divide: membagi dua berdasarkan indeks (l, m, r)", at: 1 },
      { text: "Merge: menggabungkan dua bagian urut dengan L dan R", at: 2 },
      { text: "Menyalin sisa L atau R", at: 3 },
      { text: "Rekursi mergeSort memanggil dirinya sendiri", at: 4 },
      { text: "Kenapa O(n log n) jauh lebih cepat dari O(n²)", at: 7 }
    ],
    metrics: [
      { key: "c", label: "Perbandingan", icon: "⇄" },
      { key: "w", label: "Penulisan ke arr", icon: "↓" },
      { key: "seg", label: "Bagian", icon: "▦" }
    ],
    legend: [
      { color: "#14b8a6", label: "Bagian urut / L" },
      { color: "#8b5cf6", label: "R" },
      { color: "#f59e0b", label: "Dibandingkan" }
    ],
    sort: { items: ITEMS, code: CODE, listName: "arr", range: [0, 15], indexLabels: true, maxGaps: 3, top: 6.8 },
    initial,
    steps: [
      {
        kind: "MASALAH", short: "Data besar", title: "Ketika n² terlalu mahal",
        text: [
          "Bubble, selection, dan insertion sort sama-sama butuh sekitar `n(n − 1)/2` perbandingan: **499.500** untuk 1.000 data, dan hampir **50 juta** untuk 10.000 data.",
          "**Merge sort** (algoritma pengurutan lanjutan) memakai strategi *divide and conquer*: bagi data menjadi dua berdasarkan indeks, urutkan masing-masing, lalu **gabungkan** kembali. Contoh dari kode slide: `[12, 11, 13, 5, 6, 7]`."
        ],
        callout: { type: "ANALOGI", text: "Mengurutkan 1.000 lembar ujian sendirian itu lama. Bagi dua ke dua asisten, mereka membagi dua lagi, dan seterusnya. Setiap tumpukan kecil mudah diurutkan, lalu dua tumpukan urut digabung dengan membandingkan lembar teratasnya saja." },
        changed: [["+", "arr = [12, 11, 13, 5, 6, 7]"]],
        frames: [initial]
      },
      {
        kind: "TEKNIK", short: "Bagi", title: "Divide: bagi dua",
        text: [
          "`mergeSort(arr, 0, 5)` menghitung titik tengah `m = l + (r − l)//2 = 2`, lalu memanggil **dirinya sendiri** untuk `[0..2]` dan `[3..5]` (rekursi). Bagian kiri dibagi lagi: `[0..1]` dan `[2..2]`, lalu `[0..0]` dan `[1..1]`.",
          "Pembagian berhenti saat `l < r` bernilai salah, yaitu saat bagian tinggal **satu elemen**. Satu elemen pasti sudah urut."
        ],
        callout: { type: "PERLU DIKETAHUI", text: "`l + (r − l)//2` sama dengan `(l + r)//2`. Komentar di kode slide menyebut bentuk ini menghindari overflow di bahasa lain yang ukuran integernya terbatas; di Python keduanya aman." },
        changed: [["+", "Bagian: 1 → 4 (12 | 11 | 13 | …)"]],
        frames: ALL.slice(0, iMerge01)
      },
      {
        kind: "TEKNIK", short: "Gabung", title: "Merge: dua bagian urut",
        text: [
          "`merge(arr, 0, 0, 1)` menyalin bagian kiri ke list sementara **L = [12]** dan bagian kanan ke **R = [11]**.",
          "Lalu bandingkan **elemen terdepan** L dan R: `12 <= 11`? Tidak, jadi `arr[k] = R[j]`, yaitu 11 masuk duluan. R habis; sisa L (12) disalin. Hasil `[11, 12]`."
        ],
        changed: [["~", "[12 | 11] → [11, 12]"], ["+", "1 perbandingan"]],
        frames: ALL.slice(iMerge01, iMerge02)
      },
      {
        kind: "TEKNIK", short: "Sisa", title: "Menyalin sisa",
        text: [
          "`merge(arr, 0, 1, 2)`: L = [11, 12], R = [13]. 11 <= 13 → ambil 11. 12 <= 13 → ambil 12. L habis.",
          "Perulangan utama berhenti karena `i < n1` salah. Sisa R (13) langsung disalin oleh `while j < n2` **tanpa dibandingkan lagi**, karena sudah pasti lebih besar. Bagian kiri sekarang `[11, 12, 13]`."
        ],
        callout: { type: "IDE KUNCI", text: "Menggabungkan dua list yang sudah urut itu murah: cukup bandingkan dua elemen terdepan, ambil yang lebih kecil, ulangi. Setiap elemen ditulis tepat sekali." },
        changed: [["~", "→ [11, 12, 13]"]],
        frames: ALL.slice(iMerge02, iRight)
      },
      {
        kind: "TEKNIK", short: "Kanan", title: "Rekursi di bagian kanan",
        text: [
          "Bagian kanan `[5, 6, 7]` diproses dengan cara yang sama: dibagi menjadi `[5, 6]` dan `[7]`, lalu `[5]` dan `[6]`, kemudian digabung kembali.",
          "Data kanan kebetulan sudah urut, jadi setiap perbandingan memilih dari L. Prosesnya tetap sama persis: bagi, lalu gabung."
        ],
        changed: [["~", "Bagian kanan → [5, 6, 7]"]],
        frames: ALL.slice(iRight, iFinal)
      },
      {
        kind: "SOLUSI", short: "Gabung akhir", title: "Penggabungan terakhir",
        text: [
          "`merge(arr, 0, 2, 5)`: L = [11, 12, 13], R = [5, 6, 7]. Tiga kali R lebih kecil: 5, 6, 7 masuk. R habis, lalu sisa L (11, 12, 13) disalin.",
          "Hasil `[5, 6, 7, 11, 12, 13]`, sama dengan output slide *Sorted array is 5 6 7 11 12 13*. Totalnya hanya **" + FIN.c + " perbandingan**; bubble sort versi dasar butuh 15 untuk 6 data."
        ],
        changed: [["~", "Hasil: [5, 6, 7, 11, 12, 13]"], ["~", "Perbandingan → " + FIN.c]],
        frames: ALL.slice(iFinal)
      },
      {
        kind: "KASUS", short: "Gambar slide", title: "Kasus: 11 data di gambar slide",
        text: [
          "Gambar slide memakai 11 data `[32, 75, 69, 58, 21, 40, 22, 13, 55, 19, 68]` dan menggabung dari bawah ke atas: pasangan dulu, lalu berempat, lalu berdelapan.",
          "Tahapannya sama dengan gambar: `[32 75 | 58 69 | 21 40 | 13 22 | 19 55 | 68]` → `[32 58 69 75 | 13 21 22 40 | 19 55 68]` → … → urut. Kode slide membagi dari atas (rekursif), sedangkan gambarnya menggabung dari bawah; idenya sama."
        ],
        changed: [["+", "4 tahap penggabungan untuk 11 data"]],
        frames: [{ ...last(ALL), view: "summary", summary: {
          title: "Merge sort pada 11 data gambar slide",
          sub: "Setiap tahap menggabungkan pasangan bagian yang sudah urut.",
          rows: [
            { label: "Awal", value: "32 75 69 58 21 40 22 13 55 19 68" },
            { label: "Tahap 1 (berdua)", value: "32 75 | 58 69 | 21 40 | 13 22 | 19 55 | 68" },
            { label: "Tahap 2 (berempat)", value: "32 58 69 75 | 13 21 22 40 | 19 55 68" },
            { label: "Tahap 3 (berdelapan)", value: "13 21 22 32 40 58 69 75 | 19 55 68" },
            { label: "Tahap 4 (semua)", value: "13 19 21 22 32 40 55 58 68 69 75", hl: true }
          ],
          foot: "11 data cukup **4 tahap** karena 2⁴ = 16 ≥ 11. Jumlah tahap merge sort ≈ log₂ n." }, dur: 1200 }]
      },
      {
        kind: "KASUS", short: "1.000 data", title: "Kasus: seribu data",
        text: [
          "Setiap tahap penggabungan menyentuh semua n data, dan jumlah tahapnya hanya sekitar **log₂ n** (10 tahap untuk 1.000 data). Totalnya sekitar **n log n** langkah.",
          "Diuji pada 1.000 data acak: merge sort hanya **8.702 perbandingan**, insertion sort **257.651**, sedangkan bubble dan selection **499.500**. Harganya, merge sort butuh memori tambahan untuk L dan R."
        ],
        changed: [["+", "O(n log n) vs O(n²)"]],
        frames: [{ ...last(ALL), view: "growth", growth: {
          title: "Perbandingan untuk 1.000 data acak",
          sub: "Lebar batang sebanding dengan jumlah perbandingan.",
          rows: [
            { label: "Bubble / Selection", note: "n(n − 1)/2", value: 499500 },
            { label: "Insertion", note: "data acak", value: 257651 },
            { label: "Merge", note: "≈ n log₂ n", value: 8702 }
          ],
          foot: "Merge sort sekitar **57 kali** lebih sedikit membandingkan daripada bubble sort untuk 1.000 data." }, dur: 1500 }]
      },
      {
        kind: "RANGKUMAN", short: "Rangkuman", title: "Rangkuman",
        text: ["Merge sort membagi data sampai tinggal satu elemen, lalu menggabungkan bagian-bagian urut menjadi satu list urut."],
        bullets: [
          "Divide: m = l + (r − l)//2, rekursi ke [l..m] dan [m+1..r].",
          "Basis rekursi: l < r salah → satu elemen, sudah urut.",
          "Merge: salin ke L dan R, ambil elemen terdepan yang lebih kecil, salin sisa.",
          "Sekitar log₂ n tahap × n langkah = O(n log n).",
          "Butuh memori tambahan untuk L dan R."
        ],
        quiz: [
          { q: "Menggabungkan L = [3, 8] dan R = [5, 9]. Urutan nilai yang ditulis ke arr adalah…", options: ["3, 5, 8, 9", "3, 8, 5, 9", "5, 9, 3, 8", "3, 5, 9, 8"], answer: 0, why: "Bandingkan elemen terdepan: 3 < 5 → 3; 8 > 5 → 5; 8 < 9 → 8; sisa R → 9." },
          { q: "Kapan mergeSort berhenti membagi?", options: ["Saat l < r", "Saat bagian tinggal satu elemen", "Saat data sudah urut", "Setelah n − 1 putaran"], answer: 1, why: "Kondisi if l < r salah ketika l = r, yaitu satu elemen." },
          { q: "Kompleksitas waktu merge sort adalah…", options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"], answer: 1, why: "Sekitar log n tahap, masing-masing menyentuh n data." }
        ],
        changed: [],
        frames: [{ ...last(ALL), note: "5 · 6 · 7 · 11 · 12 · 13", dur: 900 }]
      }
    ],
    next: "Latihan: urutkan nilai UTS kelasmu dengan keempat algoritma, lalu hitung perbandingan masing-masing dengan menambahkan sebuah penghitung di dalam kode."
  });
})();
