// Kerangka kursus: ISYS6973064 Algorithm and Programming (BINUS, Sistem Informasi)
// Disusun dari Course Outline revisi 0 (berlaku 1 September 2025); Modul 07 dilengkapi dari slide Session 13 "Object-Oriented Programming".
// Pelajaran dengan `ready: true` sudah tersedia; sisanya tampil sebagai "segera hadir".
window.COURSE = {
  slug: "algoritma-pemrograman",
  code: "ISYS6973064",
  title: "Algorithm and Programming",
  titleId: "Algoritma dan Pemrograman",
  program: "Sistem Informasi · BINUS University",
  description:
    "Dasar-dasar algoritma yang didemonstrasikan dengan Python. Setiap pelajaran adalah diagram hidup yang kamu jalankan langkah demi langkah: lihat apa yang terjadi di dalam program, hitung biayanya, lalu bandingkan pilihan solusi.",
  textbook: "Eric Matthes (2023). Python Crash Course, 3rd Edition. No Starch Press.",
  outcomes: [
    { id: "LO 1", text: "Menjelaskan jenis-jenis algoritma dalam pemecahan masalah" },
    { id: "LO 2", text: "Menjelaskan kegunaan sintaks Python dan OOP" },
    { id: "LO 3", text: "Mendemonstrasikan algoritma menggunakan sintaks Python" },
    { id: "LO 4", text: "Memilih algoritma terbaik dalam pemecahan masalah" }
  ],
  modules: [
    {
      id: "01", title: "Dasar Algoritma", lo: ["LO 1"],
      lessons: [
        { slug: "apa-itu-algoritma", title: "Apa Itu Algoritma", goal: "Dari masalah sehari-hari ke flowchart dan pseudocode.", sessions: "Teori 1" },
        { slug: "program-python-pertama", title: "Program Python Pertama", goal: "Bagaimana Python menjalankan kode baris demi baris: input, proses, output.", sessions: "Teori 1 · Lab 1" },
        { slug: "variabel-tipe-data", title: "Variabel & Tipe Data", goal: "Variabel sebagai nama yang menunjuk nilai: angka, string, boolean.", sessions: "Teori 2 · Lab 1" },
        { slug: "operator-ekspresi", title: "Operator & Ekspresi", goal: "Ikuti urutan evaluasi (precedence) sebuah ekspresi langkah demi langkah.", sessions: "Lab 2" }
      ]
    },
    {
      id: "02", title: "Alur Kendali", lo: ["LO 1", "LO 2"],
      lessons: [
        { slug: "seleksi-if", title: "Seleksi: if, elif, else, match", goal: "Ikuti jalur yang dipilih program untuk setiap nilai input.", sessions: "Teori 5 · Lab 3" },
        { slug: "perulangan-for", title: "Perulangan for", goal: "Satu badan loop, banyak data: lihat variabel berubah tiap iterasi.", sessions: "Teori 4 · Lab 4" },
        { slug: "perulangan-while", title: "Perulangan while, break, continue", goal: "Loop yang berhenti karena kondisi, bukan karena data habis.", sessions: "Teori 7 · Lab 4" }
      ]
    },
    {
      id: "03", title: "Struktur Data", lo: ["LO 2"],
      lessons: [
        { slug: "list-dasar", title: "List: Tambah, Ubah, Hapus", goal: "Apa yang bergeser di dalam list saat append, insert, dan remove.", sessions: "Teori 3 · Lab 5" },
        { slug: "indexing-slicing", title: "Indexing & Slicing", goal: "Indeks positif, negatif, dan potongan list tanpa salah satu.", sessions: "Teori 4 · Lab 5" },
        { slug: "tuple-set", title: "Tuple & Set", goal: "Kapan data tidak boleh berubah, dan kapan tidak boleh kembar.", sessions: "Lab 6" },
        { slug: "dictionary", title: "Dictionary", goal: "Mencari berdasarkan kunci, bukan posisi; dictionary bersarang.", sessions: "Teori 6 · Lab 6" }
      ]
    },
    {
      id: "04", title: "Fungsi", lo: ["LO 3"],
      lessons: [
        { slug: "fungsi-argumen", title: "Fungsi & Argumen", goal: "Mendefinisikan fungsi dan mengoper argumen posisi, kata kunci, dan *args.", sessions: "Teori 8 · Lab 7" },
        { slug: "return-call-stack", title: "Return & Call Stack", goal: "Ke mana program kembali setelah fungsi selesai.", sessions: "Teori 8 · Lab 7" },
        { slug: "modul", title: "Modul: Mengimpor Fungsi & Class", goal: "Memecah program ke beberapa file, lalu mengimpor fungsi dan class (from car import Car).", sessions: "Teori 8–9 · Lab 8" }
      ]
    },
    {
      id: "05", title: "File & Penanganan Error", lo: ["LO 3"],
      lessons: [
        { slug: "baca-tulis-file", title: "Membaca & Menulis File", goal: "Data yang tetap ada setelah program ditutup: read_text, splitlines, write_text.", sessions: "Teori 10 · Lab 8", ready: true },
        { slug: "exception", title: "Exception: try & except", goal: "Program yang tidak berhenti mendadak saat membagi nol atau file tidak ada.", sessions: "Teori 10–11 · Lab 8", ready: true },
        { slug: "menyimpan-data-json", title: "Menyimpan Data dengan JSON", goal: "Program yang mengingat penggunanya: json.dumps, json.loads, dan refactoring.", sessions: "Teori 10 · Lab 8", ready: true },
        { slug: "debugging", title: "Error Handling & Jenis-Jenis Error", goal: "Membaca traceback dan mengenali ValueError, ImportError, OSError, TypeError, NameError, IndexError.", sessions: "Teori 11", ready: true }
      ]
    },
    {
      id: "06", title: "Searching & Sorting", lo: ["LO 4"],
      lessons: [
        { slug: "linear-binary-search", title: "Linear vs Binary Search", goal: "Mencari satu nama di antara seribu: 1.000 langkah atau 10?", sessions: "Lab 10" },
        { slug: "bubble-sort", title: "Bubble Sort", goal: "Mengurutkan dengan menukar tetangga, dan menghitung biayanya.", sessions: "Teori 12", ready: true },
        { slug: "selection-sort", title: "Selection Sort", goal: "Pilih yang terkecil, tukar sekali ke depan: paling banyak n − 1 pertukaran.", sessions: "Teori 12", ready: true },
        { slug: "insertion-sort", title: "Insertion Sort", goal: "Sisipkan seperti kartu: geser yang lebih besar, sangat cepat untuk data hampir urut.", sessions: "Teori 12", ready: true },
        { slug: "merge-sort", title: "Merge Sort", goal: "Bagi dua, urutkan, gabungkan: 8.702 perbandingan, bukan 499.500, untuk seribu data.", sessions: "Teori 12 · Lab 10", ready: true }
      ]
    },
    {
      id: "07", title: "Pemrograman Berorientasi Objek", lo: ["LO 2", "LO 3"],
      lessons: [
        { slug: "class-objek", title: "Class & Objek", goal: "Satu cetakan, banyak objek: __init__, self, atribut, dan method.", sessions: "Teori 9 · Lab 9", ready: true },
        { slug: "atribut-objek", title: "Mengubah Atribut Objek", goal: "Nilai default, mengubah langsung vs lewat method, dan menaikkan nilai.", sessions: "Teori 9 · Lab 9", ready: true },
        { slug: "konstruktor-destruktor", title: "Objek, Konstruktor & Destruktor", goal: "Objek Bernard dari slide: dibuat __new__, diisi __init__, dihapus __del__.", sessions: "Teori 13", ready: true },
        { slug: "enkapsulasi", title: "Enkapsulasi", goal: "Berat Bernard tidak boleh -70: private variable, method sebagai black box, dan modifier.", sessions: "Teori 13", ready: true },
        { slug: "inheritance", title: "Inheritance", goal: "Class anak mewarisi class induk: super(), override, dan objek sebagai atribut.", sessions: "Teori 9 · Lab 9", ready: true },
        { slug: "jenis-inheritance", title: "Jenis-Jenis Inheritance", goal: "GeometricObject, Circle, Rectangle: single, hierarchical, multilevel, multiple.", sessions: "Teori 13", ready: true },
        { slug: "polymorphism", title: "Polymorphism", goal: "Satu shape.get_area(), banyak rumus: loop tanpa if per jenis bangun.", sessions: "Teori 13", ready: true },
        { slug: "etika-perangkat-lunak", title: "Etika Pengembangan Perangkat Lunak", goal: "Delapan area: privasi, aksesibilitas, desain adiktif, bias, keamanan, lingkungan, transparansi, interoperabilitas.", sessions: "Teori 13", ready: true }
      ]
    },
    {
      id: "08", title: "Studi Kasus", lo: ["LO 1", "LO 2", "LO 3", "LO 4"],
      lessons: [
        { slug: "aplikasi-nilai", title: "Aplikasi Nilai Mahasiswa", goal: "Gabungkan list, dictionary, fungsi, file, sorting, dan class dalam satu program.", sessions: "Review · Lab 11" }
      ]
    }
  ]
};
