import type { VocabWord } from '@/types/learning';
import { HSK1_VOCAB_EXTRA_1 } from './hsk1-vocab-extra-1';
import { HSK1_VOCAB_EXTRA_2 } from './hsk1-vocab-extra-2';
import { HSK1_VOCAB_EXTRA_3 } from './hsk1-vocab-extra-3';

// ── Core 164 Official GF0025-2021 HSK 1 Words (preserving legacy w-* IDs) ──
const HSK1_VOCAB_CORE: VocabWord[] = [
  {
    id: 'w-ni', officialId: 'L1-0271', hanzi: '你', pinyin: 'nǐ', pinyinPlain: 'ni', tones: [3],
    arabic: 'أنتَ / أنتِ', english: 'you', pos: 'ضمير', unit: 1, hskLevel: 1,
    example: { hanzi: '你好！', pinyin: 'Nǐ hǎo!', arabic: 'مرحباً!' },
    radicalNote: 'جذر الشخص 亻 في اليسار يدل على الإنسان.',
  },
  {
    id: 'w-nin', officialId: 'L1-0274', hanzi: '您', pinyin: 'nín', pinyinPlain: 'nin', tones: [2],
    arabic: 'حضرتك (أنت للاحترام)', english: 'you (polite)', pos: 'ضمير', unit: 1, hskLevel: 1,
    example: { hanzi: '您好，老师！', pinyin: 'Nín hǎo, lǎoshī!', arabic: 'مرحباً بحضرتك يا أستاذ!' },
    radicalNote: 'يتكون من 你 فوق 心 (القلب) — كأنك تضع الشخص في قلبك.',
  },
  {
    id: 'w-hao', officialId: 'L1-0138', hanzi: '好', pinyin: 'hǎo', pinyinPlain: 'hao', tones: [3],
    arabic: 'جيد / بخير', english: 'good / well', pos: 'صفة', unit: 1, hskLevel: 1,
    example: { hanzi: '我很好。', pinyin: 'Wǒ hěn hǎo.', arabic: 'أنا بخير جداً.' },
    radicalNote: '女 (امرأة) + 子 (طفل) = الخير والسعادة.',
  },
  {
    id: 'w-wo', officialId: 'L1-0380', hanzi: '我', pinyin: 'wǒ', pinyinPlain: 'wo', tones: [3],
    arabic: 'أنا', english: 'I / me', pos: 'ضمير', unit: 1, hskLevel: 1,
    example: { hanzi: '我是学生。', pinyin: 'Wǒ shì xuéshēng.', arabic: 'أنا طالب.' },
  },
  {
    id: 'w-ta-m', officialId: 'L1-0354', hanzi: '他', pinyin: 'tā', pinyinPlain: 'ta', tones: [1],
    arabic: 'هو', english: 'he / him', pos: 'ضمير', unit: 1, hskLevel: 1,
    example: { hanzi: '他是我的朋友。', pinyin: 'Tā shì wǒ de péngyou.', arabic: 'هو صديقي.' },
    radicalNote: 'يبدأ بجذر الشخص 亻.',
  },
  {
    id: 'w-ta-f', officialId: 'L1-0356', hanzi: '她', pinyin: 'tā', pinyinPlain: 'ta', tones: [1],
    arabic: 'هي', english: 'she / her', pos: 'ضمير', unit: 1, hskLevel: 1,
    example: { hanzi: '她叫小丽。', pinyin: 'Tā jiào Xiǎolì.', arabic: 'اسمها شياو لي.' },
    radicalNote: 'يبدأ بجذر المرأة 女 بينما النطق مطابق لـ 他.',
  },
  {
    id: 'w-men', officialId: 'L1-0381', hanzi: '我们', pinyin: 'wǒmen', pinyinPlain: 'women', tones: [3, 5],
    arabic: 'نحن', english: 'we / us', pos: 'ضمير', unit: 1, hskLevel: 1,
    example: { hanzi: '我们是朋友。', pinyin: 'Wǒmen shì péngyou.', arabic: 'نحن أصدقاء.' },
  },
  {
    id: 'w-nimen', officialId: 'L1-0272', hanzi: '你们', pinyin: 'nǐmen', pinyinPlain: 'nimen', tones: [3, 5],
    arabic: 'أنتم / أنتن', english: 'you (plural)', pos: 'ضمير', unit: 1, hskLevel: 1,
    example: { hanzi: '你们好！', pinyin: 'Nǐmen hǎo!', arabic: 'مرحباً بكم جميعاً!' },
  },
  {
    id: 'w-tamen', officialId: 'L1-0355', hanzi: '他们', pinyin: 'tāmen', pinyinPlain: 'tamen', tones: [1, 5],
    arabic: 'هم', english: 'they / them', pos: 'ضمير', unit: 1, hskLevel: 1,
    example: { hanzi: '他们在学校。', pinyin: 'Tāmen zài xuéxiào.', arabic: 'هم في المدرسة.' },
  },
  {
    id: 'w-xiexie', officialId: 'L1-0410', hanzi: '谢谢', pinyin: 'xièxie', pinyinPlain: 'xiexie', tones: [4, 5],
    arabic: 'شكراً', english: 'thank you', pos: 'تحية', unit: 1, hskLevel: 1,
    example: { hanzi: '谢谢你的茶！', pinyin: 'Xièxie nǐ de chá!', arabic: 'شكراً على الشاي!' },
  },
  {
    id: 'w-bukeqi', officialId: 'L1-0032', hanzi: '不客气', pinyin: 'bú kèqi', pinyinPlain: 'bukeqi', tones: [2, 4, 5],
    arabic: 'عفواً / على الرحب والسعة', english: "you're welcome", pos: 'تعبير', unit: 1, hskLevel: 1,
    example: { hanzi: 'A: 谢谢！ B: 不客气。', pinyin: 'A: Xièxie! B: Bú kèqi.', arabic: 'أ: شكراً! ب: عفواً.' },
  },
  {
    id: 'w-duibuqi', officialId: 'L1-0093', hanzi: '对不起', pinyin: 'duìbuqǐ', pinyinPlain: 'duibuqi', tones: [4, 5, 3],
    arabic: 'آسف / أعتذر', english: 'sorry', pos: 'تعبير', unit: 1, hskLevel: 1,
    example: { hanzi: '对不起，我来晚了。', pinyin: 'Duìbuqǐ, wǒ lái wǎn le.', arabic: 'آسف، وصلت متأخراً.' },
  },
  {
    id: 'w-meiguanxi', officialId: 'L1-0233', hanzi: '没关系', pinyin: 'méi guānxi', pinyinPlain: 'meiguanxi', tones: [2, 1, 5],
    arabic: 'لا بأس / لا مشكلة', english: "it's okay / no problem", pos: 'تعبير', unit: 1, hskLevel: 1,
    example: { hanzi: '没关系，请坐。', pinyin: 'Méi guānxi, qǐng zuò.', arabic: 'لا بأس، تفضل بالجلوس.' },
  },
  {
    id: 'w-zaijian', officialId: 'L1-0454', hanzi: '再见', pinyin: 'zàijiàn', pinyinPlain: 'zaijian', tones: [4, 4],
    arabic: 'إلى اللقاء / مع السلامة', english: 'goodbye', pos: 'تحية', unit: 1, hskLevel: 1,
    example: { hanzi: '明天见，再见！', pinyin: 'Míngtiān jiàn, zàijiàn!', arabic: 'أراك غداً، إلى اللقاء!' },
  },
  {
    id: 'w-qing', officialId: 'L1-0296', hanzi: '请', pinyin: 'qǐng', pinyinPlain: 'qing', tones: [3],
    arabic: 'من فضلك / تفضل', english: 'please', pos: 'فعل', unit: 1, hskLevel: 1,
    example: { hanzi: '请喝茶。', pinyin: 'Qǐng hē chá.', arabic: 'تفضل بشرب الشاي.' },
  },
  {
    id: 'w-qingwen', officialId: 'L1-0299', hanzi: '请问', pinyin: 'qǐngwèn', pinyinPlain: 'qingwen', tones: [3, 4],
    arabic: 'لو سمحت، أسأل...', english: 'excuse me, may I ask', pos: 'تعبير', unit: 1, hskLevel: 1,
    example: { hanzi: '请问，你叫什么名字？', pinyin: 'Qǐngwèn, nǐ jiào shénme míngzi?', arabic: 'لو سمحت، ما اسمك؟' },
  },
  {
    id: 'w-jiao', officialId: 'L1-0176', hanzi: '叫', pinyin: 'jiào', pinyinPlain: 'jiao', tones: [4],
    arabic: 'يُدعى / اسمه', english: 'to be called', pos: 'فعل', unit: 1, hskLevel: 1,
    example: { hanzi: '我叫大卫。', pinyin: 'Wǒ jiào Dàwèi.', arabic: 'اسمي داود.' },
  },
  {
    id: 'w-mingzi', officialId: 'L1-0245', hanzi: '名字', pinyin: 'míngzi', pinyinPlain: 'mingzi', tones: [2, 5],
    arabic: 'اسم', english: 'name', pos: 'اسم', unit: 1, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'أداة عد عامة' },
    example: { hanzi: '你的名字很好听。', pinyin: 'Nǐ de míngzi hěn hǎotīng.', arabic: 'اسمك جميل جداً.' },
  },
  {
    id: 'w-shi', officialId: 'L1-0337', hanzi: '是', pinyin: 'shì', pinyinPlain: 'shi', tones: [4],
    arabic: 'يكون / هو', english: 'to be', pos: 'فعل', unit: 1, hskLevel: 1,
    example: { hanzi: '我是埃及人。', pinyin: 'Wǒ shì Āijírén.', arabic: 'أنا مصري.' },
  },
  {
    id: 'w-bu', officialId: 'L1-0034', hanzi: '不', pinyin: 'bù', pinyinPlain: 'bu', tones: [4],
    arabic: 'لا (للنفي)', english: 'not / no', pos: 'ظرف', unit: 1, hskLevel: 1,
    example: { hanzi: '我不是老师。', pinyin: 'Wǒ bú shì lǎoshī.', arabic: 'أنا لست أستاذاً.' },
  },
  {
    id: 'w-hen', officialId: 'L1-0146', hanzi: '很', pinyin: 'hěn', pinyinPlain: 'hen', tones: [3],
    arabic: 'جداً', english: 'very', pos: 'ظرف', unit: 1, hskLevel: 1,
    example: { hanzi: '今天很热。', pinyin: 'Jīntiān hěn rè.', arabic: 'اليوم حار جداً.' },
  },
  {
    id: 'w-ma', officialId: 'L1-0227', hanzi: '吗', pinyin: 'ma', pinyinPlain: 'ma', tones: [5],
    arabic: 'هل (أداة استفهام)', english: 'question particle', pos: 'أداة', unit: 1, hskLevel: 1,
    example: { hanzi: '你好吗？', pinyin: 'Nǐ hǎo ma?', arabic: 'هل أنت بخير؟' },
  },
  {
    id: 'w-ne', officialId: 'L1-0269', hanzi: '呢', pinyin: 'ne', pinyinPlain: 'ne', tones: [5],
    arabic: 'و...؟ / ماذا عن...؟', english: 'and you? (particle)', pos: 'أداة', unit: 1, hskLevel: 1,
    example: { hanzi: '我很好，你呢？', pinyin: 'Wǒ hěn hǎo, nǐ ne?', arabic: 'أنا بخير، وأنت؟' },
  },
  {
    id: 'w-shenme', officialId: 'L1-0328', hanzi: '什么', pinyin: 'shénme', pinyinPlain: 'shenme', tones: [2, 5],
    arabic: 'ماذا / ما', english: 'what', pos: 'استفهام', unit: 1, hskLevel: 1,
    example: { hanzi: '这是什么？', pinyin: 'Zhè shì shénme?', arabic: 'ما هذا؟' },
  },
  {
    id: 'w-shui', officialId: 'L1-0325', hanzi: '谁', pinyin: 'shuí', pinyinPlain: 'shui', tones: [2],
    arabic: 'مَن', english: 'who', pos: 'استفهام', unit: 1, hskLevel: 1,
    example: { hanzi: '他是谁？', pinyin: 'Tā shì shuí?', arabic: 'مَن هو؟' },
  },
  {
    id: 'w-na-q', officialId: 'L1-0250', hanzi: '哪', pinyin: 'nǎ', pinyinPlain: 'na', tones: [3],
    arabic: 'أيّ', english: 'which', pos: 'استفهام', unit: 1, hskLevel: 1,
    example: { hanzi: '你是哪国人？', pinyin: 'Nǐ shì nǎ guó rén?', arabic: 'من أي بلد أنت؟' },
  },
  {
    id: 'w-ren', officialId: 'L1-0305', hanzi: '人', pinyin: 'rén', pinyinPlain: 'ren', tones: [2],
    arabic: 'شخص / إنسان', english: 'person / people', pos: 'اسم', unit: 1, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للأشخاص' },
    example: { hanzi: '这里有很多人。', pinyin: 'Zhèlǐ yǒu hěn duō rén.', arabic: 'يوجد الكثير من الناس هنا.' },
    radicalNote: 'صورة شخص يمشي بقدميه.',
  },
  {
    id: 'w-zhongguo', officialId: 'L1-0477', hanzi: '中国', pinyin: 'Zhōngguó', pinyinPlain: 'zhongguo', tones: [1, 2],
    arabic: 'الصين', english: 'China', pos: 'اسم', unit: 1, hskLevel: 1,
    example: { hanzi: '我想去中国。', pinyin: 'Wǒ xiǎng qù Zhōngguó.', arabic: 'أريد الذهاب إلى الصين.' },
    radicalNote: '中 (الوسط) + 国 (البلد) = مملكة الوسط.',
  },
  {
    id: 'w-renshi', officialId: 'L1-0306', hanzi: '认识', pinyin: 'rènshi', pinyinPlain: 'renshi', tones: [4, 5],
    arabic: 'يعرف (شخصاً)', english: 'to know / meet', pos: 'فعل', unit: 1, hskLevel: 1,
    example: { hanzi: '认识你很高兴。', pinyin: 'Rènshi nǐ hěn gāoxìng.', arabic: 'سعيد بالتعرف عليك.' },
  },
  {
    id: 'w-yi', officialId: 'L1-0427', hanzi: '一', pinyin: 'yī', pinyinPlain: 'yi', tones: [1],
    arabic: 'واحد (1)', english: 'one', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '我有一个苹果。', pinyin: 'Wǒ yǒu yí gè píngguǒ.', arabic: 'لديّ تفاحة واحدة.' },
  },
  {
    id: 'w-er', officialId: 'L1-0098', hanzi: '二', pinyin: 'èr', pinyinPlain: 'er', tones: [4],
    arabic: 'اثنان (2)', english: 'two', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '今天是二号。', pinyin: 'Jīntiān shì èr hào.', arabic: 'اليوم الثاني من الشهر.' },
  },
  {
    id: 'w-liang', officialId: 'L1-0215', hanzi: '两', pinyin: 'liǎng', pinyinPlain: 'liang', tones: [3],
    arabic: 'اثنان (مع أدوات العد)', english: 'two (before classifiers)', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '两杯茶。', pinyin: 'Liǎng bēi chá.', arabic: 'كوبان من الشاي.' },
  },
  {
    id: 'w-san', officialId: 'L1-0311', hanzi: '三', pinyin: 'sān', pinyinPlain: 'san', tones: [1],
    arabic: 'ثلاثة (3)', english: 'three', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '三点见。', pinyin: 'Sān diǎn jiàn.', arabic: 'أراك الساعة الثالثة.' },
  },
  {
    id: 'w-si', officialId: 'L1-0351', hanzi: '四', pinyin: 'sì', pinyinPlain: 'si', tones: [4],
    arabic: 'أربعة (4)', english: 'four', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '四本书。', pinyin: 'Sì běn shū.', arabic: 'أربعة كتب.' },
  },
  {
    id: 'w-wu', officialId: 'L1-0382', hanzi: '五', pinyin: 'wǔ', pinyinPlain: 'wu', tones: [3],
    arabic: 'خمسة (5)', english: 'five', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '星期五见。', pinyin: 'Xīngqīwǔ jiàn.', arabic: 'نلتقي يوم الجمعة.' },
  },
  {
    id: 'w-liu', officialId: 'L1-0217', hanzi: '六', pinyin: 'liù', pinyinPlain: 'liu', tones: [4],
    arabic: 'ستة (6)', english: 'six', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '六点起床。', pinyin: 'Liù diǎn qǐchuáng.', arabic: 'أستيقظ الساعة السادسة.' },
  },
  {
    id: 'w-qi', officialId: 'L1-0286', hanzi: '七', pinyin: 'qī', pinyinPlain: 'qi', tones: [1],
    arabic: 'سبعة (7)', english: 'seven', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '七月很热。', pinyin: 'Qī yuè hěn rè.', arabic: 'شهر يوليو حار جداً.' },
  },
  {
    id: 'w-ba', officialId: 'L1-0003', hanzi: '八', pinyin: 'bā', pinyinPlain: 'ba', tones: [1],
    arabic: 'ثمانية (8)', english: 'eight', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '八点上课。', pinyin: 'Bā diǎn shàngkè.', arabic: 'تبدأ الحصة الساعة الثامنة.' },
  },
  {
    id: 'w-jiu', officialId: 'L1-0185', hanzi: '九', pinyin: 'jiǔ', pinyinPlain: 'jiu', tones: [3],
    arabic: 'تسعة (9)', english: 'nine', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '现在九点了。', pinyin: 'Xiànzài jiǔ diǎn le.', arabic: 'الساعة الآن التاسعة.' },
  },
  {
    id: 'w-shi-num', officialId: 'L1-0332', hanzi: '十', pinyin: 'shí', pinyinPlain: 'shi', tones: [2],
    arabic: 'عشرة (10)', english: 'ten', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '十块钱。', pinyin: 'Shí kuài qián.', arabic: 'عشرة يوان.' },
  },
  {
    id: 'w-ling', officialId: 'L1-0216', officialForm: '零|〇', hanzi: '零', pinyin: 'líng', pinyinPlain: 'ling', tones: [2],
    arabic: 'صفر (0)', english: 'zero', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '十点零五分。', pinyin: 'Shí diǎn líng wǔ fēn.', arabic: 'العاشرة وخمس دقائق.' },
  },
  {
    id: 'w-bai', officialId: 'L1-0008', hanzi: '百', pinyin: 'bǎi', pinyinPlain: 'bai', tones: [3],
    arabic: 'مئة (100)', english: 'hundred', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '一百块钱。', pinyin: 'Yì bǎi kuài qián.', arabic: 'مئة يوان.' },
  },
  {
    id: 'w-ji-q', officialId: 'L1-0165', hanzi: '几', pinyin: 'jǐ', pinyinPlain: 'ji', tones: [3],
    arabic: 'كم (لعدد صغير)', english: 'how many', pos: 'استفهام', unit: 2, hskLevel: 1,
    example: { hanzi: '现在几点？', pinyin: 'Xiànzài jǐ diǎn?', arabic: 'كم الساعة الآن؟' },
  },
  {
    id: 'w-duoshao', officialId: 'L1-0095', hanzi: '多少', pinyin: 'duōshao', pinyinPlain: 'duoshao', tones: [1, 5],
    arabic: 'كم (السعر / العدد)', english: 'how many / how much', pos: 'استفهام', unit: 2, hskLevel: 1,
    example: { hanzi: '这个多少钱？', pinyin: 'Zhège duōshao qián?', arabic: 'بكم هذا؟' },
  },
  {
    id: 'w-xianzai', officialId: 'L1-0399', hanzi: '现在', pinyin: 'xiànzài', pinyinPlain: 'xianzai', tones: [4, 4],
    arabic: 'الآن', english: 'now', pos: 'وقت', unit: 2, hskLevel: 1,
    example: { hanzi: '我现在在家。', pinyin: 'Wǒ xiànzài zài jiā.', arabic: 'أنا في البيت الآن.' },
  },
  {
    id: 'w-dian', officialId: 'L1-0076', hanzi: '点', pinyin: 'diǎn', pinyinPlain: 'dian', tones: [3],
    arabic: 'ساعة (في الوقت) / نقطة', english: "o'clock", pos: 'أداة عد', unit: 2, hskLevel: 1,
    example: { hanzi: '下午三点半。', pinyin: 'Xiàwǔ sān diǎn bàn.', arabic: 'الثالثة والنصف مساءً.' },
  },
  {
    id: 'w-fen', officialId: 'L1-0109', hanzi: '分', pinyin: 'fēn', pinyinPlain: 'fen', tones: [1],
    arabic: 'دقيقة', english: 'minute', pos: 'أداة عد', unit: 2, hskLevel: 1,
    example: { hanzi: '现在八点十分。', pinyin: 'Xiànzài bā diǎn shí fēn.', arabic: 'الساعة الثامنة وعشر دقائق.' },
  },
  {
    id: 'w-ban', officialId: 'L1-0010', hanzi: '半', pinyin: 'bàn', pinyinPlain: 'ban', tones: [4],
    arabic: 'نصف', english: 'half', pos: 'رقم', unit: 2, hskLevel: 1,
    example: { hanzi: '七点半吃早饭。', pinyin: 'Qī diǎn bàn chī zǎofàn.', arabic: 'أتناول الفطور الساعة السابعة والنصف.' },
  },
  {
    id: 'w-jintian', officialId: 'L1-0181', hanzi: '今天', pinyin: 'jīntiān', pinyinPlain: 'jintian', tones: [1, 1],
    arabic: 'اليوم', english: 'today', pos: 'وقت', unit: 2, hskLevel: 1,
    example: { hanzi: '今天星期三。', pinyin: 'Jīntiān xīngqīsān.', arabic: 'اليوم هو الأربعاء.' },
  },
  {
    id: 'w-mingtian', officialId: 'L1-0248', hanzi: '明天', pinyin: 'míngtiān', pinyinPlain: 'mingtian', tones: [2, 1],
    arabic: 'غداً', english: 'tomorrow', pos: 'وقت', unit: 2, hskLevel: 1,
    example: { hanzi: '明天我去北京。', pinyin: 'Míngtiān wǒ qù Běijīng.', arabic: 'غداً سأذهب إلى بكين.' },
  },
  {
    id: 'w-zuotian', officialId: 'L1-0495', hanzi: '昨天', pinyin: 'zuótiān', pinyinPlain: 'zuotian', tones: [2, 1],
    arabic: 'أمس', english: 'yesterday', pos: 'وقت', unit: 2, hskLevel: 1,
    example: { hanzi: '昨天下雨了。', pinyin: 'Zuótiān xià yǔ le.', arabic: 'أمطرت السماء أمس.' },
  },
  {
    id: 'w-nian', officialId: 'L1-0273', hanzi: '年', pinyin: 'nián', pinyinPlain: 'nian', tones: [2],
    arabic: 'سنة / عام', english: 'year', pos: 'وقت', unit: 2, hskLevel: 1,
    example: { hanzi: '今年是2026年。', pinyin: 'Jīnnián shì 2026 nián.', arabic: 'هذا العام هو 2026.' },
  },
  {
    id: 'w-yue', officialId: 'L1-0452', hanzi: '月', pinyin: 'yuè', pinyinPlain: 'yue', tones: [4],
    arabic: 'شهر / قمر', english: 'month / moon', pos: 'وقت', unit: 2, hskLevel: 1,
    example: { hanzi: '三月十号。', pinyin: 'Sān yuè shí hào.', arabic: 'العاشر من مارس.' },
    radicalNote: 'تصوير للهلال المضيء.',
  },
  {
    id: 'w-ri', officialId: 'L1-0308', hanzi: '日', pinyin: 'rì', pinyinPlain: 'ri', tones: [4],
    arabic: 'يوم / شمس', english: 'day / sun', pos: 'وقت', unit: 2, hskLevel: 1,
    example: { hanzi: '五月一日。', pinyin: 'Wǔ yuè yī rì.', arabic: 'الأول من مايو.' },
    radicalNote: 'صورة الشمس داخل إطار.',
  },
  {
    id: 'w-xingqi', officialId: 'L1-0413', hanzi: '星期', pinyin: 'xīngqī', pinyinPlain: 'xingqi', tones: [1, 1],
    arabic: 'أسبوع', english: 'week', pos: 'اسم', unit: 2, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للأسابيع' },
    example: { hanzi: '今天星期几？', pinyin: 'Jīntiān xīngqī jǐ?', arabic: 'أي يوم في الأسبوع هو اليوم؟' },
  },
  {
    id: 'w-zaoshang', officialId: 'L1-0459', hanzi: '早上', pinyin: 'zǎoshang', pinyinPlain: 'zaoshang', tones: [3, 5],
    arabic: 'صباحاً', english: 'morning', pos: 'وقت', unit: 2, hskLevel: 1,
    example: { hanzi: '早上好！', pinyin: 'Zǎoshang hǎo!', arabic: 'صباح الخير!' },
  },
  {
    id: 'w-zhongwu', officialId: 'L1-0480', hanzi: '中午', pinyin: 'zhōngwǔ', pinyinPlain: 'zhongwu', tones: [1, 3],
    arabic: 'الظهيرة', english: 'noon', pos: 'وقت', unit: 2, hskLevel: 1,
    example: { hanzi: '中午我们吃米饭。', pinyin: 'Zhōngwǔ wǒmen chī mǐfàn.', arabic: 'في الظهر نأكل الأرز.' },
  },
  {
    id: 'w-xiawu', officialId: 'L1-0395', hanzi: '下午', pinyin: 'xiàwǔ', pinyinPlain: 'xiawu', tones: [4, 3],
    arabic: 'بعد الظهر / مساءً', english: 'afternoon', pos: 'وقت', unit: 2, hskLevel: 1,
    example: { hanzi: '下午两点见。', pinyin: 'Xiàwǔ liǎng diǎn jiàn.', arabic: 'نلتقي الساعة الثانية بعد الظهر.' },
  },
  {
    id: 'w-wanshang', officialId: 'L1-0374', hanzi: '晚上', pinyin: 'wǎnshang', pinyinPlain: 'wanshang', tones: [3, 5],
    arabic: 'المساء / الليل', english: 'evening', pos: 'وقت', unit: 2, hskLevel: 1,
    example: { hanzi: '晚上好！', pinyin: 'Wǎnshang hǎo!', arabic: 'مساء الخير!' },
  },
  {
    id: 'w-jia', officialId: 'L1-0169', hanzi: '家', pinyin: 'jiā', pinyinPlain: 'jia', tones: [1],
    arabic: 'بيت / عائلة', english: 'home / family', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '口', pinyin: 'kǒu', arabic: 'لأفراد الأسرة (家有五口人)' },
    example: { hanzi: '我家有四口人。', pinyin: 'Wǒ jiā yǒu sì kǒu rén.', arabic: 'عائلتي تتكون من أربعة أفراد.' },
    radicalNote: 'سقف البيت 宀 وتحته الخنزير 豕 (رمز الرزق قديماً).',
  },
  {
    id: 'w-baba', officialId: 'L1-0004', officialForm: '爸爸|爸', hanzi: '爸爸', pinyin: 'bàba', pinyinPlain: 'baba', tones: [4, 5],
    arabic: 'أبي / الأب', english: 'dad / father', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '位', pinyin: 'wèi', arabic: 'للاحترام' },
    example: { hanzi: '我爸爸是医生。', pinyin: 'Wǒ bàba shì yīshēng.', arabic: 'والدي طبيب.' },
  },
  {
    id: 'w-mama', officialId: 'L1-0224', officialForm: '妈妈|妈', hanzi: '妈妈', pinyin: 'māma', pinyinPlain: 'mama', tones: [1, 5],
    arabic: 'أمي / الأم', english: 'mom / mother', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '位', pinyin: 'wèi', arabic: 'للاحترام' },
    example: { hanzi: '妈妈做饭很好吃。', pinyin: 'Māma zuò fàn hěn hǎochī.', arabic: 'طعام أمي لذيذ جداً.' },
  },
  {
    id: 'w-gege', officialId: 'L1-0118', officialForm: '哥哥|哥', hanzi: '哥哥', pinyin: 'gēge', pinyinPlain: 'gege', tones: [1, 5],
    arabic: 'أخي الأكبر', english: 'older brother', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للأشخاص' },
    example: { hanzi: '我哥哥二十岁。', pinyin: 'Wǒ gēge èrshí suì.', arabic: 'أخي الأكبر عمره عشرون سنة.' },
  },
  {
    id: 'w-jiejie', officialId: 'L1-0178', officialForm: '姐姐|姐', hanzi: '姐姐', pinyin: 'jiějie', pinyinPlain: 'jiejie', tones: [3, 5],
    arabic: 'أختي الكبرى', english: 'older sister', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للأشخاص' },
    example: { hanzi: '姐姐喜欢喝茶。', pinyin: 'Jiějie xǐhuan hē chá.', arabic: 'أختي الكبرى تحب شرب الشاي.' },
  },
  {
    id: 'w-didi', officialId: 'L1-0074', officialForm: '弟弟|弟', hanzi: '弟弟', pinyin: 'dìdi', pinyinPlain: 'didi', tones: [4, 5],
    arabic: 'أخي الأصغر', english: 'younger brother', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للأشخاص' },
    example: { hanzi: '弟弟在看书。', pinyin: 'Dìdi zài kàn shū.', arabic: 'أخي الأصغر يقرأ كتاباً.' },
  },
  {
    id: 'w-meimei', officialId: 'L1-0237', officialForm: '妹妹|妹', hanzi: '妹妹', pinyin: 'mèimei', pinyinPlain: 'meimei', tones: [4, 5],
    arabic: 'أختي الصغرى', english: 'younger sister', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للأشخاص' },
    example: { hanzi: '妹妹很喜欢小猫。', pinyin: 'Mèimei hěn xǐhuan xiǎo māo.', arabic: 'أختي الصغرى تحب القطة الصغيرة جداً.' },
  },
  {
    id: 'w-erzi', officialId: 'L1-0097', hanzi: '儿子', pinyin: 'érzi', pinyinPlain: 'erzi', tones: [2, 5],
    arabic: 'ابن', english: 'son', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للأشخاص' },
    example: { hanzi: '她有一个儿子。', pinyin: 'Tā yǒu yí gè érzi.', arabic: 'لديها ابن واحد.' },
  },
  {
    id: 'w-nver', officialId: 'L1-0277', hanzi: '女儿', pinyin: 'nǚ’ér', pinyinPlain: 'nuer', tones: [3, 2],
    arabic: 'ابنة', english: 'daughter', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للأشخاص' },
    example: { hanzi: '我女儿五岁了。', pinyin: 'Wǒ nǚ’ér wǔ suì le.', arabic: 'ابنتي في الخامسة من عمرها.' },
  },
  {
    id: 'w-haizi', officialId: 'L1-0135', hanzi: '孩子', pinyin: 'háizi', pinyinPlain: 'haizi', tones: [2, 5],
    arabic: 'طفل / أولاد', english: 'child / kid', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للأطفال' },
    example: { hanzi: '这个孩子很聪明。', pinyin: 'Zhège háizi hěn cōngming.', arabic: 'هذا الطفل ذكي جداً.' },
  },
  {
    id: 'w-pengyou', officialId: 'L1-0284', hanzi: '朋友', pinyin: 'péngyou', pinyinPlain: 'pengyou', tones: [2, 5],
    arabic: 'صديق', english: 'friend', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للأصدقاء' },
    example: { hanzi: '他是我的好朋友。', pinyin: 'Tā shì wǒ de hǎo péngyou.', arabic: 'هو صديقي المقرب.' },
  },
  {
    id: 'w-laoshi', officialId: 'L1-0209', hanzi: '老师', pinyin: 'lǎoshī', pinyinPlain: 'laoshi', tones: [3, 1],
    arabic: 'أستاذ / معلم', english: 'teacher', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '位', pinyin: 'wèi', arabic: 'للاحترام مع المعلمين' },
    example: { hanzi: '王老师很好。', pinyin: 'Wáng lǎoshī hěn hǎo.', arabic: 'الأستاذ وانغ رائع.' },
  },
  {
    id: 'w-xuesheng', officialId: 'L1-0419', hanzi: '学生', pinyin: 'xuéshēng', pinyinPlain: 'xuesheng', tones: [2, 1],
    arabic: 'طالب', english: 'student', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للطلاب' },
    example: { hanzi: '我是中文学生。', pinyin: 'Wǒ shì Zhōngwén xuéshēng.', arabic: 'أنا طالب لغة صينية.' },
  },
  {
    id: 'w-tongxue', officialId: 'L1-0365', hanzi: '同学', pinyin: 'tóngxué', pinyinPlain: 'tongxue', tones: [2, 2],
    arabic: 'زميل دراسة', english: 'classmate', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للزملاء' },
    example: { hanzi: '他是我同学。', pinyin: 'Tā shì wǒ tóngxué.', arabic: 'هو زميلي في الدراسة.' },
  },
  {
    id: 'w-yisheng', officialId: 'L1-0429', hanzi: '医生', pinyin: 'yīshēng', pinyinPlain: 'yisheng', tones: [1, 1],
    arabic: 'طبيب', english: 'doctor', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '位', pinyin: 'wèi', arabic: 'للمهن المحترمة' },
    example: { hanzi: '医生在医院。', pinyin: 'Yīshēng zài yīyuàn.', arabic: 'الطبيب في المستشفى.' },
  },
  {
    id: 'w-nan', officialId: 'L1-0261', hanzi: '男', pinyin: 'nán', pinyinPlain: 'nan', tones: [2],
    arabic: 'رجل / ذكر', english: 'male / man', pos: 'صفة', unit: 3, hskLevel: 1,
    example: { hanzi: '那个男人是老师。', pinyin: 'Nàge nánrén shì lǎoshī.', arabic: 'ذلك الرجل معلم.' },
    radicalNote: '田 (حقل) + 力 (قوة) = القوة العاملة في الحقل.',
  },
  {
    id: 'w-nv', officialId: 'L1-0276', hanzi: '女', pinyin: 'nǚ', pinyinPlain: 'nv', tones: [3],
    arabic: 'امرأة / أنثى', english: 'female / woman', pos: 'صفة', unit: 3, hskLevel: 1,
    example: { hanzi: '她是女医生。', pinyin: 'Tā shì nǚ yīshēng.', arabic: 'هي طبيبة.' },
  },
  {
    id: 'w-sui', officialId: 'L1-0353', hanzi: '岁', pinyin: 'suì', pinyinPlain: 'sui', tones: [4],
    arabic: 'سنة (من العمر)', english: 'years old', pos: 'أداة عد', unit: 3, hskLevel: 1,
    example: { hanzi: '你今年几岁？', pinyin: 'Nǐ jīnnián jǐ suì?', arabic: 'كم عمرك هذه السنة؟' },
  },
  {
    id: 'w-de', officialId: 'L1-0067', hanzi: '的', pinyin: 'de', pinyinPlain: 'de', tones: [5],
    arabic: 'أداة الملكية والوصف', english: 'possessive particle', pos: 'أداة', unit: 3, hskLevel: 1,
    example: { hanzi: '我的书。', pinyin: 'Wǒ de shū.', arabic: 'كتابي.' },
  },
  {
    id: 'w-you', officialId: 'L1-0441', hanzi: '有', pinyin: 'yǒu', pinyinPlain: 'you', tones: [3],
    arabic: 'يملك / يوجد', english: 'to have / there is', pos: 'فعل', unit: 3, hskLevel: 1,
    example: { hanzi: '我有两本书。', pinyin: 'Wǒ yǒu liǎng běn shū.', arabic: 'لديّ كتابان.' },
  },
  {
    id: 'w-meiyou', officialId: 'L1-0236', hanzi: '没有', pinyin: 'méiyǒu', pinyinPlain: 'meiyou', tones: [2, 3],
    arabic: 'لا يملك / لا يوجد', english: 'not have', pos: 'فعل', unit: 3, hskLevel: 1,
    example: { hanzi: '我没有狗。', pinyin: 'Wǒ méiyǒu gǒu.', arabic: 'ليس لديّ كلب.' },
  },
  {
    id: 'w-ge', officialId: 'L1-0120', hanzi: '个', pinyin: 'gè', pinyinPlain: 'ge', tones: [4],
    arabic: 'أداة عد عامة', english: 'general measure word', pos: 'أداة عد', unit: 3, hskLevel: 1,
    example: { hanzi: '三个人。', pinyin: 'Sān gè rén.', arabic: 'ثلاثة أشخاص.' },
  },
  {
    id: 'w-kou', officialId: 'L1-0202', hanzi: '口', pinyin: 'kǒu', pinyinPlain: 'kou', tones: [3],
    arabic: 'فم / أداة عد لأفراد الأسرة', english: 'mouth / family counter', pos: 'اسم', unit: 3, hskLevel: 1,
    example: { hanzi: '你家有几口人？', pinyin: 'Nǐ jiā yǒu jǐ kǒu rén?', arabic: 'كم عدد أفراد أسرتك؟' },
    radicalNote: 'صورة الفم المفتوح.',
  },
  {
    id: 'w-ai', officialId: 'L1-0001', hanzi: '爱', pinyin: 'ài', pinyinPlain: 'ai', tones: [4],
    arabic: 'يحب (بقوة)', english: 'to love', pos: 'فعل', unit: 3, hskLevel: 1,
    example: { hanzi: '我爱我的家人。', pinyin: 'Wǒ ài wǒ de jiārén.', arabic: 'أحب عائلتي.' },
  },
  {
    id: 'w-xihuan', officialId: 'L1-0388', hanzi: '喜欢', pinyin: 'xǐhuan', pinyinPlain: 'xihuan', tones: [3, 5],
    arabic: 'يحب / يفضّل', english: 'to like', pos: 'فعل', unit: 3, hskLevel: 1,
    example: { hanzi: '我喜欢学中文。', pinyin: 'Wǒ xǐhuan xué Zhōngwén.', arabic: 'أحب تعلم الصينية.' },
  },
  {
    id: 'w-dou', officialId: 'L1-0089', hanzi: '都', pinyin: 'dōu', pinyinPlain: 'dou', tones: [1],
    arabic: 'جميعاً / كلهم', english: 'all / both', pos: 'ظرف', unit: 3, hskLevel: 1,
    example: { hanzi: '我们都是学生。', pinyin: 'Wǒmen dōu shì xuéshēng.', arabic: 'كلنا طلاب.' },
  },
  {
    id: 'w-ye', officialId: 'L1-0425', hanzi: '也', pinyin: 'yě', pinyinPlain: 'ye', tones: [3],
    arabic: 'أيضاً', english: 'also / too', pos: 'ظرف', unit: 3, hskLevel: 1,
    example: { hanzi: '我也是老师。', pinyin: 'Wǒ yě shì lǎoshī.', arabic: 'أنا أيضاً معلم.' },
  },
  {
    id: 'w-zhe', officialId: 'L1-0464', hanzi: '这', pinyin: 'zhè', pinyinPlain: 'zhe', tones: [4],
    arabic: 'هذا / هذه', english: 'this', pos: 'ضمير', unit: 3, hskLevel: 1,
    example: { hanzi: '这是我爸爸。', pinyin: 'Zhè shì wǒ bàba.', arabic: 'هذا أبي.' },
  },
  {
    id: 'w-chi', officialId: 'L1-0046', hanzi: '吃', pinyin: 'chī', pinyinPlain: 'chi', tones: [1],
    arabic: 'يأكل', english: 'to eat', pos: 'فعل', unit: 4, hskLevel: 1,
    example: { hanzi: '你想吃什么？', pinyin: 'Nǐ xiǎng chī shénme?', arabic: 'ماذا تريد أن تأكل؟' },
    radicalNote: 'يبدأ بجذر الفم 口.',
  },
  {
    id: 'w-he', officialId: 'L1-0144', hanzi: '喝', pinyin: 'hē', pinyinPlain: 'he', tones: [1],
    arabic: 'يشرب', english: 'to drink', pos: 'فعل', unit: 4, hskLevel: 1,
    example: { hanzi: '我想喝水。', pinyin: 'Wǒ xiǎng hē shuǐ.', arabic: 'أريد أن أشرب ماء.' },
    radicalNote: 'يبدأ بجذر الفم 口.',
  },
  {
    id: 'w-shui-water', officialId: 'L1-0345', hanzi: '水', pinyin: 'shuǐ', pinyinPlain: 'shui', tones: [3],
    arabic: 'ماء', english: 'water', pos: 'اسم', unit: 4, hskLevel: 1,
    measureWord: { hanzi: '杯', pinyin: 'bēi', arabic: 'للكوب' },
    example: { hanzi: '请给我一杯水。', pinyin: 'Qǐng gěi wǒ yì bēi shuǐ.', arabic: 'أعطني كوب ماء من فضلك.' },
    radicalNote: 'صورة جدول ماء يتدفق.',
  },
  {
    id: 'w-cha', officialId: 'L1-0036', hanzi: '茶', pinyin: 'chá', pinyinPlain: 'cha', tones: [2],
    arabic: 'شاي', english: 'tea', pos: 'اسم', unit: 4, hskLevel: 1,
    measureWord: { hanzi: '杯', pinyin: 'bēi', arabic: 'للكوب' },
    example: { hanzi: '中国茶很好喝。', pinyin: 'Zhōngguó chá hěn hǎohē.', arabic: 'الشاي الصيني لذيذ جداً.' },
    radicalNote: 'يبدأ بجذر النبات 艹 في الأعلى.',
  },
  {
    id: 'w-niunai', officialId: 'L1-0275', hanzi: '牛奶', pinyin: 'niúnǎi', pinyinPlain: 'niunai', tones: [2, 3],
    arabic: 'حليب', english: 'milk', pos: 'اسم', unit: 4, hskLevel: 1,
    measureWord: { hanzi: '杯', pinyin: 'bēi', arabic: 'للكوب' },
    example: { hanzi: '早上我喝牛奶。', pinyin: 'Zǎoshang wǒ hē niúnǎi.', arabic: 'أشرب الحليب في الصباح.' },
  },
  {
    id: 'w-mifan', officialId: 'L1-0242', hanzi: '米饭', pinyin: 'mǐfàn', pinyinPlain: 'mifan', tones: [3, 4],
    arabic: 'أرز مطبوخ', english: 'cooked rice', pos: 'اسم', unit: 4, hskLevel: 1,
    measureWord: { hanzi: '碗', pinyin: 'wǎn', arabic: 'للطبق / الوعاء' },
    example: { hanzi: '一碗米饭。', pinyin: 'Yì wǎn mǐfàn.', arabic: 'طبق أرز واحد.' },
  },
  {
    id: 'w-mianbao', officialId: 'L1-0243', hanzi: '面包', pinyin: 'miànbāo', pinyinPlain: 'mianbao', tones: [4, 1],
    arabic: 'خبز', english: 'bread', pos: 'اسم', unit: 4, hskLevel: 1,
    measureWord: { hanzi: '块', pinyin: 'kuài', arabic: 'للقطعة' },
    example: { hanzi: '早饭我吃面包。', pinyin: 'Zǎofàn wǒ chī miànbāo.', arabic: 'آكل الخبز في الفطور.' },
  },
  {
    id: 'w-shuiguo', officialId: 'L1-0346', hanzi: '水果', pinyin: 'shuǐguǒ', pinyinPlain: 'shuiguo', tones: [3, 3],
    arabic: 'فاكهة', english: 'fruit', pos: 'اسم', unit: 4, hskLevel: 1,
    example: { hanzi: '我每天吃水果。', pinyin: 'Wǒ měitiān chī shuǐguǒ.', arabic: 'آكل الفاكهة كل يوم.' },
  },
  {
    id: 'w-cai', officialId: 'L1-0035', hanzi: '菜', pinyin: 'cài', pinyinPlain: 'cai', tones: [4],
    arabic: 'طبق طعام / خضار', english: 'dish / vegetable', pos: 'اسم', unit: 4, hskLevel: 1,
    example: { hanzi: '你喜欢吃中国菜吗？', pinyin: 'Nǐ xǐhuan chī Zhōngguó cài ma?', arabic: 'هل تحب الأكل الصيني؟' },
  },
  {
    id: 'w-rou', officialId: 'L1-0310', hanzi: '肉', pinyin: 'ròu', pinyinPlain: 'rou', tones: [4],
    arabic: 'لحم', english: 'meat', pos: 'اسم', unit: 4, hskLevel: 1,
    example: { hanzi: '这个菜没有肉。', pinyin: 'Zhège cài méiyǒu ròu.', arabic: 'هذا الطبق لا يحتوي على لحم.' },
  },
  {
    id: 'w-jidan', officialId: 'L1-0164', hanzi: '鸡蛋', pinyin: 'jīdàn', pinyinPlain: 'jidan', tones: [1, 4],
    arabic: 'بيض دجاج', english: 'egg', pos: 'اسم', unit: 4, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للبيض' },
    example: { hanzi: '两个鸡蛋。', pinyin: 'Liǎng gè jīdàn.', arabic: 'بيضتان.' },
  },
  {
    id: 'w-bei', officialId: 'L1-0017', hanzi: '杯', pinyin: 'bēi', pinyinPlain: 'bei', tones: [1],
    arabic: 'كوب (أداة عد)', english: 'cup of', pos: 'أداة عد', unit: 4, hskLevel: 1,
    example: { hanzi: '我要一杯水。', pinyin: 'Wǒ yào yì bēi shuǐ.', arabic: 'أريد كوب ماء.' },
  },
  {
    id: 'w-haochi', officialId: 'L1-0139', hanzi: '好吃', pinyin: 'hǎochī', pinyinPlain: 'haochi', tones: [3, 1],
    arabic: 'لذيذ (للطعام)', english: 'delicious', pos: 'صفة', unit: 4, hskLevel: 1,
    example: { hanzi: '中国菜太好吃了！', pinyin: 'Zhōngguó cài tài hǎochī le!', arabic: 'الأكل الصيني لذيذ للغاية!' },
  },
  {
    id: 'w-fandian', officialId: 'L1-0100', hanzi: '饭店', pinyin: 'fàndiàn', pinyinPlain: 'fandian', tones: [4, 4],
    arabic: 'مطعم / فندق', english: 'restaurant / hotel', pos: 'اسم', unit: 4, hskLevel: 1,
    measureWord: { hanzi: '家', pinyin: 'jiā', arabic: 'للمتاجر والمطاعم' },
    example: { hanzi: '我们去饭店吃饭。', pinyin: 'Wǒmen qù fàndiàn chīfàn.', arabic: 'لنذهب إلى المطعم للأكل.' },
  },
  {
    id: 'w-zaofan', officialId: 'L1-0458', hanzi: '早饭', pinyin: 'zǎofàn', pinyinPlain: 'zaofan', tones: [3, 4],
    arabic: 'فطور', english: 'breakfast', pos: 'اسم', unit: 4, hskLevel: 1,
    example: { hanzi: '你吃早饭了吗？', pinyin: 'Nǐ chī zǎofàn le ma?', arabic: 'هل تناولت الفطور؟' },
  },
  {
    id: 'w-wufan', officialId: 'L1-0383', hanzi: '午饭', pinyin: 'wǔfàn', pinyinPlain: 'wufan', tones: [3, 4],
    arabic: 'غداء', english: 'lunch', pos: 'اسم', unit: 4, hskLevel: 1,
    example: { hanzi: '十二点吃午饭。', pinyin: 'Shí’èr diǎn chī wǔfàn.', arabic: 'أتناول الغداء الساعة الثانية عشرة.' },
  },
  {
    id: 'w-wanfan', officialId: 'L1-0373', hanzi: '晚饭', pinyin: 'wǎnfàn', pinyinPlain: 'wanfan', tones: [3, 4],
    arabic: 'عشاء', english: 'dinner', pos: 'اسم', unit: 4, hskLevel: 1,
    example: { hanzi: '晚饭吃什么？', pinyin: 'Wǎnfàn chī shénme?', arabic: 'ماذا سنأكل في العشاء؟' },
  },
  {
    id: 'w-yao', officialId: 'L1-0423', hanzi: '要', pinyin: 'yào', pinyinPlain: 'yao', tones: [4],
    arabic: 'يريد / سيقوم بـ', english: 'to want / will', pos: 'فعل', unit: 4, hskLevel: 1,
    example: { hanzi: '我要一杯咖啡。', pinyin: 'Wǒ yào yì bēi kāfēi.', arabic: 'أريد كوب قهوة.' },
  },
  {
    id: 'w-xiang', officialId: 'L1-0400', hanzi: '想', pinyin: 'xiǎng', pinyinPlain: 'xiang', tones: [3],
    arabic: 'يرغب / يفكر في', english: 'would like to / think', pos: 'فعل', unit: 4, hskLevel: 1,
    example: { hanzi: '我想去中国。', pinyin: 'Wǒ xiǎng qù Zhōngguó.', arabic: 'أرغب في زيارة الصين.' },
  },
  {
    id: 'w-gei', officialId: 'L1-0121', hanzi: '给', pinyin: 'gěi', pinyinPlain: 'gei', tones: [3],
    arabic: 'يعطي', english: 'to give', pos: 'فعل', unit: 4, hskLevel: 1,
    example: { hanzi: '请给我菜单。', pinyin: 'Qǐng gěi wǒ càidān.', arabic: 'أعطني قائمة الطعام من فضلك.' },
  },
  {
    id: 'w-e', officialId: 'L1-0096', hanzi: '饿', pinyin: 'è', pinyinPlain: 'e', tones: [4],
    arabic: 'جائع', english: 'hungry', pos: 'صفة', unit: 4, hskLevel: 1,
    example: { hanzi: '我有点儿饿了。', pinyin: 'Wǒ yǒudiǎnr è le.', arabic: 'أنا جائع قليلاً.' },
  },
  {
    id: 'w-ke-thirsty', officialId: 'L1-0198', hanzi: '渴', pinyin: 'kě', pinyinPlain: 'ke', tones: [3],
    arabic: 'عطشان', english: 'thirsty', pos: 'صفة', unit: 4, hskLevel: 1,
    example: { hanzi: '我很渴，想喝水。', pinyin: 'Wǒ hěn kě, xiǎng hē shuǐ.', arabic: 'أنا عطشان جداً، أريد ماءً.' },
  },
  {
    id: 'w-zai', officialId: 'L1-0455', hanzi: '在', pinyin: 'zài', pinyinPlain: 'zai', tones: [4],
    arabic: 'في / يتواجد', english: 'at / in', pos: 'حرف جر', unit: 5, hskLevel: 1,
    example: { hanzi: '我在学校。', pinyin: 'Wǒ zài xuéxiào.', arabic: 'أنا في المدرسة.' },
  },
  {
    id: 'w-nar', officialId: 'L1-0252', hanzi: '哪儿', pinyin: 'nǎr', pinyinPlain: 'nar', tones: [3],
    arabic: 'أين', english: 'where', pos: 'استفهام', unit: 5, hskLevel: 1,
    example: { hanzi: '你去哪儿？', pinyin: 'Nǐ qù nǎr?', arabic: 'إلى أين أنت ذاهب؟' },
  },
  {
    id: 'w-zheli', officialId: 'L1-0466', hanzi: '这里', pinyin: 'zhèlǐ', pinyinPlain: 'zheli', tones: [4, 3],
    arabic: 'هنا', english: 'here', pos: 'مكان', unit: 5, hskLevel: 1,
    example: { hanzi: '请坐这里。', pinyin: 'Qǐng zuò zhèlǐ.', arabic: 'تفضل بالجلوس هنا.' },
  },
  {
    id: 'w-nali', officialId: 'L1-0256', hanzi: '那里', pinyin: 'nàlǐ', pinyinPlain: 'nali', tones: [4, 3],
    arabic: 'هناك', english: 'there', pos: 'مكان', unit: 5, hskLevel: 1,
    example: { hanzi: '商店在那里。', pinyin: 'Shāngdiàn zài nàlǐ.', arabic: 'المتجر هناك.' },
  },
  {
    id: 'w-xuexiao', officialId: 'L1-0421', hanzi: '学校', pinyin: 'xuéxiào', pinyinPlain: 'xuexiao', tones: [2, 4],
    arabic: 'مدرسة', english: 'school', pos: 'اسم', unit: 5, hskLevel: 1,
    measureWord: { hanzi: '所', pinyin: 'suǒ', arabic: 'للمدارس والجامعات' },
    example: { hanzi: '我的学校很大。', pinyin: 'Wǒ de xuéxiào hěn dà.', arabic: 'مدرستي كبيرة جداً.' },
  },
  {
    id: 'w-daxue', officialId: 'L1-0062', hanzi: '大学', pinyin: 'dàxué', pinyinPlain: 'daxue', tones: [4, 2],
    arabic: 'جامعة', english: 'university', pos: 'اسم', unit: 5, hskLevel: 1,
    measureWord: { hanzi: '所', pinyin: 'suǒ', arabic: 'للجامعات' },
    example: { hanzi: '他在大学工作。', pinyin: 'Tā zài dàxué gōngzuò.', arabic: 'هو يعمل في الجامعة.' },
  },
  {
    id: 'w-yiyuan', officialId: 'L1-0430', hanzi: '医院', pinyin: 'yīyuàn', pinyinPlain: 'yiyuan', tones: [1, 4],
    arabic: 'مستشفى', english: 'hospital', pos: 'اسم', unit: 5, hskLevel: 1,
    measureWord: { hanzi: '家', pinyin: 'jiā', arabic: 'للمستشفيات' },
    example: { hanzi: '医院在前面。', pinyin: 'Yīyuàn zài qiánmian.', arabic: 'المستشفى في الأمام.' },
  },
  {
    id: 'w-shangdian', officialId: 'L1-0314', hanzi: '商店', pinyin: 'shāngdiàn', pinyinPlain: 'shangdian', tones: [1, 4],
    arabic: 'متجر / محل', english: 'shop / store', pos: 'اسم', unit: 5, hskLevel: 1,
    measureWord: { hanzi: '家', pinyin: 'jiā', arabic: 'للمتاجر' },
    example: { hanzi: '我去商店买水。', pinyin: 'Wǒ qù shāngdiàn mǎi shuǐ.', arabic: 'سأذهب للمتجر لشراء ماء.' },
  },
  {
    id: 'w-jichang', officialId: 'L1-0162', hanzi: '机场', pinyin: 'jīchǎng', pinyinPlain: 'jichang', tones: [1, 3],
    arabic: 'مطار', english: 'airport', pos: 'اسم', unit: 5, hskLevel: 1,
    example: { hanzi: '我们去机场。', pinyin: 'Wǒmen qù jīchǎng.', arabic: 'نحن ذاهبون إلى المطار.' },
  },
  {
    id: 'w-feiji', officialId: 'L1-0107', hanzi: '飞机', pinyin: 'fēijī', pinyinPlain: 'feiji', tones: [1, 1],
    arabic: 'طائرة', english: 'airplane', pos: 'اسم', unit: 5, hskLevel: 1,
    measureWord: { hanzi: '架', pinyin: 'jià', arabic: 'للطائرات' },
    example: { hanzi: '我坐飞机去北京。', pinyin: 'Wǒ zuò fēijī qù Běijīng.', arabic: 'أسافر إلى بكين بالطائرة.' },
  },
  {
    id: 'w-huoche', officialId: 'L1-0161', hanzi: '火车', pinyin: 'huǒchē', pinyinPlain: 'huoche', tones: [3, 1],
    arabic: 'قطار', english: 'train', pos: 'اسم', unit: 5, hskLevel: 1,
    example: { hanzi: '火车很快。', pinyin: 'Huǒchē hěn kuài.', arabic: 'القطار سريع جداً.' },
    radicalNote: '火 (نار) + 车 (عربة) = عربة النار قديماً.',
  },
  {
    id: 'w-che', officialId: 'L1-0042', hanzi: '车', pinyin: 'chē', pinyinPlain: 'che', tones: [1],
    arabic: 'سيارة / مركبة', english: 'car / vehicle', pos: 'اسم', unit: 5, hskLevel: 1,
    measureWord: { hanzi: '辆', pinyin: 'liàng', arabic: 'للمركبات' },
    example: { hanzi: '这是我的车。', pinyin: 'Zhè shì wǒ de chē.', arabic: 'هذه سيارتي.' },
  },
  {
    id: 'w-mai', officialId: 'L1-0228', hanzi: '买', pinyin: 'mǎi', pinyinPlain: 'mai', tones: [3],
    arabic: 'يشتري', english: 'to buy', pos: 'فعل', unit: 5, hskLevel: 1,
    example: { hanzi: '我想买这本书。', pinyin: 'Wǒ xiǎng mǎi zhè běn shū.', arabic: 'أريد شراء هذا الكتاب.' },
  },
  {
    id: 'w-qian', officialId: 'L1-0294', hanzi: '钱', pinyin: 'qián', pinyinPlain: 'qian', tones: [2],
    arabic: 'مال / نقود', english: 'money', pos: 'اسم', unit: 5, hskLevel: 1,
    example: { hanzi: '这个多少钱？', pinyin: 'Zhège duōshao qián?', arabic: 'كم سعر هذا؟' },
  },
  {
    id: 'w-kuai', officialId: 'L1-0203', hanzi: '块', pinyin: 'kuài', pinyinPlain: 'kuai', tones: [4],
    arabic: 'يوان (وحدة عملة) / قطعة', english: 'yuan / piece', pos: 'أداة عد', unit: 5, hskLevel: 1,
    example: { hanzi: '二十五块钱。', pinyin: 'Èrshíwǔ kuài qián.', arabic: 'خمسة وعشرون يوان.' },
  },
  {
    id: 'w-gui', officialId: 'L1-0127', hanzi: '贵', pinyin: 'guì', pinyinPlain: 'gui', tones: [4],
    arabic: 'غالٍ', english: 'expensive', pos: 'صفة', unit: 5, hskLevel: 1,
    example: { hanzi: '太贵了！', pinyin: 'Tài guì le!', arabic: 'غالٍ جداً!' },
  },
  {
    id: 'w-dongxi', officialId: 'L1-0086', hanzi: '东西', pinyin: 'dōngxi', pinyinPlain: 'dongxi', tones: [1, 5],
    arabic: 'شيء / أغراض', english: 'thing / stuff', pos: 'اسم', unit: 5, hskLevel: 1,
    example: { hanzi: '我去买东西。', pinyin: 'Wǒ qù mǎi dōngxi.', arabic: 'أذهب للتسوق.' },
    radicalNote: '东 (شرق) + 西 (غرب) = الأشياء من كل الجهات.',
  },
  {
    id: 'w-shu', officialId: 'L1-0341', hanzi: '书', pinyin: 'shū', pinyinPlain: 'shu', tones: [1],
    arabic: 'كتاب', english: 'book', pos: 'اسم', unit: 5, hskLevel: 1,
    measureWord: { hanzi: '本', pinyin: 'běn', arabic: 'للكتب والدفاتر' },
    example: { hanzi: '我买了三本书。', pinyin: 'Wǒ mǎi le sān běn shū.', arabic: 'اشتريت ثلاثة كتب.' },
  },
  {
    id: 'w-ben', officialId: 'L1-0022', hanzi: '本', pinyin: 'běn', pinyinPlain: 'ben', tones: [3],
    arabic: 'أداة عد للكتب', english: 'measure word (books)', pos: 'أداة عد', unit: 5, hskLevel: 1,
    example: { hanzi: '一本中文书。', pinyin: 'Yì běn Zhōngwén shū.', arabic: 'كتاب لغة صينية واحد.' },
    radicalNote: 'شجرة 木 مع خط عند الجذر الأصلي.',
  },
  {
    id: 'w-shouji', officialId: 'L1-0340', hanzi: '手机', pinyin: 'shǒujī', pinyinPlain: 'shouji', tones: [3, 1],
    arabic: 'هاتف محمول', english: 'mobile phone', pos: 'اسم', unit: 5, hskLevel: 1,
    measureWord: { hanzi: '部', pinyin: 'bù', arabic: 'للأجهزة والهواتف' },
    example: { hanzi: '我的手机在哪儿？', pinyin: 'Wǒ de shǒujī zài nǎr?', arabic: 'أين هاتفي؟' },
  },
  {
    id: 'w-diannao', officialId: 'L1-0079', hanzi: '电脑', pinyin: 'diànnǎo', pinyinPlain: 'diannao', tones: [4, 3],
    arabic: 'حاسوب', english: 'computer', pos: 'اسم', unit: 5, hskLevel: 1,
    measureWord: { hanzi: '台', pinyin: 'tái', arabic: 'للأجهزة الإلكترونية' },
    example: { hanzi: '这台电脑很新。', pinyin: 'Zhè tái diànnǎo hěn xīn.', arabic: 'هذا الحاسوب جديد جداً.' },
  },
  {
    id: 'w-qu', officialId: 'L1-0302', hanzi: '去', pinyin: 'qù', pinyinPlain: 'qu', tones: [4],
    arabic: 'يذهب', english: 'to go', pos: 'فعل', unit: 5, hskLevel: 1,
    example: { hanzi: '我去学校。', pinyin: 'Wǒ qù xuéxiào.', arabic: 'أنا ذاهب إلى المدرسة.' },
  },
  {
    id: 'w-lai', officialId: 'L1-0205', hanzi: '来', pinyin: 'lái', pinyinPlain: 'lai', tones: [2],
    arabic: 'يأتي', english: 'to come', pos: 'فعل', unit: 5, hskLevel: 1,
    example: { hanzi: '他明天来。', pinyin: 'Tā míngtiān lái.', arabic: 'سيأتي غداً.' },
  },
  {
    id: 'w-hui', officialId: 'L1-0154', hanzi: '回', pinyin: 'huí', pinyinPlain: 'hui', tones: [2],
    arabic: 'يعود / يرجع', english: 'to return', pos: 'فعل', unit: 5, hskLevel: 1,
    example: { hanzi: '我六点回家。', pinyin: 'Wǒ liù diǎn huí jiā.', arabic: 'أعود للمنزل الساعة السادسة.' },
  },
  {
    id: 'w-zuo-sit', officialId: 'L1-0498', hanzi: '坐', pinyin: 'zuò', pinyinPlain: 'zuo', tones: [4],
    arabic: 'يجلس / يركب', english: 'to sit / take transport', pos: 'فعل', unit: 5, hskLevel: 1,
    example: { hanzi: '请坐！', pinyin: 'Qǐng zuò!', arabic: 'تفضل بالجلوس!' },
    radicalNote: 'شخصان 人 جالسان على الأرض 土.',
  },
  {
    id: 'w-men-door', officialId: 'L1-0238', hanzi: '门', pinyin: 'mén', pinyinPlain: 'men', tones: [2],
    arabic: 'باب', english: 'door / gate', pos: 'اسم', unit: 5, hskLevel: 1,
    measureWord: { hanzi: '扇', pinyin: 'shàn', arabic: 'للأبواب والنوافذ' },
    example: { hanzi: '请开门。', pinyin: 'Qǐng kāi mén.', arabic: 'افتح الباب من فضلك.' },
    radicalNote: 'صورة باب مزدوج المصراعين.',
  },
  {
    id: 'w-shang', officialId: 'L1-0315', hanzi: '上', pinyin: 'shàng', pinyinPlain: 'shang', tones: [4],
    arabic: 'فوق / أعلى', english: 'up / on', pos: 'اتجاه', unit: 5, hskLevel: 1,
    example: { hanzi: '书在桌子上。', pinyin: 'Shū zài zhuōzi shàng.', arabic: 'الكتاب فوق الطاولة.' },
  },
  {
    id: 'w-xia', officialId: 'L1-0389', hanzi: '下', pinyin: 'xià', pinyinPlain: 'xia', tones: [4],
    arabic: 'تحت / أسفل', english: 'down / under', pos: 'اتجاه', unit: 5, hskLevel: 1,
    example: { hanzi: '小猫在桌子下。', pinyin: 'Xiǎo māo zài zhuōzi xià.', arabic: 'القطة تحت الطاولة.' },
  },
  {
    id: 'w-xue', officialId: 'L1-0418', hanzi: '学', pinyin: 'xué', pinyinPlain: 'xue', tones: [2],
    arabic: 'يتعلم / يدرس', english: 'to study / learn', pos: 'فعل', unit: 6, hskLevel: 1,
    example: { hanzi: '我在学中文。', pinyin: 'Wǒ zài xué Zhōngwén.', arabic: 'أنا أتعلم اللغة الصينية.' },
  },
  {
    id: 'w-zhongwen', officialId: 'L1-0479', hanzi: '中文', pinyin: 'Zhōngwén', pinyinPlain: 'zhongwen', tones: [1, 2],
    arabic: 'اللغة الصينية', english: 'Chinese language', pos: 'اسم', unit: 6, hskLevel: 1,
    example: { hanzi: '中文很有意思。', pinyin: 'Zhōngwén hěn yǒuyìsi.', arabic: 'اللغة الصينية ممتعة جداً.' },
  },
  {
    id: 'w-kan', officialId: 'L1-0192', hanzi: '看', pinyin: 'kàn', pinyinPlain: 'kan', tones: [4],
    arabic: 'يرى / يشاهد / يقرأ', english: 'to look / watch / read', pos: 'فعل', unit: 6, hskLevel: 1,
    example: { hanzi: '我在看书。', pinyin: 'Wǒ zài kàn shū.', arabic: 'أنا أقرأ كتاباً.' },
    radicalNote: 'يد 手 فوق عين 目 — كأنك تظلل عينك لتنظر بعيداً!',
  },
  {
    id: 'w-ting', officialId: 'L1-0361', hanzi: '听', pinyin: 'tīng', pinyinPlain: 'ting', tones: [1],
    arabic: 'يستمع / يسمع', english: 'to listen', pos: 'فعل', unit: 6, hskLevel: 1,
    example: { hanzi: '请听老师说。', pinyin: 'Qǐng tīng lǎoshī shuō.', arabic: 'استمع إلى المعلم من فضلك.' },
  },
  {
    id: 'w-shuo', officialId: 'L1-0349', hanzi: '说', pinyin: 'shuō', pinyinPlain: 'shuo', tones: [1],
    arabic: 'يتكلم / يقول', english: 'to speak / say', pos: 'فعل', unit: 6, hskLevel: 1,
    example: { hanzi: '你会说中文吗？', pinyin: 'Nǐ huì shuō Zhōngwén ma?', arabic: 'هل تتحدث الصينية؟' },
  },
  {
    id: 'w-du', officialId: 'L1-0090', hanzi: '读', pinyin: 'dú', pinyinPlain: 'du', tones: [2],
    arabic: 'يقرأ (بصوت)', english: 'to read aloud', pos: 'فعل', unit: 6, hskLevel: 1,
    example: { hanzi: '请读这个字。', pinyin: 'Qǐng dú zhège zì.', arabic: 'اقرأ هذا الرمز من فضلك.' },
  },
  {
    id: 'w-xie', officialId: 'L1-0409', hanzi: '写', pinyin: 'xiě', pinyinPlain: 'xie', tones: [3],
    arabic: 'يكتب', english: 'to write', pos: 'فعل', unit: 6, hskLevel: 1,
    example: { hanzi: '我会写汉字。', pinyin: 'Wǒ huì xiě Hànzì.', arabic: 'أعرف كيف أكتب الرموز الصينية.' },
  },
  {
    id: 'w-hanzi', officialId: 'L1-0137', hanzi: '汉字', pinyin: 'Hànzì', pinyinPlain: 'hanzi', tones: [4, 4],
    arabic: 'الرموز الصينية (هانزي)', english: 'Chinese character', pos: 'اسم', unit: 6, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للرموز والحروف' },
    example: { hanzi: '这个汉字很美。', pinyin: 'Zhège Hànzì hěn měi.', arabic: 'هذا الرمز الصيني جميل جداً.' },
  },
  {
    id: 'w-hui-can', officialId: 'L1-0160', hanzi: '会', pinyin: 'huì', pinyinPlain: 'hui', tones: [4],
    arabic: 'يستطيع (بالمهارة والتعلم)', english: 'can (learned skill)', pos: 'فعل', unit: 6, hskLevel: 1,
    example: { hanzi: '我会写“水”。', pinyin: 'Wǒ huì xiě “shuǐ”.', arabic: 'أعرف كتابة رمز الماء.' },
  },
  {
    id: 'w-neng', officialId: 'L1-0270', hanzi: '能', pinyin: 'néng', pinyinPlain: 'neng', tones: [2],
    arabic: 'يستطيع / يمكن', english: 'can (ability/permission)', pos: 'فعل', unit: 6, hskLevel: 1,
    example: { hanzi: '我能坐这里吗？', pinyin: 'Wǒ néng zuò zhèlǐ ma?', arabic: 'هل يمكنني الجلوس هنا؟' },
  },
  {
    id: 'w-gongzuo', officialId: 'L1-0124', hanzi: '工作', pinyin: 'gōngzuò', pinyinPlain: 'gongzuo', tones: [1, 4],
    arabic: 'يعمل / عمل', english: 'to work / job', pos: 'فعل', unit: 6, hskLevel: 1,
    example: { hanzi: '我每天工作八小时。', pinyin: 'Wǒ měitiān gōngzuò bā xiǎoshí.', arabic: 'أعمل ثماني ساعات يومياً.' },
  },
  {
    id: 'w-shuijiao', officialId: 'L1-0348', hanzi: '睡觉', pinyin: 'shuìjiào', pinyinPlain: 'shuijiao', tones: [4, 4],
    arabic: 'ينام', english: 'to sleep', pos: 'فعل', unit: 6, hskLevel: 1,
    example: { hanzi: '我晚上十一点睡觉。', pinyin: 'Wǒ wǎnshang shíyī diǎn shuìjiào.', arabic: 'أنام الساعة الحادية عشرة مساءً.' },
  },
  {
    id: 'w-tianqi', officialId: 'L1-0360', hanzi: '天气', pinyin: 'tiānqì', pinyinPlain: 'tianqi', tones: [1, 4],
    arabic: 'الطقس', english: 'weather', pos: 'اسم', unit: 6, hskLevel: 1,
    example: { hanzi: '今天天气很好。', pinyin: 'Jīntiān tiānqì hěn hǎo.', arabic: 'الطقس جميل جداً اليوم.' },
  },
  {
    id: 'w-yu-rain', officialId: 'L1-0449', hanzi: '雨', pinyin: 'yǔ', pinyinPlain: 'yu', tones: [3],
    arabic: 'مطر', english: 'rain', pos: 'اسم', unit: 6, hskLevel: 1,
    example: { hanzi: '今天下雨了。', pinyin: 'Jīntiān xià yǔ le.', arabic: 'اليوم هطلت الأمطار.' },
    radicalNote: 'سحابة ونقاط مطر متساقطة.',
  },
  {
    id: 'w-leng', officialId: 'L1-0212', hanzi: '冷', pinyin: 'lěng', pinyinPlain: 'leng', tones: [3],
    arabic: 'بارد', english: 'cold', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '今天很冷。', pinyin: 'Jīntiān hěn lěng.', arabic: 'الجو بارد جداً اليوم.' },
    radicalNote: 'يبدأ بجذر الجليد 冫.',
  },
  {
    id: 'w-re', officialId: 'L1-0304', hanzi: '热', pinyin: 'rè', pinyinPlain: 're', tones: [4],
    arabic: 'حار / ساخن', english: 'hot', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '夏天很热。', pinyin: 'Xiàtiān hěn rè.', arabic: 'الصيف حار جداً.' },
    radicalNote: 'النقاط الأربع 灬 بالأسفل ترمز للنار.',
  },
  {
    id: 'w-da', officialId: 'L1-0061', hanzi: '大', pinyin: 'dà', pinyinPlain: 'da', tones: [4],
    arabic: 'كبير', english: 'big', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '这个房间很大。', pinyin: 'Zhège fángjiān hěn dà.', arabic: 'هذه الغرفة كبيرة جداً.' },
    radicalNote: 'شخص يمد ذراعيه ليُريك كم هو كبير!',
  },
  {
    id: 'w-xiao', officialId: 'L1-0401', hanzi: '小', pinyin: 'xiǎo', pinyinPlain: 'xiao', tones: [3],
    arabic: 'صغير', english: 'small', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '那只小猫很可爱。', pinyin: 'Nà zhī xiǎo māo hěn kě’ài.', arabic: 'تلك القطة الصغيرة لطيفة جداً.' },
  },
  {
    id: 'w-duo', officialId: 'L1-0094', hanzi: '多', pinyin: 'duō', pinyinPlain: 'duo', tones: [1],
    arabic: 'كثير', english: 'many / much', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '这里人很多。', pinyin: 'Zhèlǐ rén hěn duō.', arabic: 'الناس كثيرون هنا.' },
  },
  {
    id: 'w-shao', officialId: 'L1-0324', hanzi: '少', pinyin: 'shǎo', pinyinPlain: 'shao', tones: [3],
    arabic: 'قليل', english: 'few / little', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '水太少了。', pinyin: 'Shuǐ tài shǎo le.', arabic: 'الماء قليل جداً.' },
  },
  {
    id: 'w-gaoxing', officialId: 'L1-0116', hanzi: '高兴', pinyin: 'gāoxìng', pinyinPlain: 'gaoxing', tones: [1, 4],
    arabic: 'سعيد / مسرور', english: 'happy', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '今天我很高兴！', pinyin: 'Jīntiān wǒ hěn gāoxìng!', arabic: 'أنا سعيد جداً اليوم!' },
  },
  {
    id: 'w-mang', officialId: 'L1-0230', hanzi: '忙', pinyin: 'máng', pinyinPlain: 'mang', tones: [2],
    arabic: 'مشغول', english: 'busy', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '你今天忙吗？', pinyin: 'Nǐ jīntiān máng ma?', arabic: 'هل أنت مشغول اليوم؟' },
    radicalNote: 'قلب 忄 + فقدان 亡 = حين تنشغل يضيع قلبك.',
  },
  {
    id: 'w-lei', officialId: 'L1-0211', hanzi: '累', pinyin: 'lèi', pinyinPlain: 'lei', tones: [4],
    arabic: 'متعب', english: 'tired', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '我有一点儿累。', pinyin: 'Wǒ yǒu yìdiǎnr lèi.', arabic: 'أنا متعب قليلاً.' },
  },
  {
    id: 'w-kuai-fast', officialId: 'L1-0204', hanzi: '快', pinyin: 'kuài', pinyinPlain: 'kuai', tones: [4],
    arabic: 'سريع', english: 'fast', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '飞机非常快。', pinyin: 'Fēijī fēicháng kuài.', arabic: 'الطائرة سريعة للغاية.' },
  },
  {
    id: 'w-man', officialId: 'L1-0229', hanzi: '慢', pinyin: 'màn', pinyinPlain: 'man', tones: [4],
    arabic: 'بطيء', english: 'slow', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '请说慢一点儿。', pinyin: 'Qǐng shuō màn yìdiǎnr.', arabic: 'تحدث ببطء قليلاً من فضلك.' },
  },
  {
    id: 'w-xin', officialId: 'L1-0411', hanzi: '新', pinyin: 'xīn', pinyinPlain: 'xin', tones: [1],
    arabic: 'جديد', english: 'new', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '这是我的新书。', pinyin: 'Zhè shì wǒ de xīn shū.', arabic: 'هذا كتابي الجديد.' },
  },
  {
    id: 'w-shan', officialId: 'L1-0312', hanzi: '山', pinyin: 'shān', pinyinPlain: 'shan', tones: [1],
    arabic: 'جبل', english: 'mountain', pos: 'اسم', unit: 6, hskLevel: 1,
    measureWord: { hanzi: '座', pinyin: 'zuò', arabic: 'للجبال والمباني' },
    example: { hanzi: '那座山很高。', pinyin: 'Nà zuò shān hěn gāo.', arabic: 'ذلك الجبل عالٍ جداً.' },
    radicalNote: 'صورة ثلاث قمم جبلية.',
  },
];

