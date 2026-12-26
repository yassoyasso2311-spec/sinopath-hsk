import type { ToneNumber } from '@/types/learning';

export interface PinyinSyllable {
  base: string;
  initial: string;
  final: string;
  sampleChar: string;
  sampleAr: string;
  hintAr: string;
}

export const TONE_META: Record<
  ToneNumber,
  {
    nameAr: string;
    contour: string;
    markDesc: string;
    color: string;
    bgClass: string;
    textClass: string;
    svgPath: string;
    descAr: string;
  }
> = {
  1: {
    nameAr: 'النغمة الأولى (عالية ومستوية)',
    contour: '55',
    markDesc: 'ā',
    color: '#C83E2B',
    bgClass: 'bg-[#C83E2B]/10',
    textClass: 'text-[#C83E2B]',
    svgPath: 'M 10 22 L 90 22',
    descAr: 'ابدأ بصوت عالٍ ومستقر بدون صعود أو هبوط، مثل نغمة موسيقية ممتدة.',
  },
  2: {
    nameAr: 'النغمة الثانية (صاعدة)',
    contour: '35',
    markDesc: 'á',
    color: '#15803D',
    bgClass: 'bg-[#15803D]/10',
    textClass: 'text-[#15803D]',
    svgPath: 'M 10 62 Q 50 48 90 18',
    descAr: 'اصعد بالصوت من المنتصف للأعلى، مثل قولك في العربية: هاه؟ (مستفهماً).',
  },
  3: {
    nameAr: 'النغمة الثالثة (منخفضة متموجة)',
    contour: '214',
    markDesc: 'ǎ',
    color: '#1D4ED8',
    bgClass: 'bg-[#1D4ED8]/10',
    textClass: 'text-[#1D4ED8]',
    svgPath: 'M 10 56 Q 38 92 90 36',
    descAr: 'انزل بالصوت إلى أعمق نقطة لديك ثم اصعد قليلاً بهدوء.',
  },
  4: {
    nameAr: 'النغمة الرابعة (هابطة حادة)',
    contour: '51',
    markDesc: 'à',
    color: '#7E22CE',
    bgClass: 'bg-[#7E22CE]/10',
    textClass: 'text-[#7E22CE]',
    svgPath: 'M 10 18 L 90 82',
    descAr: 'اهبط بالصوت بسرعة وحزم من الأعلى للأسفل، مثل نبرة الأمر: لا! أو توقّف!',
  },
  5: {
    nameAr: 'النغمة المحايدة (خفيفة قصيرة)',
    contour: '0',
    markDesc: 'a',
    color: '#78716C',
    bgClass: 'bg-[#78716C]/10',
    textClass: 'text-[#78716C]',
    svgPath: 'M 38 52 A 6 6 0 1 0 50 52 A 6 6 0 1 0 38 52',
    descAr: 'خفيفة وسريعة جداً بلا تشديد، كما في المقطع الثاني من 妈妈 و谢谢.',
  },
};

const TONE_VOWELS: Record<string, [string, string, string, string]> = {
  a: ['ā', 'á', 'ǎ', 'à'],
  o: ['ō', 'ó', 'ǒ', 'ò'],
  e: ['ē', 'é', 'ě', 'è'],
  i: ['ī', 'í', 'ǐ', 'ì'],
  u: ['ū', 'ú', 'ǔ', 'ù'],
  v: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
  ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
};

export function applyToneMark(base: string, tone: ToneNumber): string {
  const normalized = base.replace('v', 'ü');
  if (tone === 5) return normalized;
  const idx = tone - 1;
  if (normalized.includes('a')) return normalized.replace('a', TONE_VOWELS.a[idx]);
  if (normalized.includes('e')) return normalized.replace('e', TONE_VOWELS.e[idx]);
  if (normalized.includes('ou')) return normalized.replace('o', TONE_VOWELS.o[idx]);
  const vowels = ['i', 'u', 'ü', 'o'];
  for (let i = normalized.length - 1; i >= 0; i -= 1) {
    const ch = normalized[i];
    if (vowels.includes(ch)) {
      return normalized.slice(0, i) + TONE_VOWELS[ch][idx] + normalized.slice(i + 1);
    }
  }
  return normalized;
}

export const PINYIN_INITIALS = [
  'b', 'p', 'm', 'f', 'd', 't', 'n', 'l',
  'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch',
  'sh', 'r', 'z', 'c', 's', 'y', 'w',
];

