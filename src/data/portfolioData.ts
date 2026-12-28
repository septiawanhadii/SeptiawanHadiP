export type Lang = 'id' | 'en';

export interface LocalizedText {
  id: string;
  en: string;
}

export interface SkillGroup {
  title: LocalizedText;
  items: { id: string; en: string }[];
}

export interface WorkExperience {
  company: string;
  role: LocalizedText;
  badge: string;
  period: LocalizedText;
  trackLabel: LocalizedText;
  highlights: { title?: LocalizedText; detail: LocalizedText }[];
}

export interface EducationItem {
  institution: string;
  degree: LocalizedText;
  badge: LocalizedText;
  description: LocalizedText;
}

export interface ProjectLink {
  label: LocalizedText;
  href: string;
  kind: 'figma' | 'drive' | 'doc' | 'web' | 'github' | 'expo' | 'dataset' | 'model';
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: 'web' | 'mobile' | 'desktop' | 'dataset' | 'ai';
  typeLabel: string;
  description: LocalizedText;
  links: ProjectLink[];
}

export interface UiUxItem {
  title: string;
  description: LocalizedText;
  href: string;
}

export interface PublicationItem {
  title: LocalizedText;
  linkLabel: LocalizedText;
  href: string;
  venue: string;
}

export interface CertificateItem {
  name: string;
  issuer: string;
  url: string;
  isLocalPdf?: boolean;
  externalOnly?: boolean;
}

export interface ContactChannel {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

export const PROFILE_DATA = {
  name: 'Septiawan Hadi Prasetyo',
  role: {
    id: 'Junior Development and Research',
    en: 'Junior Development and Research',
  },
  tagline: {
    id: 'Portofolio · UI/UX · Web · Riset & AI',
    en: 'Portfolio · UI/UX · Web · Research & AI',
  },
  quote: {
    lines: [
      { text: 'Kuurai satu-satu,', accent: true },
      { text: 'Semua takut dan cemasku,', accent: false },
      { text: 'Menjadi pemilik tubuhku,', accent: true },
      { text: 'Ia kan takluk dan berikan jalan', accent: false },
    ],
    source: 'Nafas — Dipha Barus, Hindia',
  },
  intro: {
    id: 'Saya mahasiswa aktif Universitas Pendidikan Indonesia (UPI) semester 7, saat ini sedang menempuh program magang — memiliki pengalaman magang sebagai Software Engineer di Nix Offset serta Fullstack Developer di Dinas Komunikasi dan Informatika Kabupaten Bandung. Saya senang membangun aplikasi secara menyeluruh, mulai dari antarmuka pengguna (frontend) hingga logika server (backend), termasuk integrasi sistem pihak ketiga — terutama yang berkaitan dengan kecerdasan buatan (AI).',
    en: 'I am an active 7th-semester student at Universitas Pendidikan Indonesia (UPI), with internship experience as a Software Engineer at Nix Offset and Fullstack Developer at Diskominfo Bandung Regency. I enjoy building applications end-to-end, from user interfaces (frontend) to server-side logic (backend), including third-party system integrations — especially those related to Artificial Intelligence (AI).',
  },
  biodata: [
    {
      label: { id: 'Nama Lengkap', en: 'Full Name' },
      value: { id: 'Septiawan Hadi Prasetyo', en: 'Septiawan Hadi Prasetyo' },
    },
    {
      label: { id: 'Email', en: 'Email' },
      value: { id: 'septiawanhadi38@gmail.com', en: 'septiawanhadi38@gmail.com' },
      href: 'mailto:septiawanhadi38@gmail.com?subject=Kontak%20dari%20Portofolio',
    },
    {
      label: { id: 'Domisili', en: 'Domicile' },
      value: {
        id: 'Ciwidey, Kabupaten Bandung, Jawa Barat, Indonesia',
        en: 'Ciwidey, Bandung Regency, West Java, Indonesia',
      },
    },
    {
      label: { id: 'Fokus Keahlian', en: 'Core Focus' },
      value: {
        id: 'UI/UX Design, Web, Mobile & AI Development, Penulisan Ilmiah',
        en: 'UI/UX Design, Web, Mobile & AI Development, Scientific Writing',
      },
    },
  ],
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: { id: 'Desain & Frontend', en: 'Design & Frontend' },
    items: [
      { id: 'UI/UX Design', en: 'UI/UX Design' },
      { id: 'Figma', en: 'Figma' },
      { id: 'Prototyping', en: 'Prototyping' },
      { id: 'Human-Centered Design', en: 'Human-Centered Design' },
      { id: 'React Native', en: 'React Native' },
      { id: 'Expo', en: 'Expo' },
      { id: 'HTML / CSS / JS', en: 'HTML / CSS / JS' },
    ],
  },
  {
    title: { id: 'Backend & Fullstack', en: 'Backend & Fullstack' },
    items: [
      { id: 'Fullstack Development', en: 'Fullstack Development' },
      { id: 'REST API', en: 'REST API' },
      { id: 'SQL / Database', en: 'SQL / Database' },
      { id: 'Python', en: 'Python' },
      { id: 'IT Infrastructure', en: 'IT Infrastructure' },
      { id: 'System Integration', en: 'System Integration' },
    ],
  },
  {
    title: { id: 'AI, Data & Cloud', en: 'AI, Data & Cloud' },
    items: [
      { id: 'AI Integration', en: 'AI Integration' },
      { id: 'Machine Learning', en: 'Machine Learning' },
      { id: 'Data Science', en: 'Data Science' },
      { id: 'Prompt Engineering', en: 'Prompt Engineering' },
      { id: 'Gen AI (Azure)', en: 'Gen AI (Azure)' },
      { id: 'Google Cloud', en: 'Google Cloud' },
      { id: 'Microsoft Fabric', en: 'Microsoft Fabric' },
    ],
  },
  {
    title: { id: 'Riset & Penulisan', en: 'Research & Writing' },
    items: [
      { id: 'Riset', en: 'Research' },
      { id: 'Penulisan Ilmiah', en: 'Scientific Writing' },
      { id: 'Financial Literacy', en: 'Financial Literacy' },
    ],
  },
];

