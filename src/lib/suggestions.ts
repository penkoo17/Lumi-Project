import type { EducationLevel } from '../types';

export interface WriteSuggestion {
  id: string;
  tag: string;
  title: string;
  prompt: string;
  tone: 'sky' | 'emerald' | 'amber' | 'violet' | 'rose' | 'cyan';
  icon: 'compass' | 'compare' | 'cpu' | 'sparkles' | 'globe' | 'brain';
}

const WRITE_POOL: Record<'kids' | 'teen' | 'general', readonly WriteSuggestion[]> = {
  kids: [
    {
      id: 'k-sky',
      tag: 'Sains seru',
      title: 'Kenapa langit berwarna biru?',
      prompt: 'Kenapa langit warnanya biru pas siang tapi jadi oranye pas sore?',
      tone: 'sky',
      icon: 'globe',
    },
    {
      id: 'k-ocean',
      tag: 'Dunia laut',
      title: 'Rahasia ikan bernapas di air',
      prompt: 'Gimana caranya ikan bisa bernapas di dalam air tanpa tenggelam?',
      tone: 'cyan',
      icon: 'compass',
    },
    {
      id: 'k-rainbow',
      tag: 'Fenomena alam',
      title: 'Dari mana datangnya pelangi?',
      prompt: 'Kenapa pelangi bisa muncul habis hujan dan warnanya ada tujuh?',
      tone: 'amber',
      icon: 'sparkles',
    },
    {
      id: 'k-dino',
      tag: 'Sejarah bumi',
      title: 'Kenapa dinosaurus punah?',
      prompt: 'Ceritain kenapa dinosaurus dulu bisa punah semua dari bumi',
      tone: 'emerald',
      icon: 'globe',
    },
    {
      id: 'k-fraction',
      tag: 'Berhitung asik',
      title: 'Belajar pecahan pakai pizza',
      prompt: 'Ajarin cara menghitung pecahan sederhana pakai contoh potongan pizza',
      tone: 'rose',
      icon: 'sparkles',
    },
    {
      id: 'k-plant',
      tag: 'Tumbuhan',
      title: 'Cara tumbuhan bikin makanan',
      prompt: 'Gimana tumbuhan bisa bikin makanannya sendiri dari sinar matahari?',
      tone: 'emerald',
      icon: 'compass',
    },
    {
      id: 'k-moon',
      tag: 'Luar angkasa',
      title: 'Kenapa bentuk bulan berubah?',
      prompt: 'Kenapa bulan kadang bulat penuh kadang berbentuk sabit?',
      tone: 'violet',
      icon: 'globe',
    },
    {
      id: 'k-magnet',
      tag: 'Eksperimen',
      title: 'Kenapa magnet bisa menempel?',
      prompt: 'Kenapa magnet bisa menarik besi tapi tidak bisa menarik plastik?',
      tone: 'sky',
      icon: 'cpu',
    },
    {
      id: 'k-dream',
      tag: 'Tubuh kita',
      title: 'Kenapa kita bisa bermimpi?',
      prompt: 'Kenapa pas tidur otak kita bisa bikin cerita mimpi?',
      tone: 'violet',
      icon: 'brain',
    },
    {
      id: 'k-volcano',
      tag: 'Bumi kita',
      title: 'Kenapa gunung bisa meletus?',
      prompt: 'Apa yang ada di dalam gunung berapi sampai bisa mengeluarkan lava?',
      tone: 'rose',
      icon: 'compass',
    },
  ],
  teen: [
    {
      id: 't-python',
      tag: 'Mulai dari nol',
      title: 'Dasar Python sampai program mini',
      prompt: 'Ajarin dasar pemrograman Python dari nol sampai bisa bikin program kecil',
      tone: 'sky',
      icon: 'compass',
    },
    {
      id: 't-ram',
      tag: 'Bandingkan',
      title: 'Bedanya RAM, ROM, dan SSD',
      prompt: 'Apa bedanya RAM, ROM, dan SSD beserta contoh penggunaannya sehari-hari?',
      tone: 'violet',
      icon: 'compare',
    },
    {
      id: 't-internet',
      tag: 'Bedah alur',
      title: 'Cara kerja internet saat klik link',
      prompt: 'Gimana cara kerja internet dari klik link sampai halaman website tampil?',
      tone: 'cyan',
      icon: 'cpu',
    },
    {
      id: 't-linear',
      tag: 'Langkah hitung',
      title: 'Persamaan linear satu variabel',
      prompt: 'Jelasin konsep persamaan linear satu variabel dengan contoh langkah demi langkah',
      tone: 'amber',
      icon: 'sparkles',
    },
    {
      id: 't-ai',
      tag: 'Teknologi',
      title: 'Gimana cara AI bisa belajar?',
      prompt: 'Gimana cara kerja Artificial Intelligence dan Machine Learning secara simpel?',
      tone: 'sky',
      icon: 'cpu',
    },
    {
      id: 't-dopamine',
      tag: 'Psikologi',
      title: 'Kenapa scrolling bikin lupa waktu?',
      prompt: 'Jelasin cara kerja dopamin di otak yang bikin orang susah berhenti scrolling HP',
      tone: 'rose',
      icon: 'brain',
    },
    {
      id: 't-blackhole',
      tag: 'Astrofisika',
      title: 'Misteri lubang hitam & waktu',
      prompt: 'Kenapa waktu berjalan lebih lambat di dekat lubang hitam menurut fisika?',
      tone: 'violet',
      icon: 'globe',
    },
    {
      id: 't-encrypt',
      tag: 'Keamanan siber',
      title: 'Cara kerja enkripsi chat WhatsApp',
      prompt: 'Gimana cara kerja end-to-end encryption biar pesan chat nggak bisa diintip?',
      tone: 'emerald',
      icon: 'cpu',
    },
    {
      id: 't-dna',
      tag: 'Biologi',
      title: 'DNA sebagai kode sumber manusia',
      prompt: 'Jelasin cara kerja DNA dan gen dengan analogi bahasa pemrograman',
      tone: 'emerald',
      icon: 'compass',
    },
    {
      id: 't-inflation',
      tag: 'Ekonomi',
      title: 'Kenapa harga barang terus naik?',
      prompt: 'Apa itu inflasi dan kenapa negara nggak boleh cetak uang sebanyak-banyaknya?',
      tone: 'amber',
      icon: 'compare',
    },
    {
      id: 't-git',
      tag: 'Coding',
      title: 'Paham Git & GitHub dalam 5 menit',
      prompt: 'Ajarin konsep commit, branch, dan push di Git pakai analogi yang gampang',
      tone: 'cyan',
      icon: 'compass',
    },
    {
      id: 't-memory',
      tag: 'Cara belajar',
      title: 'Teknik aktif biar materi nempel',
      prompt: 'Apa itu Active Recall dan Spaced Repetition biar belajar cepat paham tanpa SKS?',
      tone: 'rose',
      icon: 'brain',
    },
  ],
  general: [
    {
      id: 'g-llm',
      tag: 'Teknologi',
      title: 'Cara kerja Large Language Model',
      prompt: 'Jelasin secara intuitif gimana LLM seperti Gemini dan GPT memprediksi jawaban',
      tone: 'sky',
      icon: 'cpu',
    },
    {
      id: 'g-compound',
      tag: 'Finansial',
      title: 'Efek bunga majemuk jangka panjang',
      prompt: 'Jelasin konsep compound interest beserta simulasi perhitungan realistisnya',
      tone: 'emerald',
      icon: 'sparkles',
    },
    {
      id: 'g-bias',
      tag: 'Psikologi',
      title: 'Bias kognitif dalam mengambil keputusan',
      prompt: 'Apa saja bias kognitif paling sering bikin salah ambil keputusan dan cara menghindarinya?',
      tone: 'violet',
      icon: 'brain',
    },
    {
      id: 'g-api',
      tag: 'Bedah sistem',
      title: 'Arsitektur REST API vs WebSocket',
      prompt: 'Apa beda REST API dan WebSocket, serta kapan harus memilih masing-masing?',
      tone: 'cyan',
      icon: 'compare',
    },
    {
      id: 'g-stoic',
      tag: 'Filsafat',
      title: 'Inti Stoikisme untuk hidup modern',
      prompt: 'Jelasin prinsip inti filsafat Stoikisme dan cara menerapkannya saat menghadapi stres',
      tone: 'amber',
      icon: 'globe',
    },
    {
      id: 'g-sleep',
      tag: 'Neurosains',
      title: 'Siklus tidur REM dan fokus otak',
      prompt: 'Gimana tahapan siklus tidur REM memengaruhi memori, kreativitas, dan emosi?',
      tone: 'rose',
      icon: 'brain',
    },
    {
      id: 'g-quantum',
      tag: 'Sains modern',
      title: 'Bedanya komputer klasik & kuantum',
      prompt: 'Jelasin perbedaan bit dan qubit di komputer kuantum tanpa rumus rumit',
      tone: 'sky',
      icon: 'compare',
    },
    {
      id: 'g-design',
      tag: 'Desain produk',
      title: 'Prinsip hierarki visual dalam UI',
      prompt: 'Jelasin prinsip hierarki visual, kontras, dan whitespace agar tampilan web terasa rapi',
      tone: 'violet',
      icon: 'compass',
    },
    {
      id: 'g-negotiation',
      tag: 'Komunikasi',
      title: 'Seni negosiasi menang-menang',
      prompt: 'Apa strategi negosiasi efektif ala prinsip BATNA untuk kerja maupun bisnis?',
      tone: 'amber',
      icon: 'sparkles',
    },
    {
      id: 'g-microbiome',
      tag: 'Kesehatan',
      title: 'Hubungan usus dan suasana hati',
      prompt: 'Kenapa mikrobioma usus sering disebut otak kedua manusia?',
      tone: 'emerald',
      icon: 'globe',
    },
  ],
};