export const PINYIN_FINALS = [
  'a', 'o', 'e', 'i', 'u', 'ü', 'ai', 'ei', 'ao', 'ou', 'an', 'en', 'ang', 'eng', 'ong', 'ian', 'iao', 'uo',
];

export const PINYIN_SYLLABLES: PinyinSyllable[] = [
  { base: 'ba', initial: 'b', final: 'a', sampleChar: '八', sampleAr: 'ثمانية', hintAr: 'باء غير مهموسة بدون نفخة هواء (أقرب لـ p غير منفوخة)' },
  { base: 'pa', initial: 'p', final: 'a', sampleChar: '怕', sampleAr: 'يخاف', hintAr: 'باء إنجليزية مع نفخة هواء واضحة جداً' },
  { base: 'ma', initial: 'm', final: 'a', sampleChar: '妈', sampleAr: 'أم', hintAr: 'مثل الميم العربية تماماً' },
  { base: 'fa', initial: 'f', final: 'a', sampleChar: '发', sampleAr: 'يرسل', hintAr: 'مثل الفاء العربية' },
  { base: 'da', initial: 'd', final: 'a', sampleChar: '大', sampleAr: 'كبير', hintAr: 'تاء/دال غير منفوخة ناعمة' },
  { base: 'ta', initial: 't', final: 'a', sampleChar: '他', sampleAr: 'هو', hintAr: 'تاء مع نفخة هواء واضحة' },
  { base: 'na', initial: 'n', final: 'a', sampleChar: '那', sampleAr: 'ذلك', hintAr: 'مثل النون العربية' },
  { base: 'la', initial: 'l', final: 'a', sampleChar: '拉', sampleAr: 'يسحب', hintAr: 'مثل اللام العربية' },
  { base: 'ga', initial: 'g', final: 'a', sampleChar: '哥', sampleAr: 'أخ', hintAr: 'كاف/جيم قاهرية خفيفة بلا هواء' },
  { base: 'ka', initial: 'k', final: 'a', sampleChar: '卡', sampleAr: 'بطاقة', hintAr: 'كاف مع دفعة هواء قوية' },
  { base: 'ha', initial: 'h', final: 'a', sampleChar: '哈', sampleAr: 'ها', hintAr: 'بين الهاء والخاء الخفيفة' },
  { base: 'ji', initial: 'j', final: 'i', sampleChar: '鸡', sampleAr: 'دجاجة', hintAr: 'جيم أمامية ناعمة وطرف اللسان خلف الأسنان السفلية' },
  { base: 'qi', initial: 'q', final: 'i', sampleChar: '七', sampleAr: 'سبعة', hintAr: 'تش (ch) أمامية خفيفة مع هواء وابتسامة' },
  { base: 'xi', initial: 'x', final: 'i', sampleChar: '西', sampleAr: 'غرب', hintAr: 'شين أمامية رقيقة جداً كالهمس' },
  { base: 'zhi', initial: 'zh', final: 'i', sampleChar: '知', sampleAr: 'يعرف', hintAr: 'جيم/تش مع ثني طرف اللسان للأعلى نحو سقف الحلق' },
  { base: 'chi', initial: 'ch', final: 'i', sampleChar: '吃', sampleAr: 'يأكل', hintAr: 'تش مع ثني اللسان للأعلى ونفخة هواء' },
  { base: 'shi', initial: 'sh', final: 'i', sampleChar: '是', sampleAr: 'يكون', hintAr: 'شين مفخمة بلسان مرفوع للخلف قليلاً' },
  { base: 'ri', initial: 'r', final: 'i', sampleChar: '日', sampleAr: 'يوم/شمس', hintAr: 'مزيج بين الراء الإنجليزية والـ ج المصرية مع رفع اللسان' },
  { base: 'zi', initial: 'z', final: 'i', sampleChar: '字', sampleAr: 'رمز', hintAr: 'تشبه (دز) سريعة وناعمة خلف الأسنان' },
  { base: 'ci', initial: 'c', final: 'i', sampleChar: '词', sampleAr: 'كلمة', hintAr: 'تشبه (تس) مع نفخة هواء قوية' },
  { base: 'si', initial: 's', final: 'i', sampleChar: '四', sampleAr: 'أربعة', hintAr: 'سين عربية صافية' },
  { base: 'ni', initial: 'n', final: 'i', sampleChar: '你', sampleAr: 'أنت', hintAr: 'ني خفيفة' },
  { base: 'li', initial: 'l', final: 'i', sampleChar: '里', sampleAr: 'داخل', hintAr: 'لي واضحة' },
  { base: 'nü', initial: 'n', final: 'ü', sampleChar: '女', sampleAr: 'امرأة', hintAr: 'انطق "ي" طويلة مع ضم الشفتين كأنك تقول "و"' },
  { base: 'lü', initial: 'l', final: 'ü', sampleChar: '绿', sampleAr: 'أخضر', hintAr: 'نطق (لي) مع تدوير الشفتين بقوة' },
  { base: 'hao', initial: 'h', final: 'ao', sampleChar: '好', sampleAr: 'جيد', hintAr: 'هاو متصلة' },
  { base: 'shui', initial: 'sh', final: 'u', sampleChar: '水', sampleAr: 'ماء', hintAr: 'شوي بنغمة ثالثة عميقة' },
  { base: 'wo', initial: 'w', final: 'o', sampleChar: '我', sampleAr: 'أنا', hintAr: 'ووه دافئة مع تدوير الشفتين' },
  { base: 'yi', initial: 'y', final: 'i', sampleChar: '一', sampleAr: 'واحد', hintAr: 'يي ممدودة' },
  { base: 'he', initial: 'h', final: 'e', sampleChar: '喝', sampleAr: 'يشرب', hintAr: 'حرف e الصيني يشبه فتحة عميقة خفيفة بين الألف والضمة' },
  { base: 'de', initial: 'd', final: 'e', sampleChar: '的', sampleAr: 'أداة ملكية', hintAr: 'دَه سريعة وخفيفة' },
  { base: 'zhong', initial: 'zh', final: 'ong', sampleChar: '中', sampleAr: 'وسط', hintAr: 'جونغ مفخمة من الأنف' },
  { base: 'guo', initial: 'g', final: 'uo', sampleChar: '国', sampleAr: 'بلد', hintAr: 'غُووه سريعة' },
  { base: 'qian', initial: 'q', final: 'ian', sampleChar: '钱', sampleAr: 'مال', hintAr: 'تشيان مع هواء' },
  { base: 'xiao', initial: 'x', final: 'iao', sampleChar: '小', sampleAr: 'صغير', hintAr: 'شياو ناعمة' },
  { base: 'jiao', initial: 'j', final: 'iao', sampleChar: '叫', sampleAr: 'يُدعى', hintAr: 'جياو واضحة' },
  { base: 'tian', initial: 't', final: 'ian', sampleChar: '天', sampleAr: 'يوم/سماء', hintAr: 'تيان بنفخة هواء' },
  { base: 'men', initial: 'm', final: 'en', sampleChar: '门', sampleAr: 'باب', hintAr: 'مَن بإمالة خفيفة' },
  { base: 'ren', initial: 'r', final: 'en', sampleChar: '人', sampleAr: 'إنسان', hintAr: 'رَن بلسان ملتف للخلف' },
  { base: 'shu', initial: 'sh', final: 'u', sampleChar: '书', sampleAr: 'كتاب', hintAr: 'شو بلسان مرفوع' },
  { base: 'cha', initial: 'ch', final: 'a', sampleChar: '茶', sampleAr: 'شاي', hintAr: 'تشا بنفخة هواء — ومنها جاءت كلمة شاي في العالم!' },
  { base: 'bai', initial: 'b', final: 'ai', sampleChar: '百', sampleAr: 'مئة', hintAr: 'باي بدون هواء' },
  { base: 'lai', initial: 'l', final: 'ai', sampleChar: '来', sampleAr: 'يأتي', hintAr: 'لاي' },
  { base: 'mei', initial: 'm', final: 'ei', sampleChar: '没', sampleAr: 'لا يوجد', hintAr: 'مي ممدودة' },
  { base: 'bei', initial: 'b', final: 'ei', sampleChar: '杯', sampleAr: 'كوب', hintAr: 'بي بدون هواء' },
  { base: 'mang', initial: 'm', final: 'ang', sampleChar: '忙', sampleAr: 'مشغول', hintAr: 'مانغ مفخمة' },
  { base: 'peng', initial: 'p', final: 'eng', sampleChar: '朋', sampleAr: 'صديق', hintAr: 'بنغ مع نفخة هواء' },
  { base: 'you', initial: 'y', final: 'ou', sampleChar: '有', sampleAr: 'يملك', hintAr: 'يوو' },
  { base: 'dou', initial: 'd', final: 'ou', sampleChar: '都', sampleAr: 'جميعاً', hintAr: 'دوو' },
  { base: 'san', initial: 's', final: 'an', sampleChar: '三', sampleAr: 'ثلاثة', hintAr: 'سان صافية' },
  { base: 'kan', initial: 'k', final: 'an', sampleChar: '看', sampleAr: 'يرى', hintAr: 'كان بنفخة هواء' },
  { base: 'fan', initial: 'f', final: 'an', sampleChar: '饭', sampleAr: 'طعام', hintAr: 'فان' },
  { base: 'wan', initial: 'w', final: 'an', sampleChar: '晚', sampleAr: 'مساء', hintAr: 'وان' },
  { base: 'leng', initial: 'l', final: 'eng', sampleChar: '冷', sampleAr: 'بارد', hintAr: 'لنغ' },
  { base: 'zhe', initial: 'zh', final: 'e', sampleChar: '这', sampleAr: 'هذا', hintAr: 'جه مفخمة' },
  { base: 're', initial: 'r', final: 'e', sampleChar: '热', sampleAr: 'حار', hintAr: 'ره بلسان مرفوع' },
];

