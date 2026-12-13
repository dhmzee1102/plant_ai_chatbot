import type { CropIconId } from './components/IntroGraphics';

export type LangMode = 'en' | 'ms';

export interface StarterPrompt {
  tag?: string;
  title: string;
  summary: string;
  prompt: string;
}

export interface TopicDraft {
  label: string;
  draft: string;
}

export interface CoveredCrop {
  iconId: CropIconId;
  name: string;
  draft: string;
}

export interface UiCopy {
  skipToInput: string;
  skipToIntroCta: string;
  brandSubtitle: string;
  sourceBadge: string;
  newChat: string;
  sidebarToggleDesktop: string;
  sidebarToggleMobile: string;
  hideSidebarAria: string;
  showSidebarAria: string;
  openMenuAria: string;
  closeMenuAria: string;
  switchLangLabel: string;
  switchLangAria: string;
  recentChatsHeading: string;
  emptyHistoryNote: string;
  deleteChatAriaPrefix: string;
  deleteChatTitle: string;
  topicsHeading: string;
  statusReady: string;
  statusChecking: string;
  statusOffline: string;
  darkTheme: string;
  lightTheme: string;
  aboutAiManBtn: string;
  welcomeHeading: string;
  welcomeLead: string;
  featuredStarter: StarterPrompt;
  secondaryStarters: StarterPrompt[];
  coveredCropsLabel: string;
  coveredCrops: CoveredCrop[];
  topicDrafts: TopicDraft[];
  yourMessageAria: string;
  botResponseAria: string;
  replySourceLive: string;
  replySourceOffline: string;
  loadingReply: string;
  slowSearchNote: string;
  offlineBannerText: string;
  retryLiveServer: string;
  copy: string;
  copied: string;
  copyAria: string;
  copiedAria: string;
  retry: string;
  retryAria: string;
  stoppedNote: string;
  composerLabel: string;
  composerShortcut: string;
  composerPlaceholder: string;
  send: string;
  sendAria: string;
  stop: string;
  stopAria: string;
  emptyValidation: string;
  disclaimer: string;
  feedbackBtn: string;
  feedbackTitle: string;
  feedbackSubtitle: string;
  feedbackNameLabel: string;
  feedbackNamePlaceholder: string;
  feedbackEmailLabel: string;
  feedbackEmailPlaceholder: string;
  feedbackCategoryLabel: string;
  feedbackCategories: string[];
  feedbackMessageLabel: string;
  feedbackMessagePlaceholder: string;
  feedbackSubmit: string;
  feedbackSending: string;
  feedbackSuccess: string;
  feedbackError: string;
  feedbackEmptyError: string;
  feedbackCloseAria: string;
  introOverline: string;
  introTitle: string;
  introSubtitle: string;
  introGuidesLabel: string;
  introGuidesText: string;
  introPortalLinkLabel: string;
  introAiLabel: string;
  introAiText: string;
  introCropsCardTitle: string;
  introCropsCardHint: string;
  introCropNavAria: string;
  introQuickPrompts: { label: string; prompt: string }[];
  introCta: string;
  introFooterNote: string;
}