export const WORK_EXPERIENCES: WorkExperience[] = [
  {
    company: 'Nix Offset',
    role: {
      id: 'Software Engineer — Magang Industri',
      en: 'Software Engineer — Industry Internship',
    },
    badge: 'Software Engineer',
    period: {
      id: 'Juni 2026 – Agustus 2026',
      en: 'June 2026 – August 2026',
    },
    trackLabel: {
      id: 'Magang Industri · Software Engineer',
      en: 'Industry Internship · Software Engineer',
    },
    highlights: [
      {
        title: {
          id: 'Aplikasi Estimasi Potongan Bahan (Plano)',
          en: 'Material Cutting Estimation App (Plano)',
        },
        detail: {
          id: 'Membangun perangkat lunak kalkulasi dan optimasi pemotongan lembaran bahan kemasan produk (plano) untuk meminimalkan sisa bahan baku dan meningkatkan akurasi biaya produksi.',
          en: 'Built calculation and optimization software for packaging plano sheet cutting to minimize material waste and ensure accurate production cost estimation.',
        },
      },
      {
        title: {
          id: 'Aplikasi Manajemen Office',
          en: 'Office Management Application',
        },
        detail: {
          id: 'Mengembangkan aplikasi pengelolaan sistem internal kantor untuk menyederhanakan alur kerja operasional dan administrasi internal perusahaan.',
          en: 'Developed an internal office management application to streamline operational workflows and internal administration.',
        },
      },
      {
        title: {
          id: 'Company Profile Website',
          en: 'Company Profile Website',
        },
        detail: {
          id: 'Merancang dan membangun situs web profil resmi perusahaan yang responsif untuk memperkuat citra digital dan jangkauan klien.',
          en: 'Designed and built a responsive official company profile website to strengthen digital branding and client outreach.',
        },
      },
    ],
  },
  {
    company: 'Dinas Komunikasi dan Informatika (Diskominfo) Kab. Bandung',
    role: {
      id: 'Fullstack Developer — Magang Pemerintahan',
      en: 'Fullstack Developer — Government Internship',
    },
    badge: 'Fullstack Dev',
    period: {
      id: 'Februari 2026 – Juni 2026',
      en: 'February 2026 – June 2026',
    },
    trackLabel: {
      id: 'Magang Pemerintahan · Fullstack Developer',
      en: 'Government Internship · Fullstack Developer',
    },
    highlights: [
      {
        title: { id: 'Pengembangan End-to-End', en: 'End-to-End Development' },
        detail: {
          id: 'Merancang serta mengimplementasikan fitur-fitur aplikasi web dan mobile layanan publik pemerintah daerah secara menyeluruh (Frontend & Backend).',
          en: 'Designed and implemented regional public service web and mobile application features end-to-end (Frontend & Backend).',
        },
      },
      {
        title: {
          id: 'Integrasi API & Database',
          en: 'API & Database Integration',
        },
        detail: {
          id: 'Melakukan integrasi API pihak ketiga dan standarisasi arsitektur database relasional untuk meningkatkan kecepatan pertukaran data.',
          en: 'Integrated third-party APIs and standardized relational database structures to improve data exchange speed.',
        },
      },
      {
        title: { id: 'Validasi & Deployment', en: 'Validation & Deployment' },
        detail: {
          id: 'Berkolaborasi dengan tim infrastruktur IT untuk validasi kebutuhan teknis pengadaan sistem dan kesiapan deployment produk.',
          en: 'Collaborated with the IT infrastructure team for technical system procurement validation and deployment readiness.',
        },
      },
    ],
  },
];

