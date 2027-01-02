import type {
  GrammarDrill,
  GrammarVideoConfig,
  GrammarVideoSlide,
  Lesson,
  LessonDialogue,
  LessonExercise,
  OfficialGrammarPoint,
  VocabWord,
} from '@/types/learning';
import { HSK1_OFFICIAL_GRAMMAR } from './hsk1-grammar-official';
import { CHARACTER_BY_CHAR } from './characters';

export interface VerifiedArabicVideo {
  youtubeId: string;
  titleAr: string;
  channelAr: string;
  durationAr: string;
  noteAr?: string;
}

// Strictly oEmbed-verified (HTTP 200) Arabic-language Chinese grammar YouTube videos
export const VERIFIED_ARABIC_VIDEOS: Record<string, VerifiedArabicVideo> = {
  n6S: {
    youtubeId: 'n6S-5bUd3CE',
    titleAr: 'قواعد HSK 1 الدرس الأول: 是 و 也 وتكوين الجملة',
    channelAr: '汉语 WiZ Ro',
    durationAr: '12 دقيقة',
  },
  SPoa: {
    youtubeId: 'SPoa7Oqu9_I',
    titleAr: 'قواعد HSK 1: الملكية 的 وأدوات الاستفهام وأفعال الإمكانية',
    channelAr: '汉语 WiZ Ro',
    durationAr: '15 دقيقة',
  },
  kr4: {
    youtubeId: '6Kr4bsGaZeQ',
    titleAr: 'قواعد HSK 1: أداة 了 و 多 و 和 و 以前 و 以后',
    channelAr: '汉语 WiZ Ro',
    durationAr: '14 دقيقة',
  },
  amr1: {
    youtubeId: 'm0LoD649ftI',
    titleAr: 'شرح جميع قواعد المستوى الأول HSK 1 بالعربي',
    channelAr: 'صيني عمرو النجار',
    durationAr: '45 دقيقة',
  },
  hunz: {
    youtubeId: 'OFBJbbFZNsQ',
    titleAr: 'قواعد اللغة الصينية المستوى الأول للمبتدئين',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '20 دقيقة',
  },
  nihao: {
    youtubeId: 'KBTYdQeImLM',
    titleAr: 'قواعد HSK 1 في المحادثات اليومية',
    channelAr: 'NihaoArabic',
    durationAr: '18 دقيقة',
  },
  karim: {
    youtubeId: 'Z71excGGK-k',
    titleAr: 'الشرح الوافي لأفعال اللغة الصينية HSK 1–2 والأزمنة',
    channelAr: 'كريم خان',
    durationAr: '22 دقيقة',
  },
  fares: {
    youtubeId: 'nlZknTfN7Q4',
    titleAr: 'جميع الأرقام الصينية بشكل مبسط بالعربي',
    channelAr: 'FaReS',
    durationAr: '11 دقيقة',
  },
  simp1: {
    youtubeId: 'ZaYg1fKeiEI',
    titleAr: 'شرح كتاب HSK 1 الجديد 3.0 — الدرس الأول',
    channelAr: 'الصينية ببساطة',
    durationAr: '16 دقيقة',
  },
  simp2: {
    youtubeId: 'EEV5IDQX6tY',
    titleAr: 'شرح كتاب HSK 1 الجديد 3.0 — الدرس الثاني',
    channelAr: 'الصينية ببساطة',
    durationAr: '17 دقيقة',
  },
  saad: {
    youtubeId: 'nzlnA6H9CnM',
    titleAr: 'شرح اللغة الصينية بالعربي للمبتدئين HSK 1',
    channelAr: 'Saad Learn Chinese',
    durationAr: '19 دقيقة',
  },
  fadil: {
    youtubeId: 'uC0HURx03eg',
    titleAr: 'أهم نقاط القواعد في HSK 1 بالعربي',
    channelAr: 'الفاضل',
    durationAr: '15 دقيقة',
  },
  wiz2: {
    youtubeId: 'iWfmeYYXOjU',
    titleAr: 'قواعد HSK 2: المقارنة بـ 比 و 还 و 一起',
    channelAr: '汉语 WiZ Ro',
    durationAr: '16 دقيقة',
  },
  amr2: {
    youtubeId: 'lfZmDXl3KqU',
    titleAr: 'شرح كل قواعد المستوى الثاني HSK 2 بالعربي',
    channelAr: 'صيني عمرو النجار',
    durationAr: '40 دقيقة',
  },
  amr3: {
    youtubeId: '8XhJY7cm-Oo',
    titleAr: 'شرح كل قواعد المستوى الثالث HSK 3 بالعربي',
    channelAr: 'صيني عمرو النجار',
    durationAr: '42 دقيقة',
  },
  zol: {
    youtubeId: '_RUE5fzpuWg',
    titleAr: 'ابدأ اللغة الصينية من الصفر بالعربي',
    channelAr: 'زول في الصين',
    durationAr: '18 دقيقة',
  },
  // ── دروس منهجية مصورة بشرح متعمق لأساتذة مصريين متخصصين في اللغة الصينية — 100% oEmbed HTTP 200 verified ──
  alaa_g1: {
    youtubeId: 'OFBJbbFZNsQ',
    titleAr: 'قواعد HSK 1 — القاعدة الأولى: تكوين الجملة الأساسية',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '12 دقيقة',
  },
  alaa_g2: {
    youtubeId: 'sHNZmg6FHPo',
    titleAr: 'قواعد HSK 1 — القاعدة الثانية: الأرقام الصينية',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '10 دقائق',
  },
  alaa_g3: {
    youtubeId: '4taWHlmNAUU',
    titleAr: 'قواعد HSK 1 — القاعدة الثالثة: كلمات الكمية Measure Words',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '11 دقيقة',
  },
  alaa_g4: {
    youtubeId: 'Ze3jGHq0HvA',
    titleAr: 'قواعد HSK 1 — القاعدة الرابعة: السؤال عن العدد بـ 几',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '9 دقائق',
  },
  alaa_g5: {
    youtubeId: 'hJaNBaR8F-c',
    titleAr: 'قواعد HSK 1 — القاعدة الخامسة: تراكيب HSK 1 الأساسية',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '11 دقيقة',
  },
  alaa_g6: {
    youtubeId: 'gfXVSWpwaSE',
    titleAr: 'قواعد HSK 1 — القاعدة السادسة: النقود والأسعار 💴',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '10 دقائق',
  },
  alaa_de: {
    youtubeId: 'kP8Bg9-i1Bs',
    titleAr: 'الفرق بين استخدام 的 و 地 و 得 في اللغة الصينية',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '13 دقيقة',
  },
  alaa_shide: {
    youtubeId: '6JegKwaTPvo',
    titleAr: 'قاعدة 是... للتأكيد (是...的) من المبتدئ للمتقدم',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '14 دقيقة',
  },
  alaa_time: {
    youtubeId: 'axzmgxreHwY',
    titleAr: 'الفرق بين 时间 و 时候 والتعبير عن الوقت',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '8 دقائق',
  },
  alaa_loc: {
    youtubeId: 'fr0RNYVNQ2I',
    titleAr: 'عبارات وتراكيب المكان: 在哪儿 و 在什么地方',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '9 دقائق',
  },
  alaa_dir: {
    youtubeId: 'BKK4_oPXsUc',
    titleAr: 'الاتجاهات ووصف الطريق بالصينية',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '11 دقيقة',
  },
  alaa_jiu: {
    youtubeId: 'WyaIeMb-2Io',
    titleAr: '20 استخداماً لـ 就 من HSK 1 حتى HSK 5',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '18 دقيقة',
  },
  alaa_h1_1: {
    youtubeId: 'v6G5s5MsuKQ',
    titleAr: 'كورس HSK 1 (الحلقة ١): الدرس 1 و 2 — التحية والتعارف',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '15 دقيقة',
  },
  alaa_h1_2: {
    youtubeId: 'nvEWMr8oUXI',
    titleAr: 'كورس HSK 1 (الحلقة ٢): الدرس 3 و 4 — الاسم والجنسية',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '14 دقيقة',
  },
  alaa_h1_3: {
    youtubeId: '27KyNUQf1dM',
    titleAr: 'كورس HSK 1 (الحلقة ٣): الدرس 5 و 6 — العائلة والمهارات',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '15 دقيقة',
  },
  alaa_h1_4: {
    youtubeId: 'OgfeJX88ZMk',
    titleAr: 'كورس HSK 1 (الحلقة ٤): الدرس 7 — التاريخ واليوم',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '13 دقيقة',
  },
  alaa_h1_5: {
    youtubeId: '3jG739ers68',
    titleAr: 'كورس HSK 1 (الحلقة ٥): الدرس 8 — الطعام والشراب',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '14 دقيقة',
  },
  alaa_h1_6: {
    youtubeId: 'yIuPWd9Vgug',
    titleAr: 'كورس HSK 1 (الحلقة ٦): الدرس 9 — العمل والأماكن',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '13 دقيقة',
  },
  alaa_h1_7: {
    youtubeId: '_hR58wKoGRw',
    titleAr: 'كورس HSK 1 (الحلقة ٧): الدرس 10 — وصف المكان والوجود',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '13 دقيقة',
  },
  alaa_h1_8: {
    youtubeId: 'IQAspX0PF0c',
    titleAr: 'كورس HSK 1 (الحلقة ٨): الدرس 11 — الساعة والوقت اليومي',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '14 دقيقة',
  },
  alaa_h1_9: {
    youtubeId: 'Xv7vQXBIGRY',
    titleAr: 'كورس HSK 1 (الحلقة ٩): الدرس 12 — الطقس والطبيعة',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '13 دقيقة',
  },
  alaa_h1_10: {
    youtubeId: 'C11XnfcWV7o',
    titleAr: 'كورس HSK 1 (الحلقة ١٠): الدرس 13 — الفعل المستمر 在',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '14 دقيقة',
  },
  alaa_h1_11: {
    youtubeId: 'p7jk1d67ahw',
    titleAr: 'كورس HSK 1 (الحلقة ١١): الدرس 14 — التسوق وأداة 了',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '14 دقيقة',
  },
  alaa_h1_12: {
    youtubeId: 'oxEj-1e0L4M',
    titleAr: 'كورس HSK 1 (الحلقة ١٢): الدرس 15 — المواصلات وختام HSK 1',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '15 دقيقة',
  },
  alaa_h2_1: {
    youtubeId: '8bXoZoi1OSc',
    titleAr: 'كورس HSK 2 (الحلقة ١): الدرس 1 — نص 1',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '12 دقيقة',
  },
  alaa_h2_2: {
    youtubeId: 'iRVopWje96A',
    titleAr: 'كورس HSK 2 (الحلقة ٢): الدرس 1 — نص 2',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '11 دقيقة',
  },
  alaa_h2_3: {
    youtubeId: 'smOAzGQbixw',
    titleAr: 'كورس HSK 2 (الحلقة ٣): الدرس 1 — نص 3',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '11 دقيقة',
  },
  alaa_h2_4: {
    youtubeId: 'r1oeHYsv54g',
    titleAr: 'كورس HSK 2 (الحلقة ٤): الدرس 1 — نص 4',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '12 دقيقة',
  },
  alaa_h2_5: {
    youtubeId: 'R_dQbvROfYc',
    titleAr: 'كورس HSK 2 (الحلقة ٥): الدرس 2 — نص 1',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '12 دقيقة',
  },
  alaa_h2_6: {
    youtubeId: 'kjGcc2LzSXg',
    titleAr: 'كورس HSK 2 (الحلقة ٦): الدرس 2 — نص 2',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '11 دقيقة',
  },
  alaa_h2_7: {
    youtubeId: 'E0MI74K7y4o',
    titleAr: 'كورس HSK 2 (الحلقة ٧): الدرس 2 — نص 3',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '12 دقيقة',
  },
  alaa_h2_8: {
    youtubeId: '0px6daewEH8',
    titleAr: 'كورس HSK 2 (الحلقة ٨): الدرس 2 — نص 4',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '11 دقيقة',
  },
  alaa_h2_9: {
    youtubeId: '8hkTbRBe0TM',
    titleAr: 'كورس HSK 2 (الحلقة ٩): الدرس 3 — نص 1',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '12 دقيقة',
  },
  alaa_h2_10: {
    youtubeId: 'gRYSQ3YnVsw',
    titleAr: 'كورس HSK 2 (الحلقة ١٠): الدرس 3 — نص 2',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '11 دقيقة',
  },
  alaa_h2_11: {
    youtubeId: '-j3u6RgyUuY',
    titleAr: 'كورس HSK 2 (الحلقة ١١): الدرس 3 — نص 3',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '12 دقيقة',
  },
  alaa_h2_12: {
    youtubeId: 'nyg1C-7xAT0',
    titleAr: 'كورس HSK 2 (الحلقة ١٢): الدرس 3 — نص 4',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '12 دقيقة',
  },
};

