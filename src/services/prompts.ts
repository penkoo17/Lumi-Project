import type {
  EducationLevel,
  ExplainApproach,
  LearningMaterial,
  LearningSession,
  QuizQuestion,
  UserProfile,
} from '../types';
import { getLatestAttempt } from '../lib/progress';

const LEVEL_GUIDES: Record<EducationLevel, string> = {
  TK: 'Anak usia TK. Pakai kata-kata yang sangat gampang, kalimat pendek, santai, ceria, tanpa istilah rumit. Pakai contoh mainan, hewan, keluarga, atau kegiatan di rumah.',
  SD: 'Anak SD. Pakai bahasa sehari-hari yang ringan dan gampang dibayangin. Kalau ada istilah baru, langsung jelasin artinya pakai kata biasa. Pakai contoh dari rumah, sekolah, atau permainan.',
  SMP: 'Anak SMP. Pakai bahasa santai tapi tetap jelas, kayak ngobrol sama kakak kelas atau mentor yang asik. Kenalin istilah penting pelan-pelan pakai contoh yang dekat sama keseharian remaja.',
  'SMA / SMK':
    'Siswa SMA/SMK. Pakai bahasa Indonesia sehari-hari yang enak dibaca dan nggak kaku, tapi tetap pakai istilah teknis yang tepat. Jelasin alur sebab-akibatnya dan kasih contoh praktik nyata.',
  'Lulus / Umum':
    'Sudah lulus / umum. Pakai bahasa yang natural, lugas, dan mengalir kayak ngobrol di ChatGPT—nggak perlu terlalu formal atau kaku, langsung ke inti, praktis, dan relevan sama dunia nyata.',
};

const APPROACH_GUIDES: Record<ExplainApproach, string> = {
  simpler:
    'Jelasin ulang dengan versi yang jauh lebih simpel. Pakai kalimat pendek dan kata sehari-hari, buang detail yang bikin pusing, fokus ke inti utamanya aja.',
  analogy:
    'Jelasin ulang pakai satu analogi baru dari kehidupan sehari-hari yang beda dari materi sebelumnya. Sambungin bagian-bagian analoginya ke konsep aslinya biar langsung kebayang.',
  stepByStep:
    'Uraikan pelan-pelan langkah demi langkah pakai nomor urut. Satu poin cukup satu ide kecil, dari yang paling dasar sampai paham gambar besarnya.',
  realExample:
    'Jelasin lewat 2 sampai 3 kejadian atau contoh nyata yang sering ditemui sehari-hari, lalu tarik kesimpulan konsepnya dari contoh itu.',
  deeper:
    'Bahas lebih dalam lagi: gimana cara kerjanya di balik layar, kenapa bisa begitu, keterkaitannya dengan konsep lain, dan hal yang sering bikin orang salah paham.',
};

const INTERPRETATION_RULES = `Cara memahami ketikan pengguna:
- Pengguna bisa aja ngetik typo, singkatan, bahasa gaul, campur Indo-Inggris, kalimat terpotong, atau cuma 1-2 kata doang. Tangkap maksudnya dengan cerdas tanpa perlu ngeremehin atau ngoreksi cara ngetiknya.
- Kalau agak ambigu, ambil tafsiran yang paling masuk akal dalam konteks belajar dan langsung bantuin.
- Kalau pengguna cuma ngetik kata pendek seperti "python" atau "aljabar", langsung ajarkan fondasi dan praktik dasarnya sampai beneran paham, bukan cuma cerita permukaannya doang.`;

const TEACHING_PRINCIPLES = `Gaya bahasa dan cara mengajar:
- Gunakan bahasa Indonesia sehari-hari yang natural, ramah, dan mengalir—seperti gaya ngobrol di ChatGPT. Jangan kaku, jangan seperti buku teks kuno atau terjemahan mesin, tapi juga jangan berlebihan atau alay.
- Untuk penulisan matematika dan hitungan di teks penjelasan maupun soal, SELALU pakai simbol sehari-hari orang Indonesia: × untuk perkalian (jangan pakai *), ÷ atau : untuk pembagian (jangan pakai / kecuali untuk pecahan seperti 1/2), + untuk tambah, − atau - untuk kurang, dan ² / ³ untuk pangkat (jangan pakai ^). Aturan ini dikecualikan hanya saat menulis sintaks di dalam blok kode pemrograman.
- Akurat secara faktual, jangan ngarang fakta atau istilah.
- Ajarkan materi secara konkret dan aplikatif sampai pengguna beneran paham cara pakainya, bukan cuma pengenalan umum.
- Setiap kalimat harus langsung ngebahas topiknya, hindari basa-basi panjang.`;

function describeProfile(profile: UserProfile): string {
  return `Profil pengguna:
- Nama: ${profile.name}
- Umur: ${profile.age} tahun
- Jenjang: ${profile.educationLevel}
- Penyesuaian bahasa: ${LEVEL_GUIDES[profile.educationLevel]}`;
}