export const EDUCATION_HISTORY: EducationItem[] = [
  {
    institution: 'Universitas Pendidikan Indonesia (UPI)',
    degree: {
      id: 'S1 Rekayasa Perangkat Lunak (2023 – Sekarang)',
      en: 'B.S. Software Engineering (2023 – Present)',
    },
    badge: { id: 'Kuliah · Aktif', en: 'University · Active' },
    description: {
      id: 'Menempuh studi aktif semester 7 dengan fokus pada rekayasa perangkat lunak, pengembangan sistem pintar, riset teknologi human-centered, dan metode penulisan ilmiah. Target kelulusan: Insha Allah tahun 2027.',
      en: 'Currently in the 7th semester focusing on software engineering, smart systems development, human-centered technology research, and scientific writing. Target graduation: Insha Allah 2027.',
    },
  },
  {
    institution: 'SMK Telekomunikasi Telesandi Bekasi',
    degree: {
      id: 'Rekayasa Perangkat Lunak (2021 – 2023)',
      en: 'Software Engineering (2021 – 2023)',
    },
    badge: { id: 'Sekolah Menengah Kejuruan', en: 'Vocational High School' },
    description: {
      id: 'Mempelajari dasar pemrograman (OOP), dasar pengembangan web, perancangan database relasional, logika algoritma, serta dasar-dasar jaringan komputer.',
      en: 'Studied programming fundamentals (OOP), web development basics, relational database design, algorithm logic, and computer network fundamentals.',
    },
  },
];