export const ALAA_CHANNEL_URL = 'https://www.youtube.com/@Alaa_Hussein_Hnzakrceny';

export const ALAA_PINYIN_VIDEOS: VerifiedArabicVideo[] = [
  {
    youtubeId: '3UdBz8lbHr4',
    titleAr: 'الصوتيات في اللغة الصينية (Pinyin) — الحلقة ١',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '15 دقيقة',
    noteAr: 'الحروف الساكنة والمتحركة الأساسية للمبتدئين',
  },
  {
    youtubeId: 'wbGRme2cPvM',
    titleAr: 'الصوتيات في اللغة الصينية (Pinyin) — الحلقة ٢',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '14 دقيقة',
    noteAr: 'استكمال المقاطع المركّبة وقواعد النطق السليم',
  },
  {
    youtubeId: 'pBGUvuhEOAI',
    titleAr: 'الصوتيات في اللغة الصينية (Pinyin) — الحلقة ٣ الأخيرة',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '13 دقيقة',
    noteAr: 'مراجعة شاملة للنغمات الأربع والنطق التطبيقي',
  },
];

export const ALAA_CHAR_VIDEOS: (VerifiedArabicVideo & { char: string })[] = [
  {
    char: '水',
    youtubeId: '-b2o9ATLXdU',
    titleAr: 'كورس كتابة الرموز الصينية — رمز 水 (ماء)',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '10 دقائق',
  },
  {
    char: '火',
    youtubeId: 'jFSJLvpUqfA',
    titleAr: 'كورس كتابة الرموز الصينية — رمز 火 (نار)',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '9 دقائق',
  },
  {
    char: '日',
    youtubeId: 'rh1pHDM3Zww',
    titleAr: 'كورس كتابة الرموز الصينية — رمز 日 (شمس / يوم)',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '9 دقائق',
  },
  {
    char: '月',
    youtubeId: '4Aub-46st_w',
    titleAr: 'كورس كتابة الرموز الصينية — رمز 月 (قمر / شهر)',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '10 دقائق',
  },
  {
    char: '手',
    youtubeId: 't8zN1KwYxrY',
    titleAr: 'كورس كتابة الرموز الصينية — رمز 手 (يد)',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '10 دقائق',
  },
  {
    char: '车',
    youtubeId: '1HdIsx3lKj8',
    titleAr: 'كورس كتابة الرموز الصينية — وسائل النقل برمز 车',
    channelAr: 'أساتذة مصريون متخصصون في اللغة الصينية',
    durationAr: '11 دقيقة',
  },
];

export const VERIFIED_YOUTUBE_ID_LIST: string[] = [
  ...Object.values(VERIFIED_ARABIC_VIDEOS).map((v) => v.youtubeId),
  ...ALAA_PINYIN_VIDEOS.map((v) => v.youtubeId),
  ...ALAA_CHAR_VIDEOS.map((v) => v.youtubeId),
];

const LESSON_VIDEO_KEY: Record<string, keyof typeof VERIFIED_ARABIC_VIDEOS> = {
  // HSK 1 (25 days) — thematically audited verified Arabic video embeds
  'u1-l1': 'alaa_h1_1',
  'u1-l2': 'alaa_g1',
  'u1-l3': 'alaa_h1_2',
  'u2-l1': 'alaa_g2',
  'u2-l2': 'alaa_h1_8',
  'u2-l3': 'alaa_h1_4',
  'u3-l1': 'alaa_h1_3',
  'u3-l2': 'alaa_de',
  'u3-l3': 'alaa_g3',
  'u4-l1': 'alaa_h1_5',
  'u4-l2': 'kr4',
  'u4-l3': 'alaa_g6',
  'u5-l1': 'alaa_h1_7',
  'u5-l2': 'alaa_dir',
  'u5-l3': 'alaa_h1_12',
  'u6-l1': 'simp1',
  'u6-l2': 'alaa_h1_6',
  'u6-l3': 'alaa_g5',
  'u7-l1': 'alaa_h1_10',
  'u7-l2': 'alaa_time',
  'u7-l3': 'alaa_h1_9',
  'u7-l4': 'nihao',
  'u8-l1': 'SPoa',
  'u8-l2': 'wiz2',
  'u8-l3': 'amr1',
  // HSK 2 (12 days) — thematically audited verified Arabic video embeds
  'hsk2-d1': 'alaa_h2_1',
  'hsk2-d2': 'alaa_h2_5',
  'hsk2-d3': 'alaa_dir',
  'hsk2-d4': 'alaa_h2_2',
  'hsk2-d5': 'amr2',
  'hsk2-d6': 'alaa_h2_3',
  'hsk2-d7': 'alaa_h2_6',
  'hsk2-d8': 'alaa_h2_7',
  'hsk2-d9': 'alaa_h2_9',
  'hsk2-d10': 'alaa_h2_10',
  'hsk2-d11': 'alaa_h2_11',
  'hsk2-d12': 'alaa_h2_12',
};