export const UI_COPY: Record<LangMode, UiCopy> = {
  en: {
    skipToInput: 'Skip to message input',
    skipToIntroCta: 'Skip to chat button',
    brandSubtitle: 'Vegetable Guides',
    sourceBadge: 'Jabatan Pertanian Malaysia • Vegetable Guides',
    newChat: 'New chat',
    sidebarToggleDesktop: 'Sidebar',
    sidebarToggleMobile: 'Menu',
    hideSidebarAria: 'Hide sidebar',
    showSidebarAria: 'Show sidebar',
    openMenuAria: 'Open navigation menu',
    closeMenuAria: 'Close navigation menu',
    switchLangLabel: 'BM',
    switchLangAria: 'Switch interface language to Bahasa Melayu',
    recentChatsHeading: 'Recent chats',
    emptyHistoryNote:
      'No saved chats yet. Ask a vegetable question to keep a thread here.',
    deleteChatAriaPrefix: 'Delete chat',
    deleteChatTitle: 'Delete chat',
    topicsHeading: 'Quick templates',
    statusReady: 'Guide server ready',
    statusChecking: 'Connecting to guide server',
    statusOffline: 'Offline basic guide',
    darkTheme: 'Dark theme',
    lightTheme: 'Light theme',
    aboutAiManBtn: 'About AI-Man',
    welcomeHeading: 'What is happening with your crop today?',
    welcomeLead:
      'Get planting, fertilizer, and pest answers grounded strictly on official Jabatan Pertanian Malaysia Pakej Teknologi Sayur-Sayuran guides.',
    featuredStarter: {
      tag: 'Symptom diagnosis',
      title: 'Diagnose yellow, curling, or wilting chili leaves',
      summary:
        'Check whether leaf stress comes from root moisture, soil pH, nutrient deficiency, or insects under the leaves.',
      prompt:
        'My chili plant leaves are turning yellow and curling slightly. Based on the Jabatan Pertanian Malaysia guides, how do I tell if it is watering, nutrient deficiency, or pests?',
    },
    secondaryStarters: [
      {
        title: 'Fertilizer & planting spacing',
        summary: 'Compare base manure, NPK schedules, and row spacing for tomato or okra.',
        prompt:
          'What are the recommended planting distance and fertilizer schedule for tomato and okra (bendi) in the Jabatan Pertanian Malaysia guides?',
      },
      {
        title: 'Control aphids, thrips & mites',
        summary: 'Identify leaf curl direction and recommended pest management steps.',
        prompt:
          'How do I identify and control aphids, thrips, or mites on chili and cucumber according to the Jabatan Pertanian Malaysia guides?',
      },
      {
        title: 'Hydroponic & fertigation setup',
        summary: 'Check nutrient pH and growing steps for chili fertigation or Japanese cucumber.',
        prompt:
          'What are the nutrient solution pH and key management steps for chili fertigation in the Jabatan Pertanian Malaysia guides?',
      },
    ],
    coveredCropsLabel: 'Covered vegetables (click to ask):',
    coveredCrops: [
      { iconId: 'chili', name: 'Chili', draft: 'From the Jabatan Pertanian Malaysia chili guide, tell me about: ' },
      { iconId: 'tomato', name: 'Tomato', draft: 'From the Jabatan Pertanian Malaysia tomato guide, tell me about: ' },
      { iconId: 'cucumber', name: 'Cucumber', draft: 'From the Jabatan Pertanian Malaysia cucumber guide, tell me about: ' },
      { iconId: 'japanese_cucumber', name: 'Japanese Cucumber', draft: 'From the Jabatan Pertanian Malaysia hydroponic Japanese cucumber guide, tell me about: ' },
      { iconId: 'okra', name: 'Okra (Bendi)', draft: 'From the Jabatan Pertanian Malaysia okra (bendi) guide, tell me about: ' },
      { iconId: 'long_bean', name: 'Long Bean', draft: 'From the Jabatan Pertanian Malaysia long bean (kacang panjang) guide, tell me about: ' },
      { iconId: 'french_bean', name: 'French Bean', draft: 'From the Jabatan Pertanian Malaysia French bean (kacang buncis) guide, tell me about: ' },
      { iconId: 'kangkung', name: 'Kangkung', draft: 'From the Jabatan Pertanian Malaysia kangkung guide, tell me about: ' },
      { iconId: 'cabbage', name: 'Cabbage', draft: 'From the Jabatan Pertanian Malaysia cabbage (kubis) guide, tell me about: ' },
      { iconId: 'sawi', name: 'Mustard (Sawi)', draft: 'From the Jabatan Pertanian Malaysia mustard greens (sawi) guide, tell me about: ' },
      { iconId: 'pumpkin', name: 'Pumpkin', draft: 'From the Jabatan Pertanian Malaysia pumpkin (labu manis) guide, tell me about: ' },
      { iconId: 'luffa', name: 'Angled Luffa', draft: 'From the Jabatan Pertanian Malaysia angled luffa (petola segi) guide, tell me about: ' },
    ],
    topicDrafts: [
      {
        label: 'Leaf symptom check',
        draft: 'My vegetable leaves look yellow or spotted. Crop name and where it started: ',
      },
      {
        label: 'Pests & leaf curl',
        draft: 'I see curling leaves or insects on my crop. Crop name and symptoms: ',
      },
      {
        label: 'Fertilizer & soil pH',
        draft: 'What is the Jabatan Pertanian Malaysia fertilizer and soil pH guide for: ',
      },
      {
        label: 'Planting distance & harvest',
        draft: 'What is the recommended planting distance and harvest time for: ',
      },
    ],
    yourMessageAria: 'Your message',
    botResponseAria: 'AI-Man response',
    replySourceLive: 'Jabatan Pertanian Malaysia Guide',
    replySourceOffline: 'Offline Basic Guide',
    loadingReply: 'Searching Jabatan Pertanian Malaysia guides...',
    slowSearchNote:
      'Searching across all 16 Jabatan Pertanian Malaysia vegetable guides. Your answer will stream shortly.',
    offlineBannerText:
      'The live guide server could not be reached, so this answer uses the built-in basic guide.',
    retryLiveServer: 'Retry live server',
    copy: 'Copy',
    copied: 'Copied',
    copyAria: 'Copy reply',
    copiedAria: 'Copied reply',
    retry: 'Retry',
    retryAria: 'Regenerate reply',
    stoppedNote: 'Generation stopped before completion.',
    composerLabel: 'Ask AI-Man about your vegetable crop',
    composerShortcut: 'Enter to send, Shift+Enter for new line',
    composerPlaceholder: 'Describe symptoms or ask about a vegetable...',
    send: 'Send',
    sendAria: 'Send question',
    stop: 'Stop',
    stopAria: 'Stop generating reply',
    emptyValidation:
      'Enter a question about your crop, or pick a starter card above.',
    disclaimer:
      'Grounded on Jabatan Pertanian Malaysia vegetable guides. Verify chemical doses on product labels before spraying.',
    feedbackBtn: 'Send feedback',
    feedbackTitle: 'Send feedback',
    feedbackSubtitle: 'Share a comment, report an issue, or request a new crop guide.',
    feedbackNameLabel: 'Name (optional)',
    feedbackNamePlaceholder: 'Your name',
    feedbackEmailLabel: 'Email (optional)',
    feedbackEmailPlaceholder: 'you@example.com',
    feedbackCategoryLabel: 'Topic',
    feedbackCategories: ['Suggestion', 'Missing crop guide', 'Bug / Issue', 'General comment'],
    feedbackMessageLabel: 'Comment',
    feedbackMessagePlaceholder: 'Write your feedback or suggestion here...',
    feedbackSubmit: 'Submit feedback',
    feedbackSending: 'Sending...',
    feedbackSuccess: 'Thank you! Your feedback has been sent.',
    feedbackError: 'Could not send feedback right now. Please try again.',
    feedbackEmptyError: 'Please enter a comment before submitting.',
    feedbackCloseAria: 'Close feedback form',
    introOverline: 'Jabatan Pertanian Malaysia • Official Vegetable Technology Guides',
    introTitle: 'AI-Man: Agri Chatbot',
    introSubtitle:
      'Your bilingual agronomy assistant for Malaysian vegetable farming and home growing. Ask about planting, NPK fertilizer, soil pH, or pest control in English or Bahasa Melayu.',
    introGuidesLabel: 'Official Jabatan Pertanian Guides',
    introGuidesText:
      'Grounded on 16 official Pakej Teknologi Sayur-Sayuran manuals covering land preparation, fertigation, nutrient schedules, and pest control.',
    introPortalLinkLabel: 'Official Guides',
    introAiLabel: 'Google Gemini + File Search RAG',
    introAiText:
      'Retrieves answers directly from verified agricultural PDF documents so guidance stays faithful to official manuals rather than open-web guesswork.',
    introCropsCardTitle: '12 Covered Vegetable Guides',
    introCropsCardHint: 'Click any vegetable to open chat with a ready prompt',
    introCropNavAria: 'Select a vegetable crop to start chatting',
    introQuickPrompts: [
      {
        label: 'Try: "Fertilizer schedule for Chili"',
        prompt: 'What is the recommended fertilizer schedule for chili in the Jabatan Pertanian Malaysia guide?',
      },
      {
        label: '"Okra pest control"',
        prompt: 'How do I control common pests on okra (bendi) according to the Jabatan Pertanian Malaysia guide?',
      },
      {
        label: '"Cabbage soil pH & watering"',
        prompt: 'What is the recommended watering and soil care for cabbage (kubis) in the Jabatan Pertanian Malaysia guide?',
      },
    ],
    introCta: 'Chat with AI-Man',
    introFooterNote:
      'Reference source: Jabatan Pertanian Malaysia (Pakej Teknologi Tanaman Sayur-Sayuran).',
  },
  ms: {
    skipToInput: 'Langkau ke ruangan soalan',
    skipToIntroCta: 'Langkau ke butang mula sembang',
    brandSubtitle: 'Panduan Sayur-Sayuran',
    sourceBadge: 'Jabatan Pertanian Malaysia • Panduan Sayur-Sayuran',
    newChat: 'Sembang baharu',
    sidebarToggleDesktop: 'Panel',
    sidebarToggleMobile: 'Menu',
    hideSidebarAria: 'Sembunyikan panel sisi',
    showSidebarAria: 'Paparkan panel sisi',
    openMenuAria: 'Buka menu navigasi',
    closeMenuAria: 'Tutup menu navigasi',
    switchLangLabel: 'EN',
    switchLangAria: 'Tukar bahasa antara muka ke Bahasa Inggeris',
    recentChatsHeading: 'Sembang terkini',
    emptyHistoryNote:
      'Tiada sembang disimpan lagi. Tanya soalan tanaman untuk menyimpan rekod di sini.',
    deleteChatAriaPrefix: 'Padam sembang',
    deleteChatTitle: 'Padam sembang',
    topicsHeading: 'Templat pantas',
    statusReady: 'Pelayan panduan sedia',
    statusChecking: 'Menyambung ke pelayan',
    statusOffline: 'Panduan asas luar talian',
    darkTheme: 'Tema gelap',
    lightTheme: 'Tema cerah',
    aboutAiManBtn: 'Tentang AI-Man',
    welcomeHeading: 'Apakah keadaan tanaman sayur anda hari ini?',
    welcomeLead:
      'Dapatkan panduan penanaman, jadual pembajaan, dan kawalan perosak berdasarkan dokumen rasmi Pakej Teknologi Sayur-Sayuran Jabatan Pertanian Malaysia.',
    featuredStarter: {
      tag: 'Diagnosis simptom',
      title: 'Diagnosis daun cili kuning, kerinting, atau layu',
      summary:
        'Kenal pasti sama ada masalah daun berpunca daripada kelembapan akar, pH tanah, kekurangan nutrien, atau serangga perosak.',
      prompt:
        'Daun pokok cili saya kerinting dan mula kekuningan. Berdasarkan panduan Jabatan Pertanian Malaysia, bagaimana saya nak bezakan punca air, kekurangan baja, atau serangan perosak?',
    },
    secondaryStarters: [
      {
        title: 'Jadual baja & jarak tanaman',
        summary: 'Semak kadar tahi ayam, baja NPK, dan jarak batas untuk tomato atau bendi.',
        prompt:
          'Apakah jarak tanaman dan jadual pembajaan yang disyorkan untuk tomato dan bendi mengikut panduan Jabatan Pertanian Malaysia?',
      },
      {
        title: 'Kawalan kutu daun, thrips & hama',
        summary: 'Kenal pasti arah daun melengkung serta langkah pengurusan perosak.',
        prompt:
          'Bagaimanakah cara mengenal pasti dan mengawal kutu daun, thrips, atau hama pada tanaman cili dan timun mengikut panduan Jabatan Pertanian Malaysia?',
      },
      {
        title: 'Fertigasi & hidroponik',
        summary: 'Semak sasaran pH larutan baja serta pengurusan fertigasi cili atau timun Jepun.',
        prompt:
          'Apakah julat pH larutan baja dan langkah pengurusan utama fertigasi cili dalam panduan Jabatan Pertanian Malaysia?',
      },
    ],
    coveredCropsLabel: 'Sayuran dalam panduan (klik untuk tanya):',
    coveredCrops: [
      { iconId: 'chili', name: 'Cili', draft: 'Berdasarkan panduan cili Jabatan Pertanian Malaysia, terangkan tentang: ' },
      { iconId: 'tomato', name: 'Tomato', draft: 'Berdasarkan panduan tomato Jabatan Pertanian Malaysia, terangkan tentang: ' },
      { iconId: 'cucumber', name: 'Timun', draft: 'Berdasarkan panduan timun Jabatan Pertanian Malaysia, terangkan tentang: ' },
      { iconId: 'japanese_cucumber', name: 'Timun Jepun Hidroponik', draft: 'Berdasarkan panduan timun Jepun hidroponik Jabatan Pertanian Malaysia, terangkan tentang: ' },
      { iconId: 'okra', name: 'Bendi', draft: 'Berdasarkan panduan bendi Jabatan Pertanian Malaysia, terangkan tentang: ' },
      { iconId: 'long_bean', name: 'Kacang Panjang', draft: 'Berdasarkan panduan kacang panjang Jabatan Pertanian Malaysia, terangkan tentang: ' },
      { iconId: 'french_bean', name: 'Kacang Buncis', draft: 'Berdasarkan panduan kacang buncis Jabatan Pertanian Malaysia, terangkan tentang: ' },
      { iconId: 'kangkung', name: 'Kangkung', draft: 'Berdasarkan panduan kangkung Jabatan Pertanian Malaysia, terangkan tentang: ' },
      { iconId: 'cabbage', name: 'Kubis', draft: 'Berdasarkan panduan kubis Jabatan Pertanian Malaysia, terangkan tentang: ' },
      { iconId: 'sawi', name: 'Sawi', draft: 'Berdasarkan panduan sawi Jabatan Pertanian Malaysia, terangkan tentang: ' },
      { iconId: 'pumpkin', name: 'Labu Manis', draft: 'Berdasarkan panduan labu manis Jabatan Pertanian Malaysia, terangkan tentang: ' },
      { iconId: 'luffa', name: 'Petola Segi', draft: 'Berdasarkan panduan petola segi Jabatan Pertanian Malaysia, terangkan tentang: ' },
    ],
    topicDrafts: [
      {
        label: 'Semak simptom daun',
        draft: 'Daun tanaman saya bertukar kuning atau berbintik. Jenis sayur dan bahagian daun: ',
      },
      {
        label: 'Perosak & daun kerinting',
        draft: 'Saya nampak daun kerinting atau serangga kecil. Jenis sayur dan simptom: ',
      },
      {
        label: 'Jadual baja & pH tanah',
        draft: 'Apakah panduan pembajaan dan pH tanah Jabatan Pertanian Malaysia untuk: ',
      },
      {
        label: 'Jarak tanaman & kutipan hasil',
        draft: 'Apakah jarak tanaman dan tempoh matang kutipan hasil bagi: ',
      },
    ],
    yourMessageAria: 'Mesej anda',
    botResponseAria: 'Jawapan AI-Man',
    replySourceLive: 'Panduan Jabatan Pertanian Malaysia',
    replySourceOffline: 'Panduan Asas Luar Talian',
    loadingReply: 'Mencari dalam panduan Jabatan Pertanian Malaysia...',
    slowSearchNote:
      'Sedang menyemak 16 panduan sayur-sayuran Jabatan Pertanian Malaysia. Jawapan akan dipaparkan sebentar lagi.',
    offlineBannerText:
      'Pelayan panduan langsung tidak dapat dihubungi, jadi jawapan ini menggunakan panduan asas luar talian.',
    retryLiveServer: 'Cuba pelayan langsung',
    copy: 'Salin',
    copied: 'Disalin',
    copyAria: 'Salin jawapan',
    copiedAria: 'Jawapan disalin',
    retry: 'Cuba semula',
    retryAria: 'Jana semula jawapan',
    stoppedNote: 'Penjanaan dihentikan sebelum selesai.',
    composerLabel: 'Tanya AI-Man tentang tanaman sayur anda',
    composerShortcut: 'Enter untuk hantar, Shift+Enter baris baharu',
    composerPlaceholder: 'Terangkan simptom atau tanya tentang sayuran...',
    send: 'Hantar',
    sendAria: 'Hantar soalan',
    stop: 'Henti',
    stopAria: 'Hentikan penjanaan jawapan',
    emptyValidation:
      'Masukkan soalan tentang tanaman anda, atau pilih salah satu kad permulaan di atas.',
    disclaimer:
      'Berdasarkan panduan sayur-sayuran Jabatan Pertanian Malaysia. Semak label produk sebelum menyembur.',
    feedbackBtn: 'Hantar maklum balas',
    feedbackTitle: 'Hantar maklum balas',
    feedbackSubtitle: 'Kongsi komen, laporkan masalah, atau cadangkan panduan tanaman baharu.',
    feedbackNameLabel: 'Nama (pilihan)',
    feedbackNamePlaceholder: 'Nama anda',
    feedbackEmailLabel: 'E-mel (pilihan)',
    feedbackEmailPlaceholder: 'anda@contoh.com',
    feedbackCategoryLabel: 'Topik',
    feedbackCategories: ['Cadangan', 'Panduan tanaman tiada', 'Masalah / Pepijat', 'Komen umum'],
    feedbackMessageLabel: 'Komen',
    feedbackMessagePlaceholder: 'Tulis maklum balas atau cadangan anda di sini...',
    feedbackSubmit: 'Hantar maklum balas',
    feedbackSending: 'Menghantar...',
    feedbackSuccess: 'Terima kasih! Maklum balas anda telah dihantar.',
    feedbackError: 'Tidak dapat menghantar maklum balas buat masa ini. Sila cuba lagi.',
    feedbackEmptyError: 'Sila tulis komen sebelum menghantar.',
    feedbackCloseAria: 'Tutup borang maklum balas',
    introOverline: 'Jabatan Pertanian Malaysia • Pakej Teknologi Sayur-Sayuran',
    introTitle: 'AI-Man: Agri Chatbot',
    introSubtitle:
      'Pembantu agronomi dwibahasa anda untuk penanaman sayur-sayuran di Malaysia. Tanya tentang cara menanam, jadual baja NPK, pH tanah, atau kawalan perosak dalam Bahasa Melayu atau Bahasa Inggeris.',
    introGuidesLabel: 'Panduan Rasmi Jabatan Pertanian',
    introGuidesText:
      'Berpandukan 16 manual rasmi Pakej Teknologi Sayur-Sayuran merangkumi penyediaan tanah, fertigasi, jadual pembajaan, dan kawalan perosak.',
    introPortalLinkLabel: 'Panduan Rasmi',
    introAiLabel: 'Google Gemini + File Search RAG',
    introAiText:
      'Mencari jawapan terus daripada dokumen PDF pertanian rasmi supaya setiap panduan tepat mengikut manual dan bukan tekaan internet.',
    introCropsCardTitle: '12 Panduan Sayur-Sayuran',
    introCropsCardHint: 'Klik mana-mana sayuran untuk terus bertanya di ruang sembang',
    introCropNavAria: 'Pilih tanaman sayur untuk mula bersembang',
    introQuickPrompts: [
      {
        label: 'Cuba: "Jadual baja cili"',
        prompt: 'Apakah jadual pembajaan yang disyorkan untuk tanaman cili dalam panduan Jabatan Pertanian Malaysia?',
      },
      {
        label: '"Kawalan perosak bendi"',
        prompt: 'Bagaimanakah cara mengawal perosak utama pada tanaman bendi mengikut panduan Jabatan Pertanian Malaysia?',
      },
      {
        label: '"Penjagaan tanah & air kubis"',
        prompt: 'Apakah keperluan siraman dan penjagaan tanah untuk tanaman kubis dalam panduan Jabatan Pertanian Malaysia?',
      },
    ],
    introCta: 'Mula Sembang dengan AI-Man',
    introFooterNote:
      'Sumber rujukan: Jabatan Pertanian Malaysia (Pakej Teknologi Tanaman Sayur-Sayuran).',
  },
};