const VOICE_STARTER_POOL: Record<'kids' | 'teen' | 'general', readonly string[]> = {
  kids: [
    'Ceritain fakta paling unik tentang hiu dan paus di laut!',
    'Kenapa awan nggak jatuh padahal airnya berat?',
    'Ayo tebak-tebakan seru tentang hewan laut!',
    'Gimana astronot tidur di luar angkasa?',
    'Kenapa kura-kura jalannya pelan banget?',
    'Ceritain dong kenapa gunung berapi bisa keluar api!',
    'Kenapa kucing suka banget ngejar titik lampu?',
    'Ajarin trik hitung perkalian cepat yang gampang diingat!',
  ],
  teen: [
    'Ngobrol santai yuk, kasih aku fakta sains paling mindblowing!',
    'Jelasin cara kerja otak biar gampang fokus pas lagi belajar',
    'Kenapa sih langit malam gelap padahal bintang ada miliaran?',
    'Ceritain kisah penemuan teknologi yang awalnya nggak sengaja!',
    'Gimana cara mulai belajar coding dari nol biar nggak bingung?',
    'Bahas dong paradoks waktu di film sci-fi, mungkin nggak di dunia nyata?',
    'Kasih tips ngatur waktu biar tetap bisa santai tapi tugas kelar',
    'Apa bedanya introvert dan pemalu dari sudut pandang psikologi?',
    'Kenapa lagu tertentu bisa bikin kita langsung nostalgia?',
    'Bahas misteri lautan dalam yang belum banyak orang tahu!',
  ],
  general: [
    'Ngobrol santai dong, bahas fenomena psikologi unik di kehidupan sehari-hari!',
    'Ceritain satu penemuan sejarah yang diam-diam mengubah dunia modern',
    'Gimana cara melatih berpikir jernih saat lagi banyak tekanan?',
    'Bahas topik random paling seru tentang luar angkasa atau lautan dalam',
    'Apa kebiasaan kecil yang dampaknya paling besar untuk produktivitas?',
    'Jelasin paradoks menarik dalam sains atau filsafat yang bikin mikir',
    'Kenapa otak manusia gampang terjebak overthinking dan gimana meredakannya?',
    'Ceritain perkembangan AI terbaru yang paling menarik buat dipantau',
    'Bahas konsep ekonomi sederhana yang berguna buat kehidupan sehari-hari',
  ],
};