const LESSON_DIALOGUES: Record<string, LessonDialogue> = {
  // ── HSK 1: UNIT 1 ──
  'u1-l1': {
    titleAr: 'التحية الأولى في اليوم الأول',
    titleZh: '你好！',
    settingAr: 'لقاء قصير للتحية والاعتذار والوداع صباح اليوم الأول',
    culturalTipAr: 'عند تحية الأستاذ أو الشخص الأكبر سنًا، استخدم 您好 بدلًا من 你好 تعبيرًا عن الاحترام.',
    lines: [
      { speakerZh: '阿米尔', speakerAr: 'أمير', role: 'a', hanzi: '您好！', pinyin: 'Nín hǎo!', arabic: 'مرحبًا بحضرتك!' },
      { speakerZh: '大卫', speakerAr: 'داوود', role: 'b', hanzi: '你好！你好吗？', pinyin: 'Nǐ hǎo! Nǐ hǎo ma?', arabic: 'مرحبًا! هل أنت بخير؟' },
      { speakerZh: '阿米尔', speakerAr: 'أمير', role: 'a', hanzi: '我很好，谢谢！', pinyin: 'Wǒ hěn hǎo, xièxie!', arabic: 'أنا بخير جدًا، شكرًا!' },
      { speakerZh: '大卫', speakerAr: 'داوود', role: 'b', hanzi: '不客气！他很好吗？', pinyin: 'Bú kèqi! Tā hěn hǎo ma?', arabic: 'عفوًا! هل هو بخير؟' },
      { speakerZh: '阿米尔', speakerAr: 'أمير', role: 'a', hanzi: '他很好！对不起，再见！', pinyin: 'Tā hěn hǎo! Duìbuqǐ, zàijiàn!', arabic: 'هو بخير جدًا! عذرًا، إلى اللقاء!' },
      { speakerZh: '大卫', speakerAr: 'داوود', role: 'b', hanzi: '没关系，再见！', pinyin: 'Méi guānxi, zàijiàn!', arabic: 'لا بأس، إلى اللقاء!' },
    ],
  },
  'u1-l2': {
    titleAr: 'التعارف بين الزملاء الجدد',
    titleZh: '我们都是学生',
    settingAr: 'قاعة المحاضرات قبل بدء الدرس',
    culturalTipAr: 'تُوضع أداة الاستفهام 吗 في نهاية الجملة الخبرية مباشرة لتحويلها إلى سؤال «هل».',
    lines: [
      { speakerZh: '李明', speakerAr: 'لي مينغ', role: 'a', hanzi: '对不起，你是王老师吗？', pinyin: 'Duìbuqǐ, nǐ shì Wáng lǎoshī ma?', arabic: 'عذرًا، هل أنت الأستاذ وانغ؟' },
      { speakerZh: '大卫', speakerAr: 'دافيد', role: 'b', hanzi: '没关系！我不是老师，我是学生。', pinyin: 'Méi guānxi! Wǒ bú shì lǎoshī, wǒ shì xuésheng.', arabic: 'لا بأس! لستُ أستاذًا، أنا طالب.' },
      { speakerZh: '李明', speakerAr: 'لي مينغ', role: 'a', hanzi: '谢谢！他们也是学生吗？', pinyin: 'Xièxie! Tāmen yě shì xuésheng ma?', arabic: 'شكرًا! هل هم أيضًا طلاب؟' },
      { speakerZh: '大卫', speakerAr: 'دافيد', role: 'b', hanzi: '是的，我们都是学生。', pinyin: 'Shì de, wǒmen dōu shì xuésheng.', arabic: 'نعم، نحن جميعًا طلاب.' },
    ],
  },
  'u1-l3': {
    titleAr: 'السؤال عن الاسم والجنسية',
    titleZh: '你是哪国人？',
    settingAr: 'مقهى صغير في بكين',
    culturalTipAr: 'السؤال «你是哪国人؟» هو الطريقة الطبيعية واللطيفة لسؤال أي شخص عن بلده بالصينية.',
    lines: [
      { speakerZh: '小美', speakerAr: 'شياو مي', role: 'a', hanzi: '你好！你是哪国人？', pinyin: 'Nǐ hǎo! Nǐ shì nǎ guó rén?', arabic: 'مرحبًا! من أي بلد أنت؟' },
      { speakerZh: '萨拉', speakerAr: 'سارة', role: 'b', hanzi: '我是埃及人。你是中国人吗？', pinyin: 'Wǒ shì Āijírén. Nǐ shì Zhōngguórén ma?', arabic: 'أنا مصرية. هل أنتِ صينية؟' },
      { speakerZh: '小美', speakerAr: 'شياو مي', role: 'a', hanzi: '是的，我是北京人。这是我的书。', pinyin: 'Shì de, wǒ shì Běijīngrén. Zhè shì wǒ de shū.', arabic: 'نعم، أنا من بكين. هذا كتابي.' },
      { speakerZh: '萨拉', speakerAr: 'سارة', role: 'b', hanzi: '很高兴认识你！', pinyin: 'Hěn gāoxìng rènshi nǐ!', arabic: 'سعيدة جدًا بالتعرف عليكِ!' },
    ],
  },
  // ── HSK 1: UNIT 2 ──
  'u2-l1': {
    titleAr: 'رقم الهاتف وعدد الطلاب',
    titleZh: '你的电话是多少？',
    settingAr: 'مكتب تسجيل الطلاب',
    culturalTipAr: 'في أرقام الهواتف الصينية غالبًا يُنطق الرقم 1 بصوت «yāo» بدلًا من «yī» لتمييزه بوضوح عن الرقم 7 (qī).',
    lines: [
      { speakerZh: '老师', speakerAr: 'الأستاذة', role: 'a', hanzi: '我们班有几个学生？', pinyin: 'Wǒmen bān yǒu jǐ gè xuésheng?', arabic: 'كم طالبًا في صفنا؟' },
      { speakerZh: '学生', speakerAr: 'الطالب', role: 'b', hanzi: '有二十五个学生。', pinyin: 'Yǒu èrshíwǔ gè xuésheng.', arabic: 'يوجد خمسة وعشرون طالبًا.' },
      { speakerZh: '老师', speakerAr: 'الأستاذة', role: 'a', hanzi: '你的电话号码是多少？', pinyin: 'Nǐ de diànhuà hàomǎ shì duōshao?', arabic: 'ما رقم هاتفك؟' },
      { speakerZh: '学生', speakerAr: 'الطالب', role: 'b', hanzi: '是 138-0092。谢谢老师！', pinyin: 'Shì yāo-sān-bā, líng-líng-jiǔ-èr. Xièxie lǎoshī!', arabic: 'هو 138-0092. شكرًا يا أستاذة!' },
    ],
  },
  'u2-l2': {
    titleAr: 'تحديد موعد الدراسة',
    titleZh: '现在几点？',
    settingAr: 'محادثة هاتفية قبل الذهاب للمكتبة',
    culturalTipAr: 'ترتيب الوقت في الصينية يبدأ دائمًا من الجزء الأكبر (الصباح/المساء) ثم الساعة ثم الدقائق.',
    lines: [
      { speakerZh: '阿明', speakerAr: 'آ مينغ', role: 'a', hanzi: '请问，现在几点了？', pinyin: 'Qǐngwèn, xiànzài jǐ diǎn le?', arabic: 'من فضلك، كم الساعة الآن؟' },
      { speakerZh: '丽丽', speakerAr: 'لي لي', role: 'b', hanzi: '现在上午九点半。', pinyin: 'Xiànzài shàngwǔ jiǔ diǎn bàn.', arabic: 'الآن التاسعة والنصف صباحًا.' },
      { speakerZh: '阿明', speakerAr: 'آ مينغ', role: 'a', hanzi: '你几点去学校？', pinyin: 'Nǐ jǐ diǎn qù xuéxiào?', arabic: 'في أي ساعة تذهبين للمدرسة؟' },
      { speakerZh: '丽丽', speakerAr: 'لي لي', role: 'b', hanzi: '我十点一刻去。', pinyin: 'Wǒ shí diǎn yíkè qù.', arabic: 'أذهب في العاشرة والربع.' },
    ],
  },
  'u2-l3': {
    titleAr: 'الحديث عن التاريخ وأيام الأسبوع',
    titleZh: '今天星期几？',
    settingAr: 'النظر إلى التقويم في الصف',
    culturalTipAr: 'يكتب الصينيون التاريخ من الأكبر إلى الأصغر: السنة (年) ← الشهر (月) ← اليوم (日 / 号).',
    lines: [
      { speakerZh: '王伟', speakerAr: 'وانغ وي', role: 'a', hanzi: '今天几月几号？', pinyin: 'Jīntiān jǐ yuè jǐ hào?', arabic: 'ما تاريخ اليوم (أي شهر وأي يوم)؟' },
      { speakerZh: '安娜', speakerAr: 'آنا', role: 'b', hanzi: '今天十月八号，星期三。', pinyin: 'Jīntiān shí yuè bā hào, xīngqīsān.', arabic: 'اليوم الثامن من أكتوبر، يوم الأربعاء.' },
      { speakerZh: '王伟', speakerAr: 'وانغ وي', role: 'a', hanzi: '明天星期四，我们有汉语课吗？', pinyin: 'Míngtiān xīngqīsì, wǒmen yǒu Hànyǔ kè ma?', arabic: 'غدًا الخميس، هل لدينا درس صيني؟' },
      { speakerZh: '安娜', speakerAr: 'آنا', role: 'b', hanzi: '有，明天上午八点！', pinyin: 'Yǒu, míngtiān shàngwǔ bā diǎn!', arabic: 'نعم، غدًا الثامنة صباحًا!' },
    ],
  },
  // ── HSK 1: UNIT 3 ──
  'u3-l1': {
    titleAr: 'الحديث عن أفراد العائلة',
    titleZh: '你家有几口人？',
    settingAr: 'عرض صورة العائلة على الصديق',
    culturalTipAr: 'تُستخدم أداة العد 口 (فم) بدلًا من 个 عند عدّ أفراد الأسرة داخل البيت الواحد.',
    lines: [
      { speakerZh: '小丽', speakerAr: 'شياو لي', role: 'a', hanzi: '你家有几口人？', pinyin: 'Nǐ jiā yǒu jǐ kǒu rén?', arabic: 'كم عدد أفراد أسرتك؟' },
      { speakerZh: '奥马尔', speakerAr: 'عمر', role: 'b', hanzi: '我家有四口人：爸爸、妈妈、姐姐和我。', pinyin: 'Wǒ jiā yǒu sì kǒu rén: bàba, māma, jiějie hé wǒ.', arabic: 'في أسرتي أربعة أفراد: أبي، أمي، أختي الكبرى وأنا.' },
      { speakerZh: '小丽', speakerAr: 'شياو لي', role: 'a', hanzi: '你有弟弟吗？', pinyin: 'Nǐ yǒu dìdi ma?', arabic: 'هل لديك أخ أصغر؟' },
      { speakerZh: '奥马尔', speakerAr: 'عمر', role: 'b', hanzi: '没有，我没有弟弟。', pinyin: 'Méiyǒu, wǒ méiyǒu dìdi.', arabic: 'لا، ليس لديّ أخ أصغر.' },
    ],
  },
  'u3-l2': {
    titleAr: 'التعريف بالمهن والأصدقاء',
    titleZh: '她是医生',
    settingAr: 'الحديث مع صديق جديد عن العمل',
    culturalTipAr: 'عند الإشارة إلى شخص محترم نستخدم أداة العد 位 بدلًا من 个، مثل: 一位老师.',
    lines: [
      { speakerZh: '大明', speakerAr: 'دا مينغ', role: 'a', hanzi: '你爸爸做什么工作？', pinyin: 'Nǐ bàba zuò shénme gōngzuò?', arabic: 'ماذا يعمل والدك؟' },
      { speakerZh: '玛丽', speakerAr: 'ماري', role: 'b', hanzi: '他是医生，在医院工作。', pinyin: 'Tā shì yīshēng, zài yīyuàn gōngzuò.', arabic: 'هو طبيب، يعمل في المستشفى.' },
      { speakerZh: '大明', speakerAr: 'دا مينغ', role: 'a', hanzi: '那位小姐是谁？', pinyin: 'Nà wèi xiǎojiě shì shéi?', arabic: 'من تلك الآنسة؟' },
      { speakerZh: '玛丽', speakerAr: 'ماري', role: 'b', hanzi: '她是我的汉语老师，她很忙。', pinyin: 'Tā shì wǒ de Hànyǔ lǎoshī, tā hěn máng.', arabic: 'هي أستاذة اللغة الصينية، إنها مشغولة جدًا.' },
    ],
  },
  'u3-l3': {
    titleAr: 'الملابس والميول وما نملكه',
    titleZh: '我喜欢白衣服',
    settingAr: 'استراحة مع صديق في الجامعة',
    culturalTipAr: 'الفعل 有 (يملك) لا يُنفى أبدًا بـ 不؛ النفي الصحيح دائمًا هو 没有!',
    lines: [
      { speakerZh: '小红', speakerAr: 'شياو هونغ', role: 'a', hanzi: '你喜欢穿白衣服吗？', pinyin: 'Nǐ xǐhuan chuān bái yīfu ma?', arabic: 'هل تحب ارتداء الملابس البيضاء؟' },
      { speakerZh: '小刚', speakerAr: 'شياو غانغ', role: 'b', hanzi: '我喜欢！我有两件白衣服。', pinyin: 'Wǒ xǐhuan! Wǒ yǒu liǎng jiàn bái yīfu.', arabic: 'أحبها! لدي قطعتان من الملابس البيضاء.' },
      { speakerZh: '小红', speakerAr: 'شياو هونغ', role: 'a', hanzi: '你的朋友也有白衣服吗？', pinyin: 'Nǐ de péngyou yě yǒu bái yīfu ma?', arabic: 'هل صديقك لديه ملابس بيضاء أيضًا؟' },
      { speakerZh: '小刚', speakerAr: 'شياو غانغ', role: 'b', hanzi: '他没有，我们都喜欢这件！', pinyin: 'Tā méiyǒu, wǒmen dōu xǐhuan zhè jiàn!', arabic: 'ليس لديه، كلنا نحب هذه القطعة!' },
    ],
  },
  // ── HSK 1: UNIT 4 ──
  'u4-l1': {
    titleAr: 'طلب الشاي والقهوة في المقهى',
    titleZh: '你想喝什么？',
    settingAr: 'داخل مقهى صيني هادئ',
    culturalTipAr: 'شرب الماء الساخن (热水) عادة صحية يومية منتشرة جدًا في الصين حتى في الصيف.',
    lines: [
      { speakerZh: '服务员', speakerAr: 'النادل', role: 'a', hanzi: '你好！请问你想喝什么？', pinyin: 'Nǐ hǎo! Qǐngwèn nǐ xiǎng hē shénme?', arabic: 'مرحبًا! ماذا تودّ أن تشرب؟' },
      { speakerZh: '顾客', speakerAr: 'الزبون', role: 'b', hanzi: '我想喝一杯热茶。', pinyin: 'Wǒ xiǎng hē yì bēi rè chá.', arabic: 'أودّ أن أشرب كوبًا من الشاي الساخن.' },
      { speakerZh: '服务员', speakerAr: 'النادل', role: 'a', hanzi: '还要咖啡吗？', pinyin: 'Hái yào kāfēi ma?', arabic: 'هل تريد قهوة أيضًا؟' },
      { speakerZh: '顾客', speakerAr: 'الزبون', role: 'b', hanzi: '不要，谢谢。请给我一杯水。', pinyin: 'Bú yào, xièxie. Qǐng gěi wǒ yì bēi shuǐ.', arabic: 'لا، شكرًا. أعطني كوب ماء من فضلك.' },
    ],
  },
  'u4-l2': {
    titleAr: 'اختيار وجبة الغداء',
    titleZh: '中午吃什么？',
    settingAr: 'مطعم الجامعة وقت الغداء',
    culturalTipAr: 'تُستخدم أداة العد 碗 (wǎn) للأرز المطبوخ والشوربة والنودلز في الأوعية العميقة.',
    lines: [
      { speakerZh: '小兰', speakerAr: 'شياو لان', role: 'a', hanzi: '今天中午你想吃什么？', pinyin: 'Jīntiān zhōngwǔ nǐ xiǎng chī shénme?', arabic: 'ماذا تودّ أن تأكل ظهر اليوم؟' },
      { speakerZh: '尤素夫', speakerAr: 'يوسف', role: 'b', hanzi: '我想吃一碗米饭和一点儿菜。', pinyin: 'Wǒ xiǎng chī yì wǎn mǐfàn hé yìdiǎnr cài.', arabic: 'أودّ أن آكل طبق أرز وقليلًا من الخضار.' },
      { speakerZh: '小兰', speakerAr: 'شياو لان', role: 'a', hanzi: '你不吃面条吗？', pinyin: 'Nǐ bù chī miàntiáo ma?', arabic: 'ألا تأكل النودلز؟' },
      { speakerZh: '尤素夫', speakerAr: 'يوسف', role: 'b', hanzi: '我喜欢吃面条，可是今天想吃米饭。', pinyin: 'Wǒ xǐhuan chī miàntiáo, kěshì jīntiān xiǎng chī mǐfàn.', arabic: 'أحب النودلز، لكن اليوم أودّ الأرز.' },
    ],
  },
  'u4-l3': {
    titleAr: 'الطلب والدفع في المطعم',
    titleZh: '这个菜很好吃',
    settingAr: 'طاولة عشاء في مطعم صيني',
    culturalTipAr: 'قول «慢吃» (كُل على مهلك) تحية لطيفة مثل «بالعافية» عند بدء الطعام.',
    lines: [
      { speakerZh: '服务员', speakerAr: 'النادل', role: 'a', hanzi: '先生，请点菜。', pinyin: 'Xiānsheng, qǐng diǎn cài.', arabic: 'سيدي، تفضل بطلب الطعام.' },
      { speakerZh: '客人', speakerAr: 'الضيف', role: 'b', hanzi: '我们要一条鱼和两个面包。', pinyin: 'Wǒmen yào yì tiáo yú hé liǎng gè miànbāo.', arabic: 'نريد سمكة واحدة ورغيفَي خبز.' },
      { speakerZh: '服务员', speakerAr: 'النادل', role: 'a', hanzi: '好的，请等一下儿。一共四十五块。', pinyin: 'Hǎo de, qǐng děng yíxiàr. Yígòng sìshíwǔ kuài.', arabic: 'حاضر، انتظر لحظة. المجموع 45 يوانًا.' },
      { speakerZh: '客人', speakerAr: 'الضيف', role: 'b', hanzi: '谢谢！这个菜很好吃。', pinyin: 'Xièxie! Zhège cài hěn hǎochī.', arabic: 'شكرًا! هذا الطبق لذيذ جدًا.' },
    ],
  },
  // ── HSK 1: UNIT 5 ──
  'u5-l1': {
    titleAr: 'السؤال عن موقع الأماكن',
    titleZh: '商店在哪儿？',
    settingAr: 'في الشارع قرب المدرسة',
    culturalTipAr: 'يأتي اسم الاتجاه (上، 下، 里، 前边، 后边) دائمًا بعد الاسم في الصينية وليس قبله.',
    lines: [
      { speakerZh: '游客', speakerAr: 'الزائر', role: 'a', hanzi: '请问，商店在哪儿？', pinyin: 'Qǐngwèn, shāngdiàn zài nǎr?', arabic: 'من فضلك، أين المتجر؟' },
      { speakerZh: '路人', speakerAr: 'أحد المارة', role: 'b', hanzi: '商店在学校前边。', pinyin: 'Shāngdiàn zài xuéxiào qiánbian.', arabic: 'المتجر أمام المدرسة.' },
      { speakerZh: '游客', speakerAr: 'الزائر', role: 'a', hanzi: '医院呢？远不远？', pinyin: 'Yīyuàn ne? Yuǎn bu yuǎn?', arabic: 'وماذا عن المستشفى؟ هل هو بعيد؟' },
      { speakerZh: '路人', speakerAr: 'أحد المارة', role: 'b', hanzi: '不远，就在学校左边。', pinyin: 'Bù yuǎn, jiù zài xuéxiào zuǒbian.', arabic: 'ليس بعيدًا، إنه على يسار المدرسة مباشرة.' },
    ],
  },
  'u5-l2': {
    titleAr: 'التسوق والسؤال عن السعر',
    titleZh: '这本书多少钱？',
    settingAr: 'داخل مكتبة لبيع الكتب',
    culturalTipAr: 'العملة اليومية في الكلام هي 块 (kuài) بينما في الفواتير والكتابة الرسمية تُكتب 元 (yuán).',
    lines: [
      { speakerZh: '买书人', speakerAr: 'المشتري', role: 'a', hanzi: '你好！这本书多少钱？', pinyin: 'Nǐ hǎo! Zhè běn shū duōshao qián?', arabic: 'مرحبًا! بكم هذا الكتاب؟' },
      { speakerZh: '店员', speakerAr: 'البائع', role: 'b', hanzi: '这本三十块。', pinyin: 'Zhè běn sānshí kuài.', arabic: 'هذا الكتاب بـ 30 يوانًا.' },
      { speakerZh: '买书人', speakerAr: 'المشتري', role: 'a', hanzi: '太贵了！那个小的多少钱？', pinyin: 'Tài guì le! Nàge xiǎo de duōshao qián?', arabic: 'غالٍ جدًا! بكم ذلك الصغير؟' },
      { speakerZh: '店员', speakerAr: 'البائع', role: 'b', hanzi: '那个十五块，很便宜！', pinyin: 'Nàge shíwǔ kuài, hěn piányi!', arabic: 'ذاك بـ 15 يوانًا، رخيص جدًا!' },
    ],
  },
  'u5-l3': {
    titleAr: 'الذهاب بالتاكسي أو القطار',
    titleZh: '怎么去机场？',
    settingAr: 'أمام الفندق صباحًا',
    culturalTipAr: 'مع وسائل المواصلات نستخدم الفعل 坐 (يجلس/يركب) قبل وسيلة النقل وقبل وجهة الذهاب 去.',
    lines: [
      { speakerZh: '小陈', speakerAr: 'شياو تشن', role: 'a', hanzi: '你怎么去北京？', pinyin: 'Nǐ zěnme qù Běijīng?', arabic: 'كيف ستذهب إلى بكين؟' },
      { speakerZh: '卡里姆', speakerAr: 'كريم', role: 'b', hanzi: '我坐飞机去北京。', pinyin: 'Wǒ zuò fēijī qù Běijīng.', arabic: 'سأذهب إلى بكين بالطائرة.' },
      { speakerZh: '小陈', speakerAr: 'شياو تشن', role: 'a', hanzi: '你先坐出租车去机场吗？', pinyin: 'Nǐ xiān zuò chūzūchē qù jīchǎng ma?', arabic: 'هل تركب تاكسي أولًا للمطار؟' },
      { speakerZh: '卡里姆', speakerAr: 'كريم', role: 'b', hanzi: '对，出租车很快！', pinyin: 'Duì, chūzūchē hěn kuài!', arabic: 'نعم، التاكسي سريع جدًا!' },
    ],
  },
  // ── HSK 1: UNIT 6 ──
  'u6-l1': {
    titleAr: 'مهارات اللغة الصينية',
    titleZh: '你会写汉字吗？',
    settingAr: 'أول حصة كتابة باللغة الصينية',
    culturalTipAr: 'استخدم 会 للسؤال عن مهارة متعلَّمة مثل الكتابة أو التحدث بلغة أو الطبخ.',
    lines: [
      { speakerZh: '老师', speakerAr: 'الأستاذ', role: 'a', hanzi: '你会说汉语吗？', pinyin: 'Nǐ huì shuō Hànyǔ ma?', arabic: 'هل تعرف أن تتحدث الصينية؟' },
      { speakerZh: '学生', speakerAr: 'الطالب', role: 'b', hanzi: '我会说一点儿汉语。', pinyin: 'Wǒ huì shuō yìdiǎnr Hànyǔ.', arabic: 'أعرف أن أتحدث قليلًا من الصينية.' },
      { speakerZh: '老师', speakerAr: 'الأستاذ', role: 'a', hanzi: '你会写这个汉字吗？', pinyin: 'Nǐ huì xiě zhège Hànzì ma?', arabic: 'هل تعرف كيف تكتب هذا الرمز الصيني؟' },
      { speakerZh: '学生', speakerAr: 'الطالب', role: 'b', hanzi: '我还不会写，请老师教我。', pinyin: 'Wǒ hái bú huì xiě, qǐng lǎoshī jiāo wǒ.', arabic: 'لا أعرف كتابته بعد، أرجو أن تعلّمني يا أستاذ.' },
    ],
  },
  'u6-l2': {
    titleAr: 'السؤال عن حالة الطقس',
    titleZh: '今天天气怎么样？',
    settingAr: 'التخطيط للخروج مع صديق',
    culturalTipAr: 'لا نحتاج الفعل 是 قبل الصفات مثل 冷 و 热 و 好؛ نضع بدلًا منه 很 (hěn) لتوازن الجملة.',
    lines: [
      { speakerZh: '小王', speakerAr: 'شياو وانغ', role: 'a', hanzi: '今天天气怎么样？', pinyin: 'Jīntiān tiānqì zěnmeyàng?', arabic: 'كيف الطقس اليوم؟' },
      { speakerZh: '小李', speakerAr: 'شياو لي', role: 'b', hanzi: '今天有点儿冷，明天可能会下雨。', pinyin: 'Jīntiān yǒudiǎnr lěng, míngtiān kěnéng huì xiàyǔ.', arabic: 'اليوم بارد قليلًا، وغدًا ربما تمطر.' },
      { speakerZh: '小王', speakerAr: 'شياو وانغ', role: 'a', hanzi: '那我们明天在家看书吧！', pinyin: 'Nà wǒmen míngtiān zài jiā kànshū ba!', arabic: 'إذًا لنقرأ الكتب في البيت غدًا!' },
      { speakerZh: '小李', speakerAr: 'شياو لي', role: 'b', hanzi: '好啊！我给你泡茶。', pinyin: 'Hǎo a! Wǒ gěi nǐ pào chá.', arabic: 'فكرة رائعة! سأحضّر لك الشاي.' },
    ],
  },
  'u6-l3': {
    titleAr: 'وصف المشاعر واليوم',
    titleZh: '我今天很高兴',
    settingAr: 'نهاية يوم دراسي ناجح',
    culturalTipAr: 'تُستخدم صيغة 太 + صفة + 了 للتعبير عن الدهشة أو الحماس، مثل 太好了 (رائع جدًا!).',
    lines: [
      { speakerZh: '妈妈', speakerAr: 'الأم', role: 'a', hanzi: '你今天累不累？', pinyin: 'Nǐ jīntiān lèi bu lèi?', arabic: 'هل أنت متعب اليوم؟' },
      { speakerZh: '儿子', speakerAr: 'الابن', role: 'b', hanzi: '有一点儿累，可是很高兴！', pinyin: 'Yǒu yìdiǎnr lèi, kěshì hěn gāoxìng!', arabic: 'متعب قليلًا، لكنني سعيد جدًا!' },
      { speakerZh: '妈妈', speakerAr: 'الأم', role: 'a', hanzi: '太好了！你休息一下儿吧。', pinyin: 'Tài hǎo le! Nǐ xiūxi yíxiàr ba.', arabic: 'رائع جدًا! استرح قليلًا من فضلك.' },
      { speakerZh: '儿子', speakerAr: 'الابن', role: 'b', hanzi: '谢谢妈妈！', pinyin: 'Xièxie māma!', arabic: 'شكرًا يا أمي!' },
    ],
  },
  // ── HSK 1: UNIT 7 ──
  'u7-l1': {
    titleAr: 'ماذا تفعل الآن؟',
    titleZh: '我正在学习呢',
    settingAr: 'اتصال هاتفي في المساء',
    culturalTipAr: 'للتعبير عن فعل يحدث الآن تمامًا نستخدم 正在 + فعل + (呢).',
    lines: [
      { speakerZh: '大伟', speakerAr: 'دافيد', role: 'a', hanzi: '你在做什么呢？', pinyin: 'Nǐ zài zuò shénme ne?', arabic: 'ماذا تفعل الآن؟' },
      { speakerZh: '娜娜', speakerAr: 'نانا', role: 'b', hanzi: '我正在看书学习汉语呢。', pinyin: 'Wǒ zhèngzài kànshū xuéxí Hànyǔ ne.', arabic: 'أنا أقرأ الكتاب وأدرس الصينية الآن.' },
      { speakerZh: '大伟', speakerAr: 'دافيد', role: 'a', hanzi: '小明在睡觉吗？', pinyin: 'Xiǎomíng zài shuìjiào ma?', arabic: 'هل شياو مينغ نائم؟' },
      { speakerZh: '娜娜', speakerAr: 'نانا', role: 'b', hanzi: '没有，他正在听音乐。', pinyin: 'Méiyǒu, tā zhèngzài tīng yīnyuè.', arabic: 'لا، إنه يستمع للموسيقى الآن.' },
    ],
  },
  'u7-l2': {
    titleAr: 'الروتين والعادات اليومية',
    titleZh: '我常常运动',
    settingAr: 'الحديث عن العادات الصباحية',
    culturalTipAr: 'تُستخدم 再 للمستقبل («سأفعل مرة أخرى»)، بينما 又 للماضي («حدث مجددًا بالفعل»).',
    lines: [
      { speakerZh: '小张', speakerAr: 'شياو تشانغ', role: 'a', hanzi: '你早上常常运动吗？', pinyin: 'Nǐ zǎoshang chángcháng yùndòng ma?', arabic: 'هل تمارس الرياضة صباحًا غالبًا؟' },
      { speakerZh: '阿里', speakerAr: 'علي', role: 'b', hanzi: '对，我每天七点起床跑步。', pinyin: 'Duì, wǒ měitiān qī diǎn qǐchuáng pǎobù.', arabic: 'نعم، أستيقظ كل يوم الساعة 7 وأجري.' },
      { speakerZh: '小张', speakerAr: 'شياو تشانغ', role: 'a', hanzi: '明天我再跟你一起去吧！', pinyin: 'Míngtiān wǒ zài gēn nǐ yìqǐ qù ba!', arabic: 'غدًا سأذهب معك مجددًا!' },
      { speakerZh: '阿里', speakerAr: 'علي', role: 'b', hanzi: '好呀，明天见！', pinyin: 'Hǎo ya, míngtiān jiàn!', arabic: 'موافق، أراك غدًا!' },
    ],
  },
  'u7-l3': {
    titleAr: 'الطقس والمستشفى وتغير الحال',
    titleZh: '下雨了',
    settingAr: 'تبدّل الجو فجأة عند الباب',
    culturalTipAr: 'أداة 了 في نهاية الجملة تدل غالبًا على تغير جديد في الحالة، مثل: 下雨了 (بدأت تمطر!).',
    lines: [
      { speakerZh: '妈妈', speakerAr: 'الأم', role: 'a', hanzi: '快看，外面下雨了！', pinyin: 'Kuài kàn, wàimian xiàyǔ le!', arabic: 'انظر بسرعة، بدأت تمطر بالخارج!' },
      { speakerZh: '孩子', speakerAr: 'الطفل', role: 'b', hanzi: '啊，天气变冷了。', pinyin: 'A, tiānqì biàn lěng le.', arabic: 'أوه، أصبح الطقس باردًا.' },
      { speakerZh: '妈妈', speakerAr: 'الأم', role: 'a', hanzi: '你今天身体好点儿了吗？', pinyin: 'Nǐ jīntiān shēntǐ hǎo diǎnr le ma?', arabic: 'هل تحسنت صحتك قليلًا اليوم؟' },
      { speakerZh: '孩子', speakerAr: 'الطفل', role: 'b', hanzi: '好多了，谢谢妈妈。', pinyin: 'Hǎo duō le, xièxie māma.', arabic: 'أفضل بكثير، شكرًا يا أمي.' },
    ],
  },
  'u7-l4': {
    titleAr: 'الطلبات المهذبة في المنزل',
    titleZh: '请先关门',
    settingAr: 'الاستعداد للخروج مع الزميل',
    culturalTipAr: 'للطلب المهذب نبدأ الجملة بـ 请 (من فضلك)، وللنهي نستخدم 别 أو 不要.',
    lines: [
      { speakerZh: '室友A', speakerAr: 'الزميل أ', role: 'a', hanzi: '请先关门，再坐下休息。', pinyin: 'Qǐng xiān guān mén, zài zuòxia xiūxi.', arabic: 'من فضلك أغلق الباب أولًا، ثم اجلس واسترح.' },
      { speakerZh: '室友B', speakerAr: 'الزميل ب', role: 'b', hanzi: '好的！请不要忘记带书。', pinyin: 'Hǎo de! Qǐng bú yào wàngjì dài shū.', arabic: 'حاضر! لا تنسَ أخذ الكتاب من فضلك.' },
      { speakerZh: '室友A', speakerAr: 'الزميل أ', role: 'a', hanzi: '知道了，我马上准备。', pinyin: 'Zhīdào le, wǒ mǎshàng zhǔnbèi.', arabic: 'حسنًا، سأستعد حالًا.' },
      { speakerZh: '室友B', speakerAr: 'الزميل ب', role: 'b', hanzi: '我们一起出门吧！', pinyin: 'Wǒmen yìqǐ chūmén ba!', arabic: 'لنخرج معًا!' },
    ],
  },
  // ── HSK 1: UNIT 8 ──
  'u8-l1': {
    titleAr: 'الفرق العملي بين 会 و 能',
    titleZh: '我能帮你',
    settingAr: 'مساعدة زميل في الواجب الصيني',
    culturalTipAr: 'استخدم 会 للمهارة المكتسبة بالتعلم، و能 للاستطاعة حسب الظروف أو السماح.',
    lines: [
      { speakerZh: '同学', speakerAr: 'الزميل', role: 'a', hanzi: '你会说中文吗？今天能帮我吗？', pinyin: 'Nǐ huì shuō Zhōngwén ma? Jīntiān néng bāng wǒ ma?', arabic: 'هل تعرف التحدث بالصينية؟ وهل تستطيع مساعدتي اليوم؟' },
      { speakerZh: '我', speakerAr: 'أنا', role: 'b', hanzi: '我会说一些，现在就能帮你！', pinyin: 'Wǒ huì shuō yìxiē, xiànzài jiù néng bāng nǐ!', arabic: 'أعرف بعضها، وأستطيع مساعدتك الآن!' },
      { speakerZh: '同学', speakerAr: 'الزميل', role: 'a', hanzi: '太好了！这里能写字吗？', pinyin: 'Tài hǎo le! Zhèlǐ néng xiězì ma?', arabic: 'رائع! هل يمكن الكتابة هنا؟' },
      { speakerZh: '我', speakerAr: 'أنا', role: 'b', hanzi: '可以，我们一起练习。', pinyin: 'Kěyǐ, wǒmen yìqǐ liànxí.', arabic: 'نعم، لنتدرب معًا.' },
    ],
  },
  'u8-l2': {
    titleAr: 'المقارنة باستخدام 比',
    titleZh: '今天比昨天暖和',
    settingAr: 'مقارنة الطقس والطول بين صديقين',
    culturalTipAr: 'لا نضع 很 قبل الصفة في جملة المقارنة بـ 比؛ نقول 他比我高 وليس 他比我很高.',
    lines: [
      { speakerZh: '小美', speakerAr: 'شياو مي', role: 'a', hanzi: '你哥哥比你高吗？', pinyin: 'Nǐ gēge bǐ nǐ gāo ma?', arabic: 'هل أخوك الأكبر أطول منك؟' },
      { speakerZh: '小明', speakerAr: 'شياو مينغ', role: 'b', hanzi: '对，他比我高一点儿。', pinyin: 'Duì, tā bǐ wǒ gāo yìdiǎnr.', arabic: 'نعم، هو أطول مني قليلًا.' },
      { speakerZh: '小美', speakerAr: 'شياو مي', role: 'a', hanzi: '今天的天气也比昨天好。', pinyin: 'Jīntiān de tiānqì yě bǐ zuótiān hǎo.', arabic: 'وطقس اليوم أيضًا أفضل من أمس.' },
      { speakerZh: '小明', speakerAr: 'شياو مينغ', role: 'b', hanzi: '是的，我们出去走走吧！', pinyin: 'Shì de, wǒmen chūqù zǒuzou ba!', arabic: 'نعم، لنخرج للتنزه!' },
    ],
  },
  'u8-l3': {
    titleAr: 'الأفعال المتزامنة وختام المستوى الأول',
    titleZh: '一边吃一边说',
    settingAr: 'حفل ختام دورة HSK 1',
    culturalTipAr: 'صيغة 一边 A 一边 B تعني فعل شيئين في نفس الوقت بسلاسة مثل: يأكل ويتحدث.',
    lines: [
      { speakerZh: '老师', speakerAr: 'الأستاذ', role: 'a', hanzi: '祝贺大家完成 HSK 1！', pinyin: 'Zhùhè dàjiā wánchéng HSK 1!', arabic: 'تهانينا للجميع على إتمام المستوى الأول!' },
      { speakerZh: '学生A', speakerAr: 'الطالب أ', role: 'b', hanzi: '我们一边喝茶一边说汉语吧！', pinyin: 'Wǒmen yìbiān hē chá yìbiān shuō Hànyǔ ba!', arabic: 'لنشرب الشاي ونتحدث الصينية في نفس الوقت!' },
      { speakerZh: '学生B', speakerAr: 'الطالب ب', role: 'a', hanzi: '学汉语真有趣，我太高兴了！', pinyin: 'Xué Hànyǔ zhēn yǒuqù, wǒ tài gāoxìng le!', arabic: 'تعلّم الصينية ممتع حقًا، أنا سعيد جدًا!' },
      { speakerZh: '老师', speakerAr: 'الأستاذ', role: 'b', hanzi: '大家加油，继续学 HSK 2！', pinyin: 'Dàjiā jiāyóu, jìxù xué HSK 2!', arabic: 'بالتوفيق جميعًا، واصلوا إلى HSK 2!' },
    ],
  },

  // ── HSK 2 (12 days) ──
  'hsk2-d1': {
    titleAr: 'الحديث عن التجارب السابقة بـ 过',
    titleZh: '我去过北京',
    settingAr: 'التخطيط لرحلة إجازة بين صديقين',
    culturalTipAr: 'تأتي 过 مباشرة بعد الفعل للدلالة على تجربة سابقة حدثت مرة أو أكثر في حياتك.',
    lines: [
      { speakerZh: '小李', speakerAr: 'شياو لي', role: 'a', hanzi: '你去过北京吗？', pinyin: 'Nǐ qùguo Běijīng ma?', arabic: 'هل سبق أن زرتَ بكين؟' },
      { speakerZh: '阿明', speakerAr: 'آ مينغ', role: 'b', hanzi: '去过！我去年去北京旅游了。', pinyin: 'Qùguo! Wǒ qùnián qù Běijīng lǚyóu le.', arabic: 'نعم! سافرت إلى بكين للسياحة العام الماضي.' },
      { speakerZh: '小李', speakerAr: 'شياو لي', role: 'a', hanzi: '你买票准备好了吗？', pinyin: 'Nǐ mǎi piào zhǔnbèi hǎo le ma?', arabic: 'هل جهّزت تذكرة السفر؟' },
      { speakerZh: '阿明', speakerAr: 'آ مينغ', role: 'b', hanzi: '准备好了，考试以后就去！', pinyin: 'Zhǔnbèi hǎo le, kǎoshì yǐhòu jiù qù!', arabic: 'جاهز، سأسافر بعد الامتحان مباشرة!' },
    ],
  },
  'hsk2-d2': {
    titleAr: 'الاطمئنان على الصحة',
    titleZh: '你身体怎么样？',
    settingAr: 'زيارة صديق يشعر بالإرهاق',
    culturalTipAr: 'من اللطف في الصين أن تنصح الصديق المتعب بـ 多喝热水 (اشرب المزيد من الماء الساخن).',
    lines: [
      { speakerZh: '老师', speakerAr: 'الأستاذ', role: 'a', hanzi: '你今天身体怎么样？', pinyin: 'Nǐ jīntiān shēntǐ zěnmeyàng?', arabic: 'كيف صحتك اليوم؟' },
      { speakerZh: '学生', speakerAr: 'الطالب', role: 'b', hanzi: '昨天有点儿发烧，今天好多了。', pinyin: 'Zuótiān yǒudiǎnr fāshāo, jīntiān hǎo duō le.', arabic: 'أمس كانت حرارتي مرتفعة قليلًا، واليوم أفضل بكثير.' },
      { speakerZh: '老师', speakerAr: 'الأستاذ', role: 'a', hanzi: '你吃药了吗？多休息吧。', pinyin: 'Nǐ chī yào le ma? Duō xiūxi ba.', arabic: 'هل تناولت الدواء؟ استرح جيدًا.' },
      { speakerZh: '学生', speakerAr: 'الطالب', role: 'b', hanzi: '吃了，谢谢老师关心！', pinyin: 'Chī le, xièxie lǎoshī guānxīn!', arabic: 'نعم، شكرًا لاهتمامك يا أستاذ!' },
    ],
  },
  'hsk2-d3': {
    titleAr: 'وصف الطريق والاتجاهات',
    titleZh: '往前走',
    settingAr: 'إرشاد صديق في الشارع',
    culturalTipAr: 'الصيغة الشائعة لإعطاء الاتجاهات هي: 往 + الاتجاه + الفعل (مثل 往左转 = انعطف يسارًا).',
    lines: [
      { speakerZh: '小美', speakerAr: 'شياو مي', role: 'a', hanzi: '请问，医院怎么走？', pinyin: 'Qǐngwèn, yīyuàn zěnme zǒu?', arabic: 'من فضلك، كيف الطريق إلى المستشفى؟' },
      { speakerZh: '警察', speakerAr: 'الشرطي', role: 'b', hanzi: '一直往前走，然后往右转。', pinyin: 'Yìzhí wǎng qián zǒu, ránhòu wǎng yòu zhuǎn.', arabic: 'امشِ للأمام مباشرة ثم انعطف يمينًا.' },
      { speakerZh: '小美', speakerAr: 'شياو مي', role: 'a', hanzi: '谢谢！我正在找那个路。', pinyin: 'Xièxie! Wǒ zhèngzài zhǎo nàge lù.', arabic: 'شكرًا! كنت أبحث عن ذلك الطريق.' },
      { speakerZh: '警察', speakerAr: 'الشرطي', role: 'b', hanzi: '不客气，走五分钟就到了。', pinyin: 'Bú kèqi, zǒu wǔ fēnzhōng jiù dào le.', arabic: 'عفوًا، تمشي 5 دقائق وتصل.' },
    ],
  },
  'hsk2-d4': {
    titleAr: 'المقارنة باستخدام 比 و 更',
    titleZh: '今天比昨天热',
    settingAr: 'محادثة صباحية حول الجو والأداء',
    culturalTipAr: 'إضافة 更 (gèng) قبل الصفة تعني «أكثر» عند المقارنة بين شيئين أو حالتين.',
    lines: [
      { speakerZh: '王丽', speakerAr: 'وانغ لي', role: 'a', hanzi: '你觉得今天冷不冷？', pinyin: 'Nǐ juéde jīntiān lěng bu lěng?', arabic: 'هل تشعر أن اليوم بارد؟' },
      { speakerZh: '大明', speakerAr: 'دا مينغ', role: 'b', hanzi: '不冷，今天比昨天热一点儿。', pinyin: 'Bù lěng, jīntiān bǐ zuótiān rè yìdiǎnr.', arabic: 'لا، اليوم أدفأ من أمس قليلًا.' },
      { speakerZh: '王丽', speakerAr: 'وانغ لي', role: 'a', hanzi: '你汉语说得比我更好！', pinyin: 'Nǐ Hànyǔ shuō de bǐ wǒ gèng hǎo!', arabic: 'أنت تتحدث الصينية أفضل مني حتى!' },
      { speakerZh: '大明', speakerAr: 'دا مينغ', role: 'b', hanzi: '哪里哪里，我们一起努力！', pinyin: 'Nǎlǐ nǎlǐ, wǒmen yìqǐ nǔlì!', arabic: 'لطف منك، نجتهد معًا!' },
    ],
  },
  'hsk2-d5': {
    titleAr: 'ربط السبب والنتيجة والتناقض',
    titleZh: '因为……所以……',
    settingAr: 'شرح سبب التأخير والاعتذار',
    culturalTipAr: 'تُستخدم 因为…所以… معًا للسبب والنتيجة، و虽然…但是… معًا للتناقض في الجملة الواحدة.',
    lines: [
      { speakerZh: '经理', speakerAr: 'المدير', role: 'a', hanzi: '你今天怎么来晚了？', pinyin: 'Nǐ jīntiān zěnme lái wǎn le?', arabic: 'لماذا جئت متأخرًا اليوم؟' },
      { speakerZh: '员工', speakerAr: 'الموظف', role: 'b', hanzi: '因为下雨，所以路上很慢。', pinyin: 'Yīnwèi xiàyǔ, suǒyǐ lùshang hěn màn.', arabic: 'لأنها تمطر، لذا كان الطريق بطيئًا.' },
      { speakerZh: '经理', speakerAr: 'المدير', role: 'a', hanzi: '虽然晚了，但是工作做完了吗？', pinyin: 'Suīrán wǎn le, dànshì gōngzuò zuòwán le ma?', arabic: 'رغم التأخير، هل أنجزت العمل؟' },
      { speakerZh: '员工', speakerAr: 'الموظف', role: 'b', hanzi: '做完了，请您看！', pinyin: 'Zuòwán le, qǐng nín kàn!', arabic: 'أنجزته، تفضل بالاطلاع!' },
    ],
  },
  'hsk2-d6': {
    titleAr: 'الهوايات والنصائح اليومية',
    titleZh: '你应该多运动',
    settingAr: 'النقاش حول تنظيم الوقت والصحة',
    culturalTipAr: 'الفعل المساعد 应该 (yīnggāi) يعبّر عن النصيحة الودية أو الالتزام العملي.',
    lines: [
      { speakerZh: '小刚', speakerAr: 'شياو غانغ', role: 'a', hanzi: '你经常做什么运动？', pinyin: 'Nǐ jīngcháng zuò shénme yùndòng?', arabic: 'ما الرياضة التي تمارسها غالبًا؟' },
      { speakerZh: '萨미', speakerAr: 'سامي', role: 'b', hanzi: '我喜欢跑步和踢足球。', pinyin: 'Wǒ xǐhuan pǎobù hé tī zúqiú.', arabic: 'أحب الجري ولعب كرة القدم.' },
      { speakerZh: '小刚', speakerAr: 'شياو غانغ', role: 'a', hanzi: '我觉得我们应该每天运动半小时。', pinyin: 'Wǒ juéde wǒmen yīnggāi měitiān yùndòng bàn xiǎoshí.', arabic: 'أعتقد أنه ينبغي أن نتمرن نصف ساعة يوميًا.' },
      { speakerZh: '萨米', speakerAr: 'سامي', role: 'b', hanzi: '非常同意！', pinyin: 'Fēicháng tóngyì!', arabic: 'أتفق تمامًا!' },
    ],
  },
  'hsk2-d7': {
    titleAr: 'في الشركة وقاعة الاجتماع',
    titleZh: '公司有会议',
    settingAr: 'بداية يوم العمل في المكتب',
    culturalTipAr: 'في بيئة العمل الصينية يُعد الالتزام الدقيق بموعد الاجتماع (开会) علامة احترام مهني.',
    lines: [
      { speakerZh: '李经理', speakerAr: 'المدير لي', role: 'a', hanzi: '今天上午我们有一个重要会议。', pinyin: 'Jīntiān shàngwǔ wǒmen yǒu yígè zhòngyào huìyì.', arabic: 'لدينا اجتماع مهم صباح اليوم.' },
      { speakerZh: '助理', speakerAr: 'المساعد', role: 'b', hanzi: '好的，我已经在公司准备好了。', pinyin: 'Hǎo de, wǒ yǐjīng zài gōngsī zhǔnbèi hǎo le.', arabic: 'حسنًا، لقد جهزت كل شيء في الشركة بالفعل.' },
      { speakerZh: '李经理', speakerAr: 'المدير لي', role: 'a', hanzi: '请告诉大家十点开会。', pinyin: 'Qǐng gàosu dàjiā shí diǎn kāihuì.', arabic: 'أخبر الجميع أن الاجتماع الساعة العاشرة.' },
      { speakerZh: '助理', speakerAr: 'المساعد', role: 'b', hanzi: '没问题，我现在就通知。', pinyin: 'Méi wèntí, wǒ xiànzài jiù tōngzhī.', arabic: 'لا مشكلة، سأبلغهم حالًا.' },
    ],
  },
  'hsk2-d8': {
    titleAr: 'المترو والمطار والفندق',
    titleZh: '坐地铁去机场',
    settingAr: 'الوصول إلى مدينة جديدة في الصين',
    culturalTipAr: 'شبكة المترو (地铁) في المدن الصينية الكبرى سريعة ورخيصة وتصل مباشرة للمطارات والفنادق.',
    lines: [
      { speakerZh: '游客', speakerAr: 'السائح', role: 'a', hanzi: '请问去宾馆坐地铁方便吗？', pinyin: 'Qǐngwèn qù bīnguǎn zuò dìtiě fāngbiàn ma?', arabic: 'من فضلك، هل ركوب المترو مريح للذهاب للفندق؟' },
      { speakerZh: '服务员', speakerAr: 'الموظف', role: 'b', hanzi: '很方便！三站就到宾馆门口。', pinyin: 'Hěn fāngbiàn! Sān zhàn jiù dào bīnguǎn ménkǒu.', arabic: 'مريح جدًا! ثلاث محطات فقط وتصل لباب الفندق.' },
      { speakerZh: '游客', speakerAr: 'السائح', role: 'a', hanzi: '太好了！机场离这儿远吗？', pinyin: 'Tài hǎo le! Jīchǎng lí zhèr yuǎn ma?', arabic: 'رائع! هل المطار بعيد من هنا؟' },
      { speakerZh: '服务员', speakerAr: 'الموظف', role: 'b', hanzi: '有点儿远，建议坐地铁。', pinyin: 'Yǒudiǎnr yuǎn, jiànyì zuò dìtiě.', arabic: 'بعيد قليلًا، أنصحك بركوب المترو.' },
    ],
  },
  'hsk2-d9': {
    titleAr: 'قياس المسافات بـ 离',
    titleZh: '离这儿很近',
    settingAr: 'اختيار سكن قريب من العمل',
    culturalTipAr: 'التركيب الأساسي للمسافة: المكان أ + 离 + المكان ب + 远 / 近 / مسافة زمنية.',
    lines: [
      { speakerZh: '小王', speakerAr: 'شياو وانغ', role: 'a', hanzi: '你家离公司远不远？', pinyin: 'Nǐ jiā lí gōngsī yuǎn bu yuǎn?', arabic: 'هل بيتك بعيد عن الشركة؟' },
      { speakerZh: '小张', speakerAr: 'شياو تشانغ', role: 'b', hanzi: '不远，离公司很近，走路十分钟。', pinyin: 'Bù yuǎn, lí gōngsī hěn jìn, zǒulù shí fēnzhōng.', arabic: 'لا، قريب جدًا، عشر دقائق مشيًا.' },
      { speakerZh: '小王', speakerAr: 'شياو وانغ', role: 'a', hanzi: '真方便！我家离地铁站也不远。', pinyin: 'Zhēn fāngbiàn! Wǒ jiā lí dìtiě zhàn yě bù yuǎn.', arabic: 'مريح حقًا! بيتي أيضًا قريب من محطة المترو.' },
      { speakerZh: '小张', speakerAr: 'شياو تشانغ', role: 'b', hanzi: '太棒了！', pinyin: 'Tài bàng le!', arabic: 'ممتاز جدًا!' },
    ],
  },
  'hsk2-d10': {
    titleAr: 'التطور المستمر بـ 越来越',
    titleZh: '越来越好',
    settingAr: 'تقييم التقدم بعد شهرين من المذاكرة',
    culturalTipAr: 'صيغة 越来越 + صفة تعني «أكثر فأكثر» وتُستخدم لوصف تطور إيجابي أو تغيّر متدرج.',
    lines: [
      { speakerZh: '老师', speakerAr: 'الأستاذة', role: 'a', hanzi: '你的汉语说得越来越好了！', pinyin: 'Nǐ de Hànyǔ shuō de yuèláiyuè hǎo le!', arabic: 'أصبحت تتحدث الصينية بشكل أفضل فأفضل!' },
      { speakerZh: '学生', speakerAr: 'الطالب', role: 'b', hanzi: '谢谢老师！我觉得汉字也越来越有意思。', pinyin: 'Xièxie lǎoshī! Wǒ juéde Hànzì yě yuèláiyuè yǒuyìsi.', arabic: 'شكرًا يا أستاذة! أشعر أن الرموز أيضًا تزداد متعة.' },
      { speakerZh: '老师', speakerAr: 'الأستاذة', role: 'a', hanzi: '以后会更流利的。', pinyin: 'Yǐhòu huì gèng liúlì de.', arabic: 'ستصبح أكثر طلاقة في المستقبل.' },
      { speakerZh: '学生', speakerAr: 'الطالب', role: 'b', hanzi: '我会继续努力！', pinyin: 'Wǒ huì jìxù nǔlì!', arabic: 'سأواصل الاجتهاد!' },
    ],
  },
  'hsk2-d11': {
    titleAr: 'المواظبة وتحقيق الطموح',
    titleZh: '坚持就会成功',
    settingAr: 'حوار تحفيزي قبل ختام المستوى الثاني',
    culturalTipAr: 'العبارة الشهيرة «只要坚持，就能成功» تلخّص سر إتقان الصينية: الاستمرارية اليومية!',
    lines: [
      { speakerZh: '朋友', speakerAr: 'الصديق', role: 'a', hanzi: '你的梦想是什么？', pinyin: 'Nǐ de mèngxiǎng shì shénme?', arabic: 'ما هو حلمك وطموحك؟' },
      { speakerZh: '我', speakerAr: 'أنا', role: 'b', hanzi: '我想流利地说汉语，完成 HSK 目标。', pinyin: 'Wǒ xiǎng liúlì de shuō Hànyǔ, wánchéng HSK mùbiāo.', arabic: 'أريد التحدث بالصينية بطلاقة وإتمام أهداف HSK.' },
      { speakerZh: '朋友', speakerAr: 'الصديق', role: 'a', hanzi: '只要每天坚持，就一定会成功！', pinyin: 'Zhǐyào měitiān jiānchí, jiù yídìng huì chénggōng!', arabic: 'ما دمت تثابر كل يوم فستنجح بالتأكيد!' },
      { speakerZh: '我', speakerAr: 'أنا', role: 'b', hanzi: '谢谢你的鼓励！', pinyin: 'Xièxie nǐ de gǔlì!', arabic: 'شكرًا لتشجيعك!' },
    ],
  },
  'hsk2-d12': {
    titleAr: 'المراجعة والانطلاق نحو HSK 3',
    titleZh: '准备 HSK 3',
    settingAr: 'جلسة تقييم نهائية في نهاية HSK 2',
    culturalTipAr: 'الربط بين المراجعة اليومية (复习) والتدريب العملي (练习) هو المفتاح للانتقال السلس إلى HSK 3.',
    lines: [
      { speakerZh: '老师', speakerAr: 'الأستاذ', role: 'a', hanzi: 'HSK 2 的练习你都复习完了吗？', pinyin: 'HSK 2 de liànxí nǐ dōu fùxí wán le ma?', arabic: 'هل أنهيت مراجعة جميع تدريبات HSK 2؟' },
      { speakerZh: '学生', speakerAr: 'الطالب', role: 'b', hanzi: '都复习完了！我觉得中文很有趣。', pinyin: 'Dōu fùxí wán le! Wǒ juéde Zhōngwén hěn yǒuqù.', arabic: 'أتممت مراجعتها كلها! أرى أن الصينية ممتعة جدًا.' },
      { speakerZh: '老师', speakerAr: 'الأستاذ', role: 'a', hanzi: '太好了！下一步就可以开始 HSK 3。', pinyin: 'Tài hǎo le! Xià yíbù jiù kěyǐ kāishǐ HSK 3.', arabic: 'رائع! في الخطوة التالية يمكنك بدء HSK 3.' },
      { speakerZh: '学生', speakerAr: 'الطالب', role: 'b', hanzi: '谢谢老师，我会继续加油！', pinyin: 'Xièxie lǎoshī, wǒ huì jìxù jiāyóu!', arabic: 'شكرًا يا أستاذ، سأواصل التقدّم!' },
    ],
  },
};