export const CONTACT_CHANNELS: ContactChannel[] = [
  {
    label: 'Email',
    value: 'septiawanhadi38@gmail.com',
    href: 'mailto:septiawanhadi38@gmail.com',
  },
  {
    label: 'WhatsApp',
    value: '082112521412',
    href: 'https://wa.me/6282112521412?text=Halo%20septi%20saya%20melihat%20anda%20dari%20portofolio%20anda%2C%20saya%20ingin%20mengajak%20berbicara%20serta%20berdiskusi%20sebentar%20apakah%20berkenan%3F',
    external: true,
  },
  {
    label: 'Instagram',
    value: '@sptwnhdprsty_',
    href: 'https://www.instagram.com/sptwnhdprsty_',
    external: true,
  },
  {
    label: 'Google Skills',
    value: 'Silver League · 915 pts',
    href: 'https://www.skills.google/public_profiles/9a2937ac-b60e-4a01-af73-ff809612bbeb',
    external: true,
  },
  {
    label: 'LinkedIn',
    value: 'septiawanhadip26',
    href: 'https://www.linkedin.com/in/septiawanhadip26/',
    external: true,
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'sagahealth',
    index: '01',
    title: 'SagaHealth',
    category: 'web',
    typeLabel: 'Website App',
    description: {
      id: 'Proyek aplikasi kesehatan berbasis web berisi desain UI/UX, repository pengembangan aplikasi, dan penulisan ilmiah pendukung.',
      en: 'Web-based health application featuring UI/UX design, application repository, and supporting academic documentation.',
    },
    links: [
      {
        label: { id: 'UI/UX (Figma)', en: 'UI/UX (Figma)' },
        href: 'https://www.figma.com/proto/uBN4ZNniZwLnaX6oNHdmtl/SAGAHEALTH?node-id=92-93&starting-point-node-id=122%3A8&t=Jkmv4hxAp6mAhRpS-1',
        kind: 'figma',
      },
      {
        label: { id: 'Repository (Drive)', en: 'Repository (Drive)' },
        href: 'https://drive.google.com/file/d/1S0AQlm2cxpxY5-FkRuZG34DgcVfOk1f3/view?usp=drive_link',
        kind: 'drive',
      },
      {
        label: { id: 'Penulisan Pendukung', en: 'Supporting Docs' },
        href: 'https://drive.google.com/drive/folders/1qWlWOjfoRrfwGj52oq9Biy8J09JXzy8D?usp=drive_link',
        kind: 'doc',
      },
    ],
  },
  {
    id: 'slb-raudhatul-zannah',
    index: '02',
    title: 'Website Profile Sekolah SLB Raudhatul Zannah',
    category: 'web',
    typeLabel: 'Website App',
    description: {
      id: 'Website profil sekolah untuk menampilkan informasi, program pendidikan, dan galeri kegiatan dengan tampilan ramah pengguna.',
      en: 'School profile website presenting school information, educational programs, and activity galleries with an accessible layout.',
    },
    links: [
      {
        label: { id: 'Buka Website', en: 'Open Website' },
        href: 'https://slbraudhatulzannah.biz.id',
        kind: 'web',
      },
    ],
  },
  {
    id: 'event-to',
    index: '03',
    title: 'Project Event To',
    category: 'web',
    typeLabel: 'Website App',
    description: {
      id: 'Repository pengembangan aplikasi dan situs web manajemen serta penyelenggaraan event.',
      en: 'Event management web application development repository.',
    },
    links: [
      {
        label: { id: 'Repository (GitHub)', en: 'Repository (GitHub)' },
        href: 'https://github.com/nabilaaabill/evenTO.git',
        kind: 'github',
      },
    ],
  },
  {
    id: 'noto',
    index: '04',
    title: 'Project Noto',
    category: 'desktop',
    typeLabel: 'Desktop App',
    description: {
      id: 'Repository pengembangan aplikasi pencatatan (notes) produktivitas lintas kebutuhan.',
      en: 'Note-taking productivity desktop application development repository.',
    },
    links: [
      {
        label: { id: 'Repository (GitHub)', en: 'Repository (GitHub)' },
        href: 'https://github.com/gilangrp/noto.git',
        kind: 'github',
      },
    ],
  },
  {
    id: 'safetana-ai',
    index: '05',
    title: 'Project SafeTana AI',
    category: 'web',
    typeLabel: 'Website App · AI',
    description: {
      id: 'Aplikasi tanggap bencana dan pemeriksaan kesehatan digital berbasis AI dengan integrasi data hazard real-time.',
      en: 'AI-powered disaster response and digital health screening web application with real-time hazard data integration.',
    },
    links: [
      {
        label: { id: 'Buka Website', en: 'Open Website' },
        href: 'https://safetana.vercel.app/',
        kind: 'web',
      },
      {
        label: { id: 'Penulisan Pendukung', en: 'Supporting Docs' },
        href: 'https://drive.google.com/drive/folders/1j_ugjEAoVJOomvJTNCuqJF-Y5jaPIse3?usp=drive_link',
        kind: 'doc',
      },
    ],
  },
  {
    id: 'sidik-ti',
    index: '06',
    title: 'Project SIDIK-TI',
    category: 'web',
    typeLabel: 'Website App',
    description: {
      id: 'Platform integrasi manajemen infrastruktur IT, standarisasi URL masking, dan sistem validasi pengadaan departemen secara real-time.',
      en: 'IT infrastructure management integration platform with URL masking standardization and real-time procurement validation.',
    },
    links: [
      {
        label: { id: 'Buka Website', en: 'Open Website' },
        href: 'http://sidik-ti.biz.id',
        kind: 'web',
      },
    ],
  },
  {
    id: 'umkm-pintar',
    index: '07',
    title: 'UMKM Pintar Nusantara Berbasis AI',
    category: 'mobile',
    typeLabel: 'Android App · AI',
    description: {
      id: 'Aplikasi Android manajemen keuangan dan manajemen tanggal inventory UMKM, dilengkapi integrasi AI untuk analisis dan rekomendasi bisnis.',
      en: 'Android application for SME financial tracking and date-based inventory management powered by AI business recommendations.',
    },
    links: [
      {
        label: { id: 'Repository (GitHub)', en: 'Repository (GitHub)' },
        href: 'https://github.com/septiawanhadi/UMKM-Pintar-Nusantara.git',
        kind: 'github',
      },
      {
        label: { id: 'Build APK (Expo)', en: 'Build APK (Expo)' },
        href: 'https://expo.dev/accounts/septiawanhadiprasetyos-team/projects/umkm-pintar-nusantara/builds/e6a815bb-4e88-4619-b85a-c0f51262aa45',
        kind: 'expo',
      },
    ],
  },
  {
    id: 'dataset-spok',
    index: '08',
    title: 'Dataset Modul SPOK',
    category: 'dataset',
    typeLabel: 'NLP Dataset',
    description: {
      id: 'Dataset terstruktur untuk pemrosesan bahasa alami (NLP) berfokus pada klasifikasi dan identifikasi struktur kalimat SPOK bahasa Indonesia.',
      en: 'Structured Indonesian NLP dataset focused on classifying and identifying SPOK (Subject, Predicate, Object, Adverb) sentence structures.',
    },
    links: [
      {
        label: { id: 'Dataset (Kaggle)', en: 'Dataset (Kaggle)' },
        href: 'https://www.kaggle.com/datasets/septiawanhadip/modul-spok',
        kind: 'dataset',
      },
    ],
  },
  {
    id: 'pak-alvi-gemma4-e4b',
    index: '09',
    title: 'Pak Alvi — Tutor Pernapasan Anak SD (Gemma 4 E4B)',
    category: 'ai',
    typeLabel: 'LLM Fine-Tuning · AI',
    description: {
      id: 'Model bahasa hasil fine-tuning LoRA dari google/gemma-4-E4B-it (Unsloth, 301 data instruksi) sebagai tutor AI berbahasa Indonesia untuk siswa SD kelas 5–6 pada topik Sistem Pernapasan Manusia di aplikasi PulmoEdu. Dilengkapi pengujian keamanan prompt injection (13/16 tahan, 3/3 tahan konten tidak pantas).',
      en: 'LoRA fine-tuned language model based on google/gemma-4-E4B-it (Unsloth, 301 instruction pairs) serving as an Indonesian AI tutor for grade 5–6 elementary students on the Human Respiratory System inside PulmoEdu. Evaluated with a 16-case prompt-injection safety suite (13/16 defended, 3/3 inappropriate content blocked).',
    },
    links: [
      {
        label: { id: 'Model (Hugging Face)', en: 'Model (Hugging Face)' },
        href: 'https://huggingface.co/SeptiCloud/pak-alvi-gemma4-e4b',
        kind: 'model',
      },
    ],
  },
];