export const ARABIC_PRONUNCIATION_COACH = [
  {
    id: 'b-p',
    pair: 'b / p · d / t · g / k',
    titleAr: 'سر الهواء في الصينية (Aspiration)',
    tipAr: 'الفرق في الصينية ليس بين (مجهور/مهموس) مثل العربية، بل بين (بدون نفخة هواء) و(بنفخة هواء قوية)! ضع ورقة أمام فمك: لا تتحرك مع b, d, g وتطير مع p, t, k.',
    exampleA: { zh: '八', py: 'bā', ar: 'ثمانية (بلا هواء)' },
    exampleB: { zh: '怕', py: 'pà', ar: 'يخاف (بهواء قوي)' },
  },
  {
    id: 'zh-ch-sh',
    pair: 'zh / ch / sh',
    titleAr: 'الأصوات الملتفة للخلف (Retroflex)',
    tipAr: 'اثنِ طرف لسانك بلطف للأعلى نحو منتصف سقف الحلق (بدون ملامسة الأسنان). هذه الأصوات تمنحك لكنة بكين الأصيلة!',
    exampleA: { zh: '吃', py: 'chī', ar: 'يأكل (ch)' },
    exampleB: { zh: '是', py: 'shì', ar: 'يكون (sh)' },
  },
  {
    id: 'j-q-x',
    pair: 'j / q / x',
    titleAr: 'الأصوات الأمامية المبتسمة',
    tipAr: 'اجعل شفتيك في وضع ابتسامة خفيفة وأبقِ طرف لسانك ملامساً لخلف الأسنان السفلية! تختلف تماماً عن zh/ch/sh في المخرج والصوت.',
    exampleA: { zh: '七', py: 'qī', ar: 'سبعة (q)' },
    exampleB: { zh: '西', py: 'xī', ar: 'غرب (x)' },
  },
  {
    id: 'z-c-s',
    pair: 'z / c / s',
    titleAr: 'الأصوات السنية الحادة',
    tipAr: 'انطقها خلف الأسنان الأمامية مباشرة: z تشبه د+ز سريعة بلا هواء، و c تشبه ت+س مع دفعة هواء قوية، و s مثل السين العربية.',
    exampleA: { zh: '字', py: 'zì', ar: 'رمز (z)' },
    exampleB: { zh: '四', py: 'sì', ar: 'أربعة (s)' },
  },
  {
    id: 'u-umlaut',
    pair: 'u / ü',
    titleAr: 'الصوت المضموم السحري (ü)',
    tipAr: 'لا يوجد نظير مباشر له في الفصحى لكنه سهل جداً: قل "إي" طويلة، ثم حافظ على موضع لسانك وضم شفتيك كأنك تُصفّر!',
    exampleA: { zh: '女', py: 'nǚ', ar: 'امرأة (ü)' },
    exampleB: { zh: '书', py: 'shū', ar: 'كتاب (u)' },
  },
  {
    id: 'r-sound',
    pair: 'r',
    titleAr: 'الراء الصينية الناعمة',
    tipAr: 'لا تُكرر الراء مثل العربية! ارفع طرف اللسان نحو سقف الحلق كما في sh وأضف صوت اهتزاز حنجري لطيف.',
    exampleA: { zh: '人', py: 'rén', ar: 'شخص' },
    exampleB: { zh: '热', py: 'rè', ar: 'حار' },
  },
];