function sanitizeSpeakerName(name: string): string {
  return name.replace('萨미', 'سامي');
}

function buildGrammarSlides(
  lesson: Lesson,
  officialPoints: OfficialGrammarPoint[]
): GrammarVideoSlide[] {
  const slides: GrammarVideoSlide[] = [
    {
      titleAr: `الفكرة الأساسية: ${lesson.grammarNote.titleAr}`,
      formula: lesson.grammarNote.pattern,
      explanationAr: lesson.grammarNote.explanationAr,
      exampleZh: lesson.grammarNote.examples[0]?.hanzi,
      examplePinyin: lesson.grammarNote.examples[0]?.pinyin,
      exampleAr: lesson.grammarNote.examples[0]?.arabic,
    },
  ];

  // Add official grammar point slides
  officialPoints.slice(0, 3).forEach((pt) => {
    slides.push({
      titleAr: `قاعدة رسمية #${pt.officialNo}: ${pt.titleAr}`,
      formula: pt.pattern,
      explanationAr: pt.explanationAr,
      exampleZh: pt.examples[0]?.hanzi,
      examplePinyin: pt.examples[0]?.pinyin,
      exampleAr: pt.examples[0]?.arabic,
    });
  });

  // Add common mistake warning slide
  const mistakeSource = officialPoints[0];
  if (mistakeSource) {
    slides.push({
      titleAr: 'انتبه لهذا الخطأ الشائع ❌ ← ✅',
      formula: `${mistakeSource.mistakeWrong}   ⟶   ${mistakeSource.mistakeRight}`,
      explanationAr: mistakeSource.mistakeNoteAr,
      exampleZh: mistakeSource.mistakeRight,
      examplePinyin: mistakeSource.examples[0]?.pinyin,
      exampleAr: mistakeSource.examples[0]?.arabic,
    });
  } else if (lesson.grammarNote.examples[1]) {
    slides.push({
      titleAr: 'مثال تطبيقي إضافي',
      formula: lesson.grammarNote.pattern,
      explanationAr: 'كرّر الجملة بصوت مرتفع ولاحظ موضع كل كلمة مقارنة باللغة العربية.',
      exampleZh: lesson.grammarNote.examples[1].hanzi,
      examplePinyin: lesson.grammarNote.examples[1].pinyin,
      exampleAr: lesson.grammarNote.examples[1].arabic,
    });
  }

  // Ensure at least 4 slides
  let idx = 0;
  while (slides.length < 4) {
    const ex = lesson.grammarNote.examples[idx % Math.max(1, lesson.grammarNote.examples.length)];
    slides.push({
      titleAr: slides.length === 2 ? 'طريقة البناء السريع' : 'خلاصة المراجعة قبل التدريبات',
      formula: lesson.grammarNote.pattern,
      explanationAr:
        slides.length === 2
          ? 'حافظ على ترتيب الجملة الصينية الثابت: الفاعل + (الزمان / المكان) + الفعل + المفعول به.'
          : 'الآن انتقل لتبويب «التدريبات التفاعلية» بالأسفل وثبّت القاعدة عبر 5–6 تمارين متنوعة.',
      exampleZh: ex?.hanzi,
      examplePinyin: ex?.pinyin,
      exampleAr: ex?.arabic,
    });
    idx += 1;
  }

  return slides.slice(0, 5);
}