export const UIUX_CASE_STUDIES: UiUxItem[] = [
  {
    title: 'Redesign InDrive',
    description: {
      id: 'Studi kasus perancangan ulang antarmuka dan alur pemesanan aplikasi InDrive.',
      en: 'Interface and booking flow redesign case study for the InDrive mobile app.',
    },
    href: 'https://www.figma.com/proto/PIPzwMaHh9h9vjC0srGamU/IMK-kelompok-2?node-id=138-896&starting-point-node-id=211%3A9861&t=c6Ioc1MLdg581gMo-1',
  },
  {
    title: 'Project AgrowUp',
    description: {
      id: 'Rancangan UI aplikasi pertanian digital untuk ekosistem budidaya dan distribusi hasil kebun.',
      en: 'Agricultural mobile app UI design supporting crop cultivation and farm produce distribution.',
    },
    href: 'https://www.figma.com/proto/2qRIobYWNeiQNXX8dXi2ZX/Project-PKM-Kodamas?node-id=81-14&t=MWVmtSi1anjsfoML-1',
  },
];

export const PUBLICATIONS: PublicationItem[] = [
  {
    title: {
      id: 'Perancangan dan Implementasi Sistem Skrining Risiko Penyakit Berat Berbasis Web dengan Fitur Rekomendasi, Mood Tracker, dan Chatbot Pendukung (2026)',
      en: 'Design and Implementation of a Web-Based Severe Disease Risk Screening System with Recommendations, Mood Tracker, and Chatbot Support (2026)',
    },
    linkLabel: {
      id: 'Link Jurnal UI ScholarHub',
      en: 'UI ScholarHub Journal Link',
    },
    href: 'https://scholarhub.ui.ac.id/bikfokes/vol6/iss3/2/',
    venue: 'Jurnal BIKFOKES, Universitas Indonesia',
  },
  {
    title: {
      id: 'Penggunaan Teknologi Wearable untuk Optimalisasi Kebutuhan Atlet dan Masyarakat dalam Berolahraga (2024)',
      en: 'The Use of Wearable Technology for Optimizing Athlete and Public Needs in Sports (2024)',
    },
    linkLabel: { id: 'Link Jurnal', en: 'Journal Link' },
    href: 'https://share.google/cIGWU3pLw7lsQMdRJ',
    venue: 'Jurnal Multidisiplin Inovatif',
  },
  {
    title: {
      id: 'Audiensi Pemilu BEM Kampus UPI di Cibiru (2025)',
      en: 'BEM Election Audience at UPI Cibiru Campus (2025)',
    },
    linkLabel: { id: 'Link Artikel', en: 'Article Link' },
    href: 'https://kd-cibiru.upi.edu/index.php/component/content/article/audiensi-pemilu-bem-kampus-upi-di-cibiru?catid=28&Itemid=101',
    venue: 'UPI Cibiru',
  },
  {
    title: {
      id: 'Pemilu BEM Tahun 2025 di Kampus UPI Cibiru: MPU, DPPU, dan KPU Siap Jalankan Tugas (2025)',
      en: '2025 BEM Election at UPI Cibiru Campus: MPU, DPPU, and KPU Ready to Execute Duties (2025)',
    },
    linkLabel: { id: 'Link Artikel', en: 'Article Link' },
    href: 'https://kd-cibiru.upi.edu/index.php/component/content/article/pemilu-bem-tahun-2025-di-kampus-upi-cibiru-mpu-dppu-dan-kpu-siap-jalankan-tugas?catid=28&Itemid=101',
    venue: 'UPI Cibiru',
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    name: 'Certified LLM Security Expert (CLLMSE)',
    issuer: 'Red Team Leaders',
    url: './Certified%20LLM%20Security%20Expert%20(CLLMSE).pdf',
    isLocalPdf: true,
  },
  {
    name: 'Certified LLM Security Professional (CLLMSP)',
    issuer: 'Red Team Leaders',
    url: './Certified%20LLM%20Security%20Professional%20(CLLMSP).pdf',
    isLocalPdf: true,
  },
  {
    name: 'Certified Cybersecurity Educator Professional (CCEP)',
    issuer: 'Red Team Leaders',
    url: './Sertif%20Cybersecurity.pdf',
    isLocalPdf: true,
  },
  {
    name: 'Siswa Tersertifikasi Gemini (Universitas)',
    issuer: 'Google for Education (Gemini Academy)',
    url: './Gemini%20Academy.pdf',
    isLocalPdf: true,
  },
  {
    name: 'Google Skills Profile (Silver League · 915 pts)',
    issuer: 'Google Skills',
    url: 'https://www.skills.google/public_profiles/9a2937ac-b60e-4a01-af73-ff809612bbeb',
    externalOnly: true,
  },
  {
    name: 'Gen AI: Beyond the Chatbot',
    issuer: 'Google Skills',
    url: 'https://www.skills.google/public_profiles/9a2937ac-b60e-4a01-af73-ff809612bbeb/badges/25537467',
    externalOnly: true,
  },
  {
    name: 'Machine Learning Operations (MLOps) for Generative AI',
    issuer: 'Google Skills',
    url: 'https://www.skills.google/public_profiles/9a2937ac-b60e-4a01-af73-ff809612bbeb/badges/25536617',
    externalOnly: true,
  },
  {
    name: 'AI-Powered Performance Ads Certification',
    issuer: 'Skillshop',
    url: 'https://www.credential.net/0b6288c1-3701-4dfa-8b87-9e12ca923796',
    externalOnly: true,
  },
  {
    name: 'Google Analytics Certification (2026)',
    issuer: 'Skillshop',
    url: 'https://www.credential.net/fed13720-838c-4f0e-93cc-63edadecc08c',
    externalOnly: true,
  },
  {
    name: 'Belajar Dasar AI',
    issuer: 'Dicoding Indonesia',
    url: 'https://drive.google.com/file/d/1-6M3hORlW1Fasstt0UXFLItD31BH5itw/preview',
  },
  {
    name: 'Belajar Dasar Google Cloud',
    issuer: 'Dicoding Indonesia',
    url: 'https://drive.google.com/file/d/1mfoGZoTE99Xsdm94tDzI_KccPsPihL9k/preview',
  },
  {
    name: 'Belajar Dasar SQL',
    issuer: 'Dicoding Indonesia',
    url: 'https://drive.google.com/file/d/1CuXcjbPL7ZLZYnHb6o6ddXziStuUrjfd/preview',
  },
  {
    name: 'Belajar Data Science',
    issuer: 'Dicoding Indonesia',
    url: 'https://drive.google.com/file/d/19kI_c15qLTrLUeIwDwoFGPQrKhSa8_JE/preview',
  },
  {
    name: 'Belajar Fundamental Pemrosesan Data',
    issuer: 'Dicoding Indonesia',
    url: 'https://drive.google.com/file/d/1SAwTy58cB2U3_fQqhDk5uyiavNVxcPj4/preview',
  },
  {
    name: 'Belajar Machine Learning untuk Pemula',
    issuer: 'Dicoding Indonesia',
    url: 'https://drive.google.com/file/d/1qvARf2hZov479CelRWJZOfMf3hlXgISl/preview',
  },
  {
    name: 'Data Science dengan Microsoft Fabric',
    issuer: 'Dicoding Indonesia',
    url: 'https://drive.google.com/file/d/1Q_iYjH4g5q9YYifDpjPgeH10bNEJRckx/preview',
  },
  {
    name: 'Financial Literacy',
    issuer: 'Dicoding Indonesia',
    url: 'https://drive.google.com/file/d/1Y-vX05YhvJOsudZGbPwI9mBa46kLdvVg/preview',
  },
  {
    name: 'Membangun Aplikasi Gen AI — Azure',
    issuer: 'Dicoding Indonesia',
    url: 'https://drive.google.com/file/d/1Sopfz12Wa6Gqo5crLE4shWLWeZhWHx_l/preview',
  },
  {
    name: 'Memulai Pemrograman dengan Python',
    issuer: 'Dicoding Indonesia',
    url: 'https://drive.google.com/file/d/1usquKtWZDpCUb1pEQhZgfOLPJfN5s-x8/preview',
  },
  {
    name: 'Prompt Engineering untuk Software Developer',
    issuer: 'Dicoding Indonesia',
    url: 'https://drive.google.com/file/d/1OVH5U5PXfVO1s5gpO8Zpl02oUznb6imt/preview',
  },
];