const OCEAN_FACTS = [
  'Lebih dari 80% lautan di bumi belum pernah dijelajahi manusia.',
  'Gurita punya tiga jantung, sembilan otak, dan darah berwarna biru.',
  'Paus biru adalah hewan terbesar yang pernah hidup—jantungnya seukuran mobil kecil.',
  'Hiu sudah berenang di lautan sekitar 400 juta tahun lalu, lebih tua dari pohon pertama di bumi.',
  'Penyu laut memakai medan magnet bumi sebagai kompas untuk kembali ke pantai kelahirannya.',
  'Lumba-lumba memiliki siulan unik yang berfungsi layaknya nama panggilan pribadi.',
  'Ubur-ubur Turritopsis dohrnii bisa memutar balik siklus hidupnya menjadi muda lagi.',
  'Suara bergerak sekitar empat kali lebih cepat di dalam air dibanding di udara.',
  'Terumbu karang hanya menutupi kurang dari 1% dasar laut, tapi menjadi rumah bagi 25% biota laut.',
];

function bucketForLevel(level?: EducationLevel): 'kids' | 'teen' | 'general' {
  if (level === 'TK' || level === 'SD') return 'kids';
  if (level === 'SMP' || level === 'SMA / SMK') return 'teen';
  return 'general';
}

function secureRandomFloat(): number {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] / 4294967296;
  }
  return Math.random();
}

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(secureRandomFloat() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandomWriteSuggestions(
  level?: EducationLevel,
  count = 4,
  excludeIds: readonly string[] = [],
): WriteSuggestion[] {
  const primary = WRITE_POOL[bucketForLevel(level)];
  const secondary = bucketForLevel(level) === 'kids' ? WRITE_POOL.teen : WRITE_POOL.general;
  const combined = [...primary, ...secondary.slice(0, 4)];

  const excluded = new Set(excludeIds);
  const fresh = combined.filter((item) => !excluded.has(item.id));
  const pool = fresh.length >= count ? fresh : combined;
  return shuffle(pool).slice(0, count);
}

export function pickRandomVoiceStarters(
  level?: EducationLevel,
  count = 3,
  exclude: readonly string[] = [],
): string[] {
  const primary = VOICE_STARTER_POOL[bucketForLevel(level)];
  const extra = bucketForLevel(level) === 'kids' ? [] : VOICE_STARTER_POOL.teen;
  const unique = Array.from(new Set([...primary, ...extra]));

  const excluded = new Set(exclude);
  const fresh = unique.filter((item) => !excluded.has(item));
  const pool = fresh.length >= count ? fresh : unique;
  return shuffle(pool).slice(0, count);
}

export function pickRandomOceanFact(): string {
  return OCEAN_FACTS[Math.floor(secureRandomFloat() * OCEAN_FACTS.length)];
}