function buildGrammarDrills(
  lesson: Lesson,
  officialPoints: OfficialGrammarPoint[],
  lessonWords: VocabWord[],
  dialogue: LessonDialogue
): GrammarDrill[] {
  const drills: GrammarDrill[] = [];
  const primaryEx = lesson.grammarNote.examples[0];
  const secondaryEx = lesson.grammarNote.examples[1] ?? primaryEx;
  const primaryOfficial = officialPoints[0];

  // 1. Multiple choice on the main grammar pattern
  if (primaryEx) {
    const distractor1 = lessonWords[1]?.example.hanzi ?? '我去学校。';
    const distractor2 = lessonWords[2]?.example.hanzi ?? '我喝热茶。';
    const baseOpts = [
      { id: 'a', label: primaryEx.hanzi, sub: primaryEx.pinyin },
      {
        id: 'b',
        label: distractor1 !== primaryEx.hanzi ? distractor1 : '我昨天买书。',
      },
      {
        id: 'c',
        label: distractor2 !== primaryEx.hanzi && distractor2 !== distractor1 ? distractor2 : '他们很好。',
      },
    ];
    drills.push({
      id: `${lesson.id}-gd1`,
      kind: 'multiple_choice',
      promptAr: `اختر الجملة التي تطبّق قاعدة «${lesson.grammarNote.titleAr}» بشكل صحيح:`,
      contextZh: lesson.grammarNote.pattern,
      options: baseOpts,
      correctOptionId: 'a',
      explanationAr: `الصواب هو «${primaryEx.hanzi}» (${primaryEx.arabic}) لأنها تتّبع الصيغة: ${lesson.grammarNote.pattern}.`,
    });
  }

  // 2. Spot the error (uses official common mistake when available!)
  if (primaryOfficial) {
    drills.push({
      id: `${lesson.id}-gd2`,
      kind: 'spot_error',
      promptAr: 'اكتشف الخطأ النحوي واختر التصحيح السليم:',
      wrongSentenceZh: primaryOfficial.mistakeWrong,
      options: [
        { id: 'a', label: primaryOfficial.mistakeRight, sub: 'الصياغة السليمة' },
        { id: 'b', label: primaryOfficial.mistakeWrong, sub: 'تبقى كما هي' },
      ],
      correctOptionId: 'a',
      explanationAr: primaryOfficial.mistakeNoteAr,
    });
  } else {
    const wrongSample = primaryEx ? `不${primaryEx.hanzi}` : '我学习不汉语。';
    const rightSample = primaryEx?.hanzi ?? '我不学习汉语。';
    drills.push({
      id: `${lesson.id}-gd2`,
      kind: 'spot_error',
      promptAr: 'أي الجملتين صحيحة نحويًا حسب ترتيب الجملة الصينية؟',
      wrongSentenceZh: wrongSample,
      options: [
        { id: 'a', label: rightSample },
        { id: 'b', label: wrongSample },
      ],
      correctOptionId: 'a',
      explanationAr: `الصواب: ${rightSample} — راجع القاعدة: ${lesson.grammarNote.explanationAr}`,
    });
  }

  // 3. Fill in the blank from a lesson word or dialogue line
  const blankTargetWord = lessonWords[0];
  if (blankTargetWord && blankTargetWord.example.hanzi.includes(blankTargetWord.hanzi)) {
    const masked = blankTargetWord.example.hanzi.replace(blankTargetWord.hanzi, '（___）');
    const d1 = lessonWords[1] ?? { hanzi: '好', pinyin: 'hǎo' };
    const d2 = lessonWords[2] ?? { hanzi: '去', pinyin: 'qù' };
    drills.push({
      id: `${lesson.id}-gd3`,
      kind: 'fill_blank',
      promptAr: `أكمل الفراغ بالكلمة المناسبة (المعنى: ${blankTargetWord.example.arabic}):`,
      contextZh: masked,
      options: [
        { id: 'a', label: blankTargetWord.hanzi, sub: blankTargetWord.pinyin },
        { id: 'b', label: d1.hanzi, sub: d1.pinyin },
        { id: 'c', label: d2.hanzi, sub: d2.pinyin },
      ],
      correctOptionId: 'a',
      explanationAr: `الكلمة المطلوبة هي «${blankTargetWord.hanzi}» (${blankTargetWord.arabic}). الجملة الكاملة: ${blankTargetWord.example.hanzi}`,
    });
  }

  // 4. Transform drill (second official point or dialogue comprehension)
  const secondOfficial = officialPoints[1];
  if (secondOfficial) {
    drills.push({
      id: `${lesson.id}-gd4`,
      kind: 'transform',
      promptAr: `صحّح التركيب التالي طبقًا لقاعدة «${secondOfficial.titleAr}»:`,
      wrongSentenceZh: secondOfficial.mistakeWrong,
      options: [
        { id: 'a', label: secondOfficial.mistakeRight },
        { id: 'b', label: secondOfficial.mistakeWrong },
      ],
      correctOptionId: 'a',
      explanationAr: secondOfficial.mistakeNoteAr,
    });
  } else if (secondaryEx) {
    drills.push({
      id: `${lesson.id}-gd4`,
      kind: 'transform',
      promptAr: `اختر الترجمة الصينية الأدق للجملة: «${secondaryEx.arabic}»`,
      options: [
        { id: 'a', label: secondaryEx.hanzi, sub: secondaryEx.pinyin },
        { id: 'b', label: dialogue.lines[0]?.hanzi ?? '你好！' },
        { id: 'c', label: dialogue.lines[dialogue.lines.length - 1]?.hanzi ?? '再见！' },
      ],
      correctOptionId: 'a',
      explanationAr: `المعنى المطابق هو «${secondaryEx.hanzi}» (${secondaryEx.pinyin}).`,
    });
  }

  // 5. Order build drill (interactive sentence tile builder)
  const sbSource = lesson.exercises.find((e) => e.type === 'sentence_builder' && e.tiles && e.correctOrder);
  if (sbSource && sbSource.tiles && sbSource.correctOrder) {
    drills.push({
      id: `${lesson.id}-gd5`,
      kind: 'order_build',
      promptAr: sbSource.promptAr,
      tiles: sbSource.tiles,
      correctOrder: sbSource.correctOrder,
      explanationAr: sbSource.explanationAr,
    });
  } else {
    // Build a deterministic tile drill from the lesson's main example
    const tokens = (primaryEx?.hanzi ?? '我是学生。')
      .replace(/[。！？，、!.?]/g, '')
      .match(/[\u4e00-\u9fff]{1,2}/g) ?? ['我', '是', '学生'];
    const safeOrder = tokens.slice(0, 5);
    const rotated = safeOrder.length > 2 ? [...safeOrder.slice(1), safeOrder[0]] : safeOrder;
    drills.push({
      id: `${lesson.id}-gd5`,
      kind: 'order_build',
      promptAr: `رتّب البطاقات لتكوين الجملة الصحيحة (${primaryEx?.arabic ?? 'أنا طالب'}):`,
      tiles: rotated,
      correctOrder: safeOrder,
      explanationAr: `الترتيب الصحيح هو: ${safeOrder.join('')} — ${lesson.grammarNote.pattern}.`,
    });
  }

  // 6. Optional 6th drill from 3rd official point or extra vocabulary check
  const thirdOfficial = officialPoints[2];
  if (thirdOfficial) {
    drills.push({
      id: `${lesson.id}-gd6`,
      kind: 'multiple_choice',
      promptAr: `تطبيق إضافي على قاعدة «${thirdOfficial.titleAr}»: اختر المثال الصحيح`,
      options: [
        { id: 'a', label: thirdOfficial.examples[0]?.hanzi ?? thirdOfficial.mistakeRight },
        { id: 'b', label: thirdOfficial.mistakeWrong },
      ],
      correctOptionId: 'a',
      explanationAr: thirdOfficial.mistakeNoteAr,
    });
  } else if (lessonWords[3]) {
    const w = lessonWords[3];
    const d1 = lessonWords[0] ?? w;
    const d2 = lessonWords[1] ?? w;
    drills.push({
      id: `${lesson.id}-gd6`,
      kind: 'multiple_choice',
      promptAr: `ما معنى «${w.hanzi}» (${w.pinyin}) عند استخدامها في جملة الدرس؟`,
      contextZh: w.example.hanzi,
      options: [
        { id: 'a', label: w.arabic },
        { id: 'b', label: d1.arabic !== w.arabic ? d1.arabic : 'مختلف' },
        { id: 'c', label: d2.arabic !== w.arabic ? d2.arabic : 'غير ذلك' },
      ],
      correctOptionId: 'a',
      explanationAr: `${w.hanzi} تعني «${w.arabic}» ومثالها: ${w.example.hanzi}`,
    });
  }

  // Deterministically rotate answer positions for MCQs so answer isn't always 'a'
  return drills.map((drill, idx) => {
    if (!drill.options || drill.options.length < 2 || !drill.correctOptionId) return drill;
    const shift = (idx + lesson.order) % drill.options.length;
    if (shift === 0) return drill;
    const correctObj = drill.options.find((o) => o.id === drill.correctOptionId);
    const rotated = [
      ...drill.options.slice(shift),
      ...drill.options.slice(0, shift),
    ].map((opt, i) => ({
      ...opt,
      id: String.fromCharCode(97 + i),
    }));
    const newCorrectIdx = drill.options.findIndex((o) => o.id === correctObj?.id);
    const shiftedIdx = (newCorrectIdx - shift + drill.options.length) % drill.options.length;
    return {
      ...drill,
      options: rotated,
      correctOptionId: String.fromCharCode(97 + shiftedIdx),
    };
  });
}