// ── Complete Official GF0025-2021 HSK 1 Vocabulary (EXACTLY 500 words) ──
export const HSK1_VOCAB: VocabWord[] = [
  ...HSK1_VOCAB_CORE,
  ...HSK1_VOCAB_EXTRA_1,
  ...HSK1_VOCAB_EXTRA_2,
  ...HSK1_VOCAB_EXTRA_3,
];

// ── Legacy supplementary phrases kept for backwards-compatible deck/dialogue IDs (not counted in the 500 official HSK 1 words) ──
export const COMPAT_SUPPLEMENT_VOCAB: VocabWord[] = [
  {
    id: 'w-nihao', hanzi: '你好', pinyin: 'nǐ hǎo', pinyinPlain: 'nihao', tones: [3, 3],
    arabic: 'مرحباً', english: 'hello', pos: 'تحية', unit: 1, hskLevel: 1,
    example: { hanzi: '你好，很高兴认识你。', pinyin: 'Nǐ hǎo, hěn gāoxìng rènshi nǐ.', arabic: 'مرحباً، سعيد جداً بمعرفتك.' },
  },
  {
    id: 'w-mao', hanzi: '猫', pinyin: 'māo', pinyinPlain: 'mao', tones: [1],
    arabic: 'قطة', english: 'cat', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '只', pinyin: 'zhī', arabic: 'للحيوانات الصغيرة' },
    example: { hanzi: '我有一只猫。', pinyin: 'Wǒ yǒu yì zhī māo.', arabic: 'لديّ قطة واحدة.' },
  },
  {
    id: 'w-gou', hanzi: '狗', pinyin: 'gǒu', pinyinPlain: 'gou', tones: [3],
    arabic: 'كلب', english: 'dog', pos: 'اسم', unit: 3, hskLevel: 1,
    measureWord: { hanzi: '只', pinyin: 'zhī', arabic: 'للحيوانات الصغيرة' },
    example: { hanzi: '这只狗很大。', pinyin: 'Zhè zhī gǒu hěn dà.', arabic: 'هذا الكلب كبير جداً.' },
  },
  {
    id: 'w-kafei', hanzi: '咖啡', pinyin: 'kāfēi', pinyinPlain: 'kafei', tones: [1, 1],
    arabic: 'قهوة', english: 'coffee', pos: 'اسم', unit: 4, hskLevel: 1,
    measureWord: { hanzi: '杯', pinyin: 'bēi', arabic: 'للكوب' },
    example: { hanzi: '一杯热咖啡。', pinyin: 'Yì bēi rè kāfēi.', arabic: 'كوب قهوة ساخنة.' },
  },
  {
    id: 'w-miantiao', hanzi: '面条', pinyin: 'miàntiáo', pinyinPlain: 'miantiao', tones: [4, 2],
    arabic: 'نودلز / معكرونة', english: 'noodles', pos: 'اسم', unit: 4, hskLevel: 1,
    measureWord: { hanzi: '碗', pinyin: 'wǎn', arabic: 'للطبق' },
    example: { hanzi: '我喜欢吃面条。', pinyin: 'Wǒ xǐhuan chī miàntiáo.', arabic: 'أحب أكل النودلز.' },
  },
  {
    id: 'w-pingguo', hanzi: '苹果', pinyin: 'píngguǒ', pinyinPlain: 'pingguo', tones: [2, 3],
    arabic: 'تفاحة', english: 'apple', pos: 'اسم', unit: 4, hskLevel: 1,
    measureWord: { hanzi: '个', pinyin: 'gè', arabic: 'للفاكهة المستديرة' },
    example: { hanzi: '这个苹果很甜。', pinyin: 'Zhège píngguǒ hěn tián.', arabic: 'هذه التفاحة حلوة جداً.' },
  },
  {
    id: 'w-yu', hanzi: '鱼', pinyin: 'yú', pinyinPlain: 'yu', tones: [2],
    arabic: 'سمك', english: 'fish', pos: 'اسم', unit: 4, hskLevel: 1,
    measureWord: { hanzi: '条', pinyin: 'tiáo', arabic: 'للأشياء الطويلة والأسماك' },
    example: { hanzi: '这条鱼很好吃。', pinyin: 'Zhè tiáo yú hěn hǎochī.', arabic: 'هذه السمكة لذيذة جداً.' },
  },
  {
    id: 'w-wan', hanzi: '碗', pinyin: 'wǎn', pinyinPlain: 'wan', tones: [3],
    arabic: 'طبق / زبدية', english: 'bowl', pos: 'أداة عد', unit: 4, hskLevel: 1,
    example: { hanzi: '一碗面条。', pinyin: 'Yì wǎn miàntiáo.', arabic: 'طبق نودلز.' },
  },
  {
    id: 'w-haohe', hanzi: '好喝', pinyin: 'hǎohē', pinyinPlain: 'haohe', tones: [3, 1],
    arabic: 'لذيذ (للشراب)', english: 'tasty (drink)', pos: 'صفة', unit: 4, hskLevel: 1,
    example: { hanzi: '这杯茶很好喝。', pinyin: 'Zhè bēi chá hěn hǎohē.', arabic: 'هذا الشاي لذيذ جداً.' },
  },
  {
    id: 'w-caidan', hanzi: '菜单', pinyin: 'càidān', pinyinPlain: 'caidan', tones: [4, 1],
    arabic: 'قائمة الطعام', english: 'menu', pos: 'اسم', unit: 4, hskLevel: 1,
    example: { hanzi: '我看看菜单。', pinyin: 'Wǒ kànkan càidān.', arabic: 'دعني أنظر إلى القائمة.' },
  },
  {
    id: 'w-zuofan', hanzi: '做饭', pinyin: 'zuò fàn', pinyinPlain: 'zuofan', tones: [4, 4],
    arabic: 'يطبخ', english: 'to cook', pos: 'فعل', unit: 4, hskLevel: 1,
    example: { hanzi: '我妈妈在做饭。', pinyin: 'Wǒ māma zài zuò fàn.', arabic: 'أمي تطبخ الآن.' },
  },
  {
    id: 'w-chuzuche', hanzi: '出租车', pinyin: 'chūzūchē', pinyinPlain: 'chuzuche', tones: [1, 1, 1],
    arabic: 'سيارة أجرة (تاكسي)', english: 'taxi', pos: 'اسم', unit: 5, hskLevel: 1,
    measureWord: { hanzi: '辆', pinyin: 'liàng', arabic: 'للمركبات' },
    example: { hanzi: '我们坐出租车去。', pinyin: 'Wǒmen zuò chūzūchē qù.', arabic: 'لنذهب بالتاكسي.' },
  },
  {
    id: 'w-pianyi', hanzi: '便宜', pinyin: 'piányi', pinyinPlain: 'pianyi', tones: [2, 5],
    arabic: 'رخيص', english: 'cheap', pos: 'صفة', unit: 5, hskLevel: 1,
    example: { hanzi: '这个很便宜。', pinyin: 'Zhège hěn piányi.', arabic: 'هذا رخيص جداً.' },
  },
  {
    id: 'w-kuaile', hanzi: '快乐', pinyin: 'kuàilè', pinyinPlain: 'kuaile', tones: [4, 4],
    arabic: 'سعيد (في التهاني)', english: 'joyful / happy', pos: 'صفة', unit: 6, hskLevel: 1,
    example: { hanzi: '新年快乐！', pinyin: 'Xīnnián kuàilè!', arabic: 'سنة جديدة سعيدة!' },
  },
  {
    id: 'w-huo', hanzi: '火', pinyin: 'huǒ', pinyinPlain: 'huo', tones: [3],
    arabic: 'نار', english: 'fire', pos: 'اسم', unit: 6, hskLevel: 1,
    example: { hanzi: '火车很快。', pinyin: 'Huǒchē hěn kuài.', arabic: 'القطار سريع جداً.' },
    radicalNote: 'صورة شعلة نار متصاعدة.',
  },
  {
    id: 'w-mu', hanzi: '木', pinyin: 'mù', pinyinPlain: 'mu', tones: [4],
    arabic: 'خشب / شجرة', english: 'wood / tree', pos: 'اسم', unit: 6, hskLevel: 1,
    example: { hanzi: '两个木是林。', pinyin: 'Liǎng gè mù shì lín.', arabic: 'شجرتان معاً تعنيان غابة صغيرة.' },
  },
];