export interface ToneQuizItem {
  id: string;
  zh: string;
  pinyin: string;
  meaningAr: string;
  tones: ToneNumber[];
  options: string[];
  answer: string;
}

export const TONE_PAIR_QUIZ: ToneQuizItem[] = [
  { id: 'tp1', zh: '中国', pinyin: 'Zhōngguó', meaningAr: 'الصين', tones: [1, 2], options: ['1 + 2', '1 + 4', '2 + 3', '3 + 1'], answer: '1 + 2' },
  { id: 'tp2', zh: '老师', pinyin: 'lǎoshī', meaningAr: 'أستاذ', tones: [3, 1], options: ['2 + 1', '3 + 1', '4 + 1', '1 + 3'], answer: '3 + 1' },
  { id: 'tp3', zh: '明天', pinyin: 'míngtiān', meaningAr: 'غداً', tones: [2, 1], options: ['1 + 1', '2 + 1', '3 + 1', '4 + 2'], answer: '2 + 1' },
  { id: 'tp4', zh: '再见', pinyin: 'zàijiàn', meaningAr: 'إلى اللقاء', tones: [4, 4], options: ['4 + 4', '2 + 4', '3 + 4', '1 + 4'], answer: '4 + 4' },
  { id: 'tp5', zh: '今天', pinyin: 'jīntiān', meaningAr: 'اليوم', tones: [1, 1], options: ['1 + 1', '2 + 1', '1 + 4', '3 + 2'], answer: '1 + 1' },
  { id: 'tp6', zh: '学校', pinyin: 'xuéxiào', meaningAr: 'مدرسة', tones: [2, 4], options: ['1 + 4', '2 + 4', '3 + 4', '2 + 2'], answer: '2 + 4' },
  { id: 'tp7', zh: '牛奶', pinyin: 'niúnǎi', meaningAr: 'حليب', tones: [2, 3], options: ['2 + 3', '1 + 3', '4 + 3', '2 + 1'], answer: '2 + 3' },
  { id: 'tp8', zh: '好吃', pinyin: 'hǎochī', meaningAr: 'لذيذ', tones: [3, 1], options: ['3 + 1', '2 + 1', '4 + 1', '1 + 2'], answer: '3 + 1' },
  { id: 'tp9', zh: '苹果', pinyin: 'píngguǒ', meaningAr: 'تفاحة', tones: [2, 3], options: ['2 + 3', '3 + 2', '1 + 3', '4 + 3'], answer: '2 + 3' },
  { id: 'tp10', zh: '汉字', pinyin: 'Hànzì', meaningAr: 'رمز صيني', tones: [4, 4], options: ['4 + 4', '3 + 4', '1 + 4', '2 + 4'], answer: '4 + 4' },
  { id: 'tp11', zh: '妈', pinyin: 'mā', meaningAr: 'أم', tones: [1], options: ['النغمة 1', 'النغمة 2', 'النغمة 3', 'النغمة 4'], answer: 'النغمة 1' },
  { id: 'tp12', zh: '麻', pinyin: 'má', meaningAr: 'مخدّر / قنب', tones: [2], options: ['النغمة 1', 'النغمة 2', 'النغمة 3', 'النغمة 4'], answer: 'النغمة 2' },
  { id: 'tp13', zh: '马', pinyin: 'mǎ', meaningAr: 'حصان', tones: [3], options: ['النغمة 1', 'النغمة 2', 'النغمة 3', 'النغمة 4'], answer: 'النغمة 3' },
  { id: 'tp14', zh: '骂', pinyin: 'mà', meaningAr: 'يوبّخ', tones: [4], options: ['النغمة 1', 'النغمة 2', 'النغمة 3', 'النغمة 4'], answer: 'النغمة 4' },
  { id: 'tp15', zh: '水', pinyin: 'shuǐ', meaningAr: 'ماء', tones: [3], options: ['النغمة 1', 'النغمة 2', 'النغمة 3', 'النغمة 4'], answer: 'النغمة 3' },
  { id: 'tp16', zh: '茶', pinyin: 'chá', meaningAr: 'شاي', tones: [2], options: ['النغمة 1', 'النغمة 2', 'النغمة 3', 'النغمة 4'], answer: 'النغمة 2' },
];