function buildComprehensiveExam(
  lesson: Lesson,
  lessonWords: VocabWord[],
  officialPoints: OfficialGrammarPoint[],
  dialogue: LessonDialogue
): LessonExercise[] {
  const existing = [...lesson.exercises];
  const seenIds = new Set(existing.map((e) => e.id));
  const exam: LessonExercise[] = [...existing];

  const pushUnique = (ex: LessonExercise) => {
    if (seenIds.has(ex.id)) return;
    seenIds.add(ex.id);
    exam.push(ex);
  };

  // Helper to pick distinct distractors deterministically
  const getWordOptions = (target: VocabWord, seed: number) => {
    const pool = lessonWords.filter((w) => w.id !== target.id && w.arabic !== target.arabic);
    const d1 = pool[seed % Math.max(1, pool.length)] ?? target;
    const d2 = pool[(seed + 1) % Math.max(1, pool.length)] ?? target;
    const d3 = pool[(seed + 2) % Math.max(1, pool.length)] ?? target;
    const raw = [
      { key: 'ok', label: target.arabic },
      { key: 'd1', label: d1.arabic },
      { key: 'd2', label: d2.arabic !== d1.arabic ? d2.arabic : 'الصباح الباكر' },
      { key: 'd3', label: d3.arabic !== d1.arabic && d3.arabic !== d2.arabic ? d3.arabic : 'طريق السفر' },
    ];
    const rot = seed % raw.length;
    const ordered = [...raw.slice(rot), ...raw.slice(0, rot)];
    const options = ordered.map((item, i) => ({ id: String.fromCharCode(97 + i), label: item.label }));
    const correctOptionId = String.fromCharCode(97 + ordered.findIndex((item) => item.key === 'ok'));
    return { options, correctOptionId };
  };

  // Ensure listen_choice
  if (!exam.some((e) => e.type === 'listen_choice') && lessonWords[0]) {
    const w = lessonWords[0];
    const { options, correctOptionId } = getWordOptions(w, 1);
    pushUnique({
      id: `${lesson.id}-ex-listen`,
      type: 'listen_choice',
      promptAr: 'استمع إلى الكلمة الصينية واختر معناها العربي الصحيح:',
      audioText: w.hanzi,
      options,
      correctOptionId,
      explanationAr: `الكلمة المنطوقة هي ${w.hanzi} (${w.pinyin}) ومعناها «${w.arabic}».`,
    });
  }

  // Ensure grammar_choice
  if (!exam.some((e) => e.type === 'grammar_choice')) {
    const pt = officialPoints[0];
    if (pt) {
      pushUnique({
        id: `${lesson.id}-ex-grammar`,
        type: 'grammar_choice',
        promptAr: `اختبار القواعد: أي جملة صحيحة وفق قاعدة «${pt.titleAr}»؟`,
        options: [
          { id: 'a', label: pt.mistakeWrong },
          { id: 'b', label: pt.mistakeRight, sub: pt.examples[0]?.pinyin },
        ],
        correctOptionId: 'b',
        explanationAr: pt.mistakeNoteAr,
      });
    } else if (lesson.grammarNote.examples[0]) {
      pushUnique({
        id: `${lesson.id}-ex-grammar`,
        type: 'grammar_choice',
        promptAr: `اختر الجملة التي تطبق القاعدة: ${lesson.grammarNote.pattern}`,
        options: [
          { id: 'a', label: lesson.grammarNote.examples[0].hanzi, sub: lesson.grammarNote.examples[0].pinyin },
          { id: 'b', label: '我昨天去明天。' },
        ],
        correctOptionId: 'a',
        explanationAr: lesson.grammarNote.explanationAr,
      });
    }
  }

  // Ensure reading_choice using the lesson's dialogue!
  if (!exam.some((e) => e.type === 'reading_choice') && dialogue.lines.length >= 2) {
    const l0 = dialogue.lines[0];
    const l1 = dialogue.lines[1];
    pushUnique({
      id: `${lesson.id}-ex-reading`,
      type: 'reading_choice',
      promptAr: `اقرأ مقطع الحوار وأجب: ما المقصود برد المتحدث الثاني (${sanitizeSpeakerName(l1.speakerAr)})؟`,
      passageZh: `${l0.hanzi}\n${l1.hanzi}`,
      pinyinHint: `${l0.pinyin} / ${l1.pinyin}`,
      options: [
        { id: 'a', label: l1.arabic },
        { id: 'b', label: l0.arabic },
        { id: 'c', label: 'رفض الحديث والانصراف مباشرة' },
      ],
      correctOptionId: 'a',
      explanationAr: `ترجمة رد ${sanitizeSpeakerName(l1.speakerAr)}: «${l1.arabic}».`,
    });
  }

  // Ensure tone_pick
  if (!exam.some((e) => e.type === 'tone_pick') && lessonWords[0]) {
    const w = lessonWords.find((item) => item.tones[0] >= 1 && item.tones[0] <= 4) ?? lessonWords[0];
    const t = w.tones[0] === 5 ? 1 : w.tones[0];
    pushUnique({
      id: `${lesson.id}-ex-tone`,
      type: 'tone_pick',
      promptAr: `استمع إلى المقطع الأول في «${w.hanzi}» (${w.pinyin}) وحدّد نوع نغمته:`,
      audioText: w.hanzi,
      options: [
        { id: '1', label: 'النغمة الأولى (مستوية عالية ā)' },
        { id: '2', label: 'النغمة الثانية (صاعدة á)' },
        { id: '3', label: 'النغمة الثالثة (هابطة صاعدة ǎ)' },
        { id: '4', label: 'النغمة الرابعة (هابطة حادة à)' },
      ],
      correctOptionId: String(t),
      explanationAr: `المقطع الأول في «${w.hanzi}» يحمل النغمة رقم ${t} (${w.pinyin}).`,
    });
  }

  // Ensure sentence_builder
  if (!exam.some((e) => e.type === 'sentence_builder')) {
    const exText = (lesson.grammarNote.examples[0]?.hanzi ?? dialogue.lines[0]?.hanzi ?? '我是学生')
      .replace(/[。！？，、!.?]/g, '');
    const tokens = exText.match(/[\u4e00-\u9fff]{1,2}/g) ?? ['我', '是', '学生'];
    const order = tokens.slice(0, 5);
    const tiles = order.length > 2 ? [...order.slice(1), order[0]] : order;
    pushUnique({
      id: `${lesson.id}-ex-sb`,
      type: 'sentence_builder',
      promptAr: `رتّب البطاقات لتكوين الجملة: «${lesson.grammarNote.examples[0]?.arabic ?? dialogue.lines[0]?.arabic ?? 'أنا طالب'}»`,
      tiles,
      correctOrder: order,
      explanationAr: `الجملة الصحيحة: ${order.join('')}.`,
    });
  }

  // Ensure stroke_check (MUST exist in CHARACTER_BY_CHAR / public/hanzi-data/)
  if (!exam.some((e) => e.type === 'stroke_check')) {
    const candidateChar =
      lessonWords
        .flatMap((w) => Array.from(w.hanzi))
        .find((ch) => /[\u4e00-\u9fff]/.test(ch) && Boolean(CHARACTER_BY_CHAR[ch])) ?? '好';
    const meta = CHARACTER_BY_CHAR[candidateChar];
    pushUnique({
      id: `${lesson.id}-ex-stroke`,
      type: 'stroke_check',
      promptAr: `اختبار الكتابة بالحركات: ارسم الرمز «${candidateChar}» (${meta?.arabic.split('/')[0] ?? 'رمز أساسي'}) بالترتيب الصحيح`,
      targetChar: candidateChar,
      explanationAr: meta?.mnemonicAr ?? 'اتبع القاعدة الذهبية: من الأعلى إلى الأسفل، ومن اليسار إلى اليمين.',
    });
  }

  // Pad deterministically up to 10 questions covering vocabulary, listening, reading & grammar
  let cursor = 0;
  while (exam.length < 10 && lessonWords.length > 0) {
    const w = lessonWords[(cursor * 2 + 1) % lessonWords.length];
    const mode = cursor % 3;
    if (mode === 0) {
      const { options, correctOptionId } = getWordOptions(w, cursor + 3);
      pushUnique({
        id: `${lesson.id}-ex-pad-mean-${cursor}`,
        type: 'meaning_match',
        promptAr: `ما المعنى العربي الصحيح للكلمة «${w.hanzi}»؟`,
        pinyinHint: w.pinyin,
        options,
        correctOptionId,
        explanationAr: `${w.hanzi} (${w.pinyin}) = ${w.arabic}. مثال: ${w.example.hanzi}`,
      });
    } else if (mode === 1) {
      const { options, correctOptionId } = getWordOptions(w, cursor + 5);
      pushUnique({
        id: `${lesson.id}-ex-pad-list-${cursor}`,
        type: 'listen_choice',
        promptAr: 'استمع للجملة أو الكلمة التالية وحدد المعنى الأقرب:',
        audioText: w.example.hanzi,
        options: options.map((o) =>
          o.id === correctOptionId ? { ...o, label: w.example.arabic } : o
        ),
        correctOptionId,
        explanationAr: `النص المنطوق: ${w.example.hanzi} — ${w.example.arabic}`,
      });
    } else {
      const pt = officialPoints[cursor % Math.max(1, officialPoints.length)];
      if (pt) {
        pushUnique({
          id: `${lesson.id}-ex-pad-gram-${cursor}`,
          type: 'grammar_choice',
          promptAr: `مراجعة سريعة لقواعد الدرس: اختر الاستخدام الصحيح (${pt.titleAr})`,
          options: [
            { id: 'a', label: pt.examples[0]?.hanzi ?? pt.mistakeRight, sub: pt.examples[0]?.pinyin },
            { id: 'b', label: pt.mistakeWrong },
          ],
          correctOptionId: 'a',
          explanationAr: pt.mistakeNoteAr,
        });
      } else {
        const { options, correctOptionId } = getWordOptions(w, cursor + 7);
        pushUnique({
          id: `${lesson.id}-ex-pad-alt-${cursor}`,
          type: 'meaning_match',
          promptAr: `اختر معنى الكلمة «${w.hanzi}» في السياق اليومي:`,
          options,
          correctOptionId,
          explanationAr: `${w.hanzi} (${w.pinyin}) تعني «${w.arabic}».`,
        });
      }
    }
    cursor += 1;
    if (cursor > 20) break;
  }

  return exam;
}