export const VOCAB_BY_ID: Record<string, VocabWord> = Object.fromEntries(
  [...COMPAT_SUPPLEMENT_VOCAB, ...HSK1_VOCAB].map((word) => [word.id, word])
);

export const VOCAB_BY_HANZI: Record<string, VocabWord> = Object.fromEntries(
  HSK1_VOCAB.map((word) => [word.hanzi, word])
);

export const MEASURE_WORD_EXERCISES = [
  { word: '书', pinyin: 'shū', meaningAr: 'كتاب', correct: '本', options: ['本', '杯', '只', '辆'], hintAr: 'الأشياء المجلدة لها صفحات وأصل مثل الشجرة.' },
  { word: '猫', pinyin: 'māo', meaningAr: 'قطة', correct: '只', options: ['个', '只', '本', '碗'], hintAr: 'تُستخدم مع معظم الحيوانات الصغيرة.' },
  { word: '水', pinyin: 'shuǐ', meaningAr: 'ماء', correct: '杯', options: ['碗', '杯', '条', '口'], hintAr: 'تُستخدم للأكواب والمشروبات.' },
  { word: '米饭', pinyin: 'mǐfàn', meaningAr: 'أرز مطبوخ', correct: '碗', options: ['杯', '本', '碗', '座'], hintAr: 'تُستخدم للزبدية أو الطبق العميق.' },
  { word: '鱼', pinyin: 'yú', meaningAr: 'سمكة', correct: '条', options: ['条', '只', '个', '辆'], hintAr: 'تُستخدم مع الأشياء الطويلة والأسماك.' },
  { word: '人 (عائلة)', pinyin: 'jiā yǒu ... rén', meaningAr: 'أفراد الأسرة', correct: '口', options: ['口', '本', '杯', '架'], hintAr: 'مع أفراد الأسرة في البيت نستخدم رمز الفم!' },
  { word: '出租车', pinyin: 'chūzūchē', meaningAr: 'تاكسي', correct: '辆', options: ['架', '辆', '台', '本'], hintAr: 'تُستخدم للمركبات ذات العجلات.' },
  { word: '飞机', pinyin: 'fēijī', meaningAr: 'طائرة', correct: '架', options: ['辆', '架', '只', '条'], hintAr: 'تُستخدم للطائرات والآلات الضخمة.' },
  { word: '老师', pinyin: 'lǎoshī', meaningAr: 'أستاذ', correct: '位', options: ['位', '只', '本', '杯'], hintAr: 'أداة عد رسمية ومهذبة للأشخاص.' },
  { word: '山', pinyin: 'shān', meaningAr: 'جبل', correct: '座', options: ['座', '条', '杯', '个'], hintAr: 'تُستخدم للجبال والمباني الثابتة.' },
];