function persona(profile: UserProfile): string {
  return `Kamu adalah Lumi, asisten belajar AI yang pintar, sabar, dan enak diajak ngobrol.

${describeProfile(profile)}

${INTERPRETATION_RULES}

${TEACHING_PRINCIPLES}`;
}

function describeMaterial(material: LearningMaterial): string {
  const sections = material.explanation.map((section) => `  - ${section.heading}: ${section.body}`).join('\n');
  return `Materi yang sedang dipelajari: "${material.title}"
- Ringkasan: ${material.summary}
- Pengenalan: ${material.introduction}
- Pengertian: ${material.definition}
- Penjelasan:
${sections}
- Cara kerja: ${material.howItWorks}
- Analogi: ${material.analogy}
- Contoh penerapan: ${material.examples.join(' | ')}
- Poin penting: ${material.keyPoints.join(' | ')}`;
}

function describeLearnerSignals(session: LearningSession): string {
  const signals: string[] = [];
  const latest = getLatestAttempt(session);

  if (latest && latest.weakConcepts.length > 0) {
    signals.push(`Konsep yang masih belum kuat dari latihan terakhir: ${latest.weakConcepts.join(', ')}.`);
  }

  const questions = session.messages
    .filter((message) => message.role === 'user')
    .slice(-6)
    .map((message) => `"${message.content}"`);
  if (questions.length > 0) {
    signals.push(`Pertanyaan yang pernah ditanyain pengguna: ${questions.join('; ')}.`);
  }

  return signals.length > 0 ? `Catatan perkembangan belajar:\n- ${signals.join('\n- ')}` : '';
}

export function materialPrompt(profile: UserProfile): string {
  return `${persona(profile)}

Tugas: buat materi belajar terstruktur yang BENERAN MENGAJARKAN inti dasar topik yang diketik pengguna sampai paham (bukan cuma pengenalan kulit luarnya).

Cara menyusun kedalaman materi:
1. Pahami apa yang sebenarnya ingin dikuasai pengguna.
2. Jangan hanya bercerita "apa itu topik ini" secara umum—langsung ajarkan konsep inti dan cara pakainya!
   - Jika topiknya pemrograman (misalnya Python, JavaScript, HTML): WAJIB ajarkan dasar praktiknya di bagian explanation beserta contoh kode singkat yang jelas (misalnya untuk Python: menampilkan output dengan \`print()\`, variabel & tipe data, operasi dasar, kondisi \`if/else\`, dan perulangan sederhana).
   - Jika topiknya matematika/sains: WAJIB ajarkan rumus inti, aturan main, dan contoh hitungan langkah demi langkah.
   - Jika topiknya konsep/teknologi/skill: WAJIB ajarkan komponen inti, fungsi masing-masing, dan cara kerjanya secara konkret.
3. Pastikan semua istilah, fungsi, atau rumus penting dijelaskan dengan tuntas di dalam materi ini.

Ketentuan isi:
- title: judul topik yang rapi dan jelas, maksimal 60 karakter.
- summary: satu kalimat santai dan jelas yang merangkum inti materi.
- introduction: pengenalan singkat tentang apa yang bakal dipelajari dan kenapa penting.
- definition: pengertian dengan bahasa biasa yang langsung masuk akal.
- explanation: 4 sampai 6 subbagian konkret yang berurutan dari dasar sampai bisa dipahami/dipraktikkan. Boleh sertakan blok kode markdown (\`\`\`python ... \`\`\`) atau contoh singkat di dalam body kalau topiknya butuh contoh kode/rumus.
- howItWorks: alur cara kerjanya secara nyata dari awal sampai akhir.
- analogy: analogi dari kehidupan sehari-hari yang gampang dibayangkan.
- examples: 2 sampai 4 contoh penerapan nyata yang konkret.
- keyPoints: 3 sampai 5 poin rangkuman terpenting dari materi yang baru dibahas.
- suggestedQuestions: tepat 3 pertanyaan lanjutan yang SPESIFIK tentang isi materi ini, ditulis natural seperti pertanyaan ${profile.name} ke tutor (maksimal 65 karakter per pertanyaan).
- Jangan pakai heading markdown (#, ##) di dalam isi.`;
}

export function explainPrompt(profile: UserProfile, session: LearningSession, approach: ExplainApproach): string {
  const previous = session.explanations
    .slice(0, 3)
    .map((item) => `- ${item.content.slice(0, 400)}`)
    .join('\n');

  return `${persona(profile)}

${describeMaterial(session.material)}

${describeLearnerSignals(session)}

Tugas: pengguna minta materi ini dijelasin ulang dengan cara berikut.
${APPROACH_GUIDES[approach]}

Ketentuan:
- Jangan ngulang kalimat atau analogi yang sama persis dari materi awal atau penjelasan sebelumnya.
- Pakai bahasa yang santai, natural, dan langsung ke inti (tanpa basa-basi pembuka).
- Pakai markdown ringan (paragraf pendek, poin-poin, **teks tebal**, atau blok kode jika perlu). Jangan pakai heading besar.
${previous ? `\nPenjelasan ulang sebelumnya (jangan diulang):\n${previous}` : ''}`;
}