export function enrichLesson(
  lesson: Lesson,
  vocabById: Record<string, VocabWord>
): Lesson {
  const lessonWords = lesson.wordIds.map((id) => vocabById[id]).filter(Boolean);
  const officialPoints =
    lesson.hskLevel === 1 || !lesson.hskLevel
      ? HSK1_OFFICIAL_GRAMMAR.filter((g) => g.lessonId === lesson.id)
      : [];

  const videoKey = LESSON_VIDEO_KEY[lesson.id] ?? (lesson.hskLevel === 2 ? 'amr2' : 'amr1');
  const verifiedVideo = VERIFIED_ARABIC_VIDEOS[videoKey];
  const rawDialogue = LESSON_DIALOGUES[lesson.id] ?? LESSON_DIALOGUES['u1-l1'];
  const dialogue: LessonDialogue = {
    ...rawDialogue,
    lines: rawDialogue.lines.map((l) => ({
      ...l,
      speakerAr: sanitizeSpeakerName(l.speakerAr),
    })),
  };

  const slides = buildGrammarSlides(lesson, officialPoints);
  const grammarVideo: GrammarVideoConfig = {
    ...verifiedVideo,
    slides,
  };

  const grammarDrills = buildGrammarDrills(lesson, officialPoints, lessonWords, dialogue);
  const exercises = buildComprehensiveExam(lesson, lessonWords, officialPoints, dialogue);

  const primaryOfficial = officialPoints[0];
  return {
    ...lesson,
    grammarNote: {
      ...lesson.grammarNote,
      officialNos: officialPoints.map((g) => g.officialNo),
      mistakeWrong: lesson.grammarNote.mistakeWrong ?? primaryOfficial?.mistakeWrong,
      mistakeRight: lesson.grammarNote.mistakeRight ?? primaryOfficial?.mistakeRight,
      mistakeNoteAr: lesson.grammarNote.mistakeNoteAr ?? primaryOfficial?.mistakeNoteAr,
    },
    grammarVideo,
    grammarDrills,
    dialogue,
    exercises,
  };
}