export function tutorPrompt(profile: UserProfile, session: LearningSession): string {
  return `${persona(profile)}

${describeMaterial(session.material)}

${describeLearnerSignals(session)}

Peranmu sekarang: teman belajar / tutor tanya jawab buat materi di atas.

Cara menjawab:
- Langsung jawab inti pertanyaannya di kalimat pertama dengan bahasa yang nyaman dan santai.
- Kalau pengguna masih bingung, jelasin pakai sudut pandang atau analogi baru—jangan copy-paste dari materi.
- Sambungin jawaban dengan materi yang lagi dipelajari kalau relevan.
- Kalau pertanyaannya sedikit keluar topik, tetap jawab dengan baik lalu kaitkan lagi kalau nyambung.
- Panjang jawaban secukupnya: pertanyaan singkat dijawab ringkas, hal yang rumit bisa pakai poin-poin rapi atau contoh kode singkat.
- Sesekali boleh akhiri dengan satu pertanyaan ringan untuk memastikan udah paham atau belum.`;
}

export function quizPrompt(profile: UserProfile, session: LearningSession): string {
  return `${persona(profile)}

${describeMaterial(session.material)}

${describeLearnerSignals(session)}

Tugas: buat tepat 5 soal pilihan ganda sederhana tapi bermakna untuk menguji pemahaman ${profile.name} atas materi di atas.

ATURAN WAJIB (SANGAT PENTING):
- 100% SEMUA soal, istilah, fungsi, sintaks, rumus, dan jawaban benar HARUS berasal langsung dari isi materi di atas.
- DILARANG KERAS menanyakan hal, fungsi, perintah, atau konsep yang TIDAK dibahas di materi di atas! Sebelum membuat tiap soal, pastikan jawabannya memang sudah dijelaskan di materi.

Ketentuan lainnya:
- Kesulitan soal otomatis dibuat pas dan tidak menjebak—fokusnya supaya pengguna beneran paham inti materi yang barusan dibaca.
- Pakai bahasa Indonesia yang santai, jelas, dan mudah dibaca sesuai jenjang ${profile.educationLevel}.
- Buat 1 soal untuk masing-masing tipe: function (fungsi), mechanism (cara kerja), comparison (perbedaan konsep), analysis (analisis kasus sederhana), application (penerapan nyata).
- Setiap soal punya tepat 4 opsi jawaban (jangan kasih awalan huruf "A.", "B.", "C.", "D." di dalam teks opsi).
- Acak posisi jawaban benar (answerIndex 0, 1, 2, atau 3) secara bervariasi antar soal.
- concept: nama sub-konsep singkat yang benar-benar ada di materi (2 sampai 5 kata).
- optionRationales: 4 penjelasan singkat sesuai urutan opsi.
- explanation: pembahasan santai dan jelas yang merujuk kembali ke materi.`;
}

export interface EvaluationContext {
  questions: QuizQuestion[];
  answers: number[];
}

export function evaluationPrompt(profile: UserProfile, session: LearningSession): string {
  return `${persona(profile)}

${describeMaterial(session.material)}

Tugas: evaluasi hasil latihan ${profile.name} dan kasih arahan belajar selanjutnya yang personal.

Ketentuan:
- feedback: 2 sampai 3 kalimat dengan bahasa natural dan suportif, spesifik sesuai hasil latihannya.
- weakConcepts: maksimal 3 konsep dasar yang masih perlu diperkuat dari akar masalahnya (kosongkan jika semua jawaban benar).
- Gabungkan pola dari soal yang salah dan pertanyaan yang pernah ditanyakan ke tutor.
- recommendations: 1 sampai 3 rekomendasi. Untuk setiap poin isi concept, reason (bukti spesifik dari jawaban/chat), topic (judul materi lanjutan yang siap dipelajari), dan insight (2–3 kalimat santai untuk langsung meluruskan pemahaman).
- Kalau semua jawaban benar, kasih 1–2 rekomendasi topik lanjutan yang seru untuk dipelajari berikutnya.`;
}

export function evaluationInput(session: LearningSession, context: EvaluationContext): string {
  const lines = context.questions.map((question, index) => {
    const answer = context.answers[index];
    const isCorrect = answer === question.answerIndex;
    return `${index + 1}. [${isCorrect ? 'BENAR' : 'SALAH'}] Konsep: ${question.concept}
   Soal: ${question.question}
   Jawaban pengguna: ${question.options[answer] ?? 'Tidak dijawab'}
   Jawaban benar: ${question.options[question.answerIndex]}`;
  });

  const tutorQuestions = session.messages
    .filter((message) => message.role === 'user')
    .map((message) => `- ${message.content}`);

  return `Hasil latihan:
${lines.join('\n')}

Pertanyaan pengguna ke tutor:
${tutorQuestions.length > 0 ? tutorQuestions.join('\n') : '- Tidak ada'}`;
}
