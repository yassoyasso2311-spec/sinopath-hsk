import type { Lesson, UnitMeta, VocabWord } from '@/types/learning';

export const HSK2_EXTRA_VOCAB: VocabWord[] = [
  // Unit 3: العمل والمدينة والمواعيد
  { id: 'h2-gongsi', hanzi: '公司', pinyin: 'gōngsī', pinyinPlain: 'gongsi', tones: [1, 1], arabic: 'شركة', english: 'company', pos: 'اسم', unit: 3, hskLevel: 2, example: { hanzi: '我在一家大公司工作。', pinyin: 'Wǒ zài yī jiā dà gōngsī gōngzuò.', arabic: 'أعمل في شركة كبيرة.' } },
  { id: 'h2-jingli', hanzi: '经理', pinyin: 'jīnglǐ', pinyinPlain: 'jingli', tones: [1, 3], arabic: 'مدير', english: 'manager', pos: 'اسم', unit: 3, hskLevel: 2, example: { hanzi: '王经理正在开会。', pinyin: 'Wáng jīnglǐ zhèngzài kāihuì.', arabic: 'المدير وانغ في اجتماع الآن.' } },
  { id: 'h2-shangban', hanzi: '上班', pinyin: 'shàngbān', pinyinPlain: 'shangban', tones: [4, 1], arabic: 'يذهب للعمل', english: 'go to work', pos: 'فعل', unit: 3, hskLevel: 2, example: { hanzi: '我每天八点上班。', pinyin: 'Wǒ měitiān bā diǎn shàngbān.', arabic: 'أبدأ عملي الثامنة يوميًا.' } },
  { id: 'h2-chidao', hanzi: '迟到', pinyin: 'chídào', pinyinPlain: 'chidao', tones: [2, 4], arabic: 'يتأخر عن الموعد', english: 'be late', pos: 'فعل', unit: 3, hskLevel: 2, example: { hanzi: '对不起，我迟到了。', pinyin: 'Duìbuqǐ, wǒ chídào le.', arabic: 'آسف، لقد تأخرت.' } },
  { id: 'h2-huiyi', hanzi: '会议', pinyin: 'huìyì', pinyinPlain: 'huiyi', tones: [4, 4], arabic: 'اجتماع', english: 'meeting', pos: 'اسم', unit: 3, hskLevel: 2, example: { hanzi: '下午有一个重要会议。', pinyin: 'Xiàwǔ yǒu yī gè zhòngyào huìyì.', arabic: 'يوجد اجتماع مهم بعد الظهر.' } },
  { id: 'h2-ditie', hanzi: '地铁', pinyin: 'dìtiě', pinyinPlain: 'ditie', tones: [4, 3], arabic: 'مترو الأنفاق', english: 'subway', pos: 'اسم', unit: 3, hskLevel: 2, example: { hanzi: '坐地铁去机场很快。', pinyin: 'Zuò dìtiě qù jīchǎng hěn kuài.', arabic: 'الذهاب للمطار بالمترو سريع جدًا.' } },
  { id: 'h2-jichang', hanzi: '机场', pinyin: 'jīchǎng', pinyinPlain: 'jichang', tones: [1, 3], arabic: 'مطار', english: 'airport', pos: 'اسم', unit: 3, hskLevel: 2, example: { hanzi: '机场离市区很远。', pinyin: 'Jīchǎng lí shìqū hěn yuǎn.', arabic: 'المطار بعيد عن وسط المدينة.' } },
  { id: 'h2-binguang', hanzi: '宾馆', pinyin: 'bīnguǎn', pinyinPlain: 'binguan', tones: [1, 3], arabic: 'فندق', english: 'hotel', pos: 'اسم', unit: 3, hskLevel: 2, example: { hanzi: '这家宾馆非常干净。', pinyin: 'Zhè jiā bīnguǎn fēicháng gānjìng.', arabic: 'هذا الفندق نظيف جدًا.' } },
  { id: 'h2-fuwuyuan', hanzi: '服务员', pinyin: 'fúwùyuán', pinyinPlain: 'fuwuyuan', tones: [2, 4, 2], arabic: 'نادل / موظف خدمة', english: 'waiter / staff', pos: 'اسم', unit: 3, hskLevel: 2, example: { hanzi: '服务员，请买单。', pinyin: 'Fúwùyuán, qǐng mǎidān.', arabic: 'لو سمحت، الحساب من فضلك.' } },
  { id: 'h2-li', hanzi: '离', pinyin: 'lí', pinyinPlain: 'li', tones: [2], arabic: 'على بُعد / يبعد عن', english: 'away from', pos: 'حرف جر', unit: 3, hskLevel: 2, example: { hanzi: '我家离学校很近。', pinyin: 'Wǒ jiā lí xuéxiào hěn jìn.', arabic: 'بيتي قريب جدًا من المدرسة.' } },
  { id: 'h2-jin', hanzi: '近', pinyin: 'jìn', pinyinPlain: 'jin', tones: [4], arabic: 'قريب', english: 'near / close', pos: 'صفة', unit: 3, hskLevel: 2, example: { hanzi: '地铁站离这儿很近。', pinyin: 'Dìtiězhàn lí zhèr hěn jìn.', arabic: 'محطة المترو قريبة من هنا.' } },
  { id: 'h2-yuan', hanzi: '远', pinyin: 'yuǎn', pinyinPlain: 'yuan', tones: [3], arabic: 'بعيد', english: 'far', pos: 'صفة', unit: 3, hskLevel: 2, example: { hanzi: '医院不太远。', pinyin: 'Yīyuàn bù tài yuǎn.', arabic: 'المستشفى ليس بعيدًا جدًا.' } },
  { id: 'h2-xinzhao', hanzi: '找', pinyin: 'zhǎo', pinyinPlain: 'zhao', tones: [3], arabic: 'يبحث عن / يعيد الباقي', english: 'look for / give change', pos: 'فعل', unit: 3, hskLevel: 2, example: { hanzi: '我正在找我的护照。', pinyin: 'Wǒ zhèngzài zhǎo wǒ de hùzhào.', arabic: 'أبحث عن جواز سفري الآن.' } },
  { id: 'h2-shijian', hanzi: '时间', pinyin: 'shíjiān', pinyinPlain: 'shijian', tones: [2, 1], arabic: 'وقت / مدة', english: 'time', pos: 'اسم', unit: 3, hskLevel: 2, example: { hanzi: '你周末有时间吗？', pinyin: 'Nǐ zhōumò yǒu shíjiān ma?', arabic: 'هل لديك وقت في عطلة نهاية الأسبوع؟' } },
  { id: 'h2-kaishi', hanzi: '开始', pinyin: 'kāishǐ', pinyinPlain: 'kaishi', tones: [1, 3], arabic: 'يبدأ', english: 'start / begin', pos: 'فعل', unit: 3, hskLevel: 2, example: { hanzi: '电影八点开始。', pinyin: 'Diànyǐng bā diǎn kāishǐ.', arabic: 'يبدأ الفيلم الساعة الثامنة.' } },

  // Unit 4: الخطط والمشاعر والتطور الشخصي
  { id: 'h2-dasuan', hanzi: '打算', pinyin: 'dǎsuàn', pinyinPlain: 'dasuan', tones: [3, 4], arabic: 'يخطط / ينوي', english: 'plan to', pos: 'فعل/اسم', unit: 4, hskLevel: 2, example: { hanzi: '我打算明年去中国。', pinyin: 'Wǒ dǎsuàn míngnián qù Zhōngguó.', arabic: 'أخطط للسفر إلى الصين العام القادم.' } },
  { id: 'h2-xiwang', hanzi: '希望', pinyin: 'xīwàng', pinyinPlain: 'xiwang', tones: [1, 4], arabic: 'يأمل / يتمنى', english: 'hope / wish', pos: 'فعل', unit: 4, hskLevel: 2, example: { hanzi: '我希望学好中文。', pinyin: 'Wǒ xīwàng xué hǎo Zhōngwén.', arabic: 'آمل أن أتقن اللغة الصينية.' } },
  { id: 'h2-juede', hanzi: '觉得', pinyin: 'juéde', pinyinPlain: 'juede', tones: [2, 5], arabic: 'يشعر / يرى أن', english: 'feel / think', pos: 'فعل', unit: 4, hskLevel: 2, example: { hanzi: '我觉得汉语越来越有趣。', pinyin: 'Wǒ juéde Hànyǔ yuèláiyuè yǒuqù.', arabic: 'أرى أن الصينية تصبح أمتع فأمتع.' } },
  { id: 'h2-yuelaiyue', hanzi: '越来越', pinyin: 'yuèláiyuè', pinyinPlain: 'yuelaiyue', tones: [4, 2, 4], arabic: 'أكثر فأكثر', english: 'more and more', pos: 'ظرف', unit: 4, hskLevel: 2, example: { hanzi: '你的发音越来越好。', pinyin: 'Nǐ de fāyīn yuèláiyuè hǎo.', arabic: 'نطقك يتحسّن أكثر فأكثر.' } },
  { id: 'h2-nuli', hanzi: '努力', pinyin: 'nǔlì', pinyinPlain: 'nuli', tones: [3, 4], arabic: 'يجتهد / مجتهد', english: 'hardworking', pos: 'صفة', unit: 4, hskLevel: 2, example: { hanzi: '他每天都非常努力。', pinyin: 'Tā měitiān dōu fēicháng nǔlì.', arabic: 'هو مجتهد جدًا كل يوم.' } },
  { id: 'h2-jianchi', hanzi: '坚持', pinyin: 'jiānchí', pinyinPlain: 'jianchi', tones: [1, 2], arabic: 'يواظب / يثابر', english: 'persist / keep on', pos: 'فعل', unit: 4, hskLevel: 2, example: { hanzi: '请坚持每天练习。', pinyin: 'Qǐng jiānchí měitiān liànxí.', arabic: 'من فضلك واظب على التدريب يوميًا.' } },
  { id: 'h2-mengxiang', hanzi: '梦想', pinyin: 'mèngxiǎng', pinyinPlain: 'mengxiang', tones: [4, 3], arabic: 'حلم / طموح', english: 'dream', pos: 'اسم', unit: 4, hskLevel: 2, example: { hanzi: '每个人都有自己的梦想。', pinyin: 'Měi gè rén dōu yǒu zìjǐ de mèngxiǎng.', arabic: 'لكل شخص حلمه وطموحه الخاص.' } },
  { id: 'h2-chenggong', hanzi: '成功', pinyin: 'chénggōng', pinyinPlain: 'chenggong', tones: [2, 1], arabic: 'ينجح / نجاح', english: 'succeed / success', pos: 'فعل/اسم', unit: 4, hskLevel: 2, example: { hanzi: '只要努力就能成功。', pinyin: 'Zhǐyào nǔlì jiù néng chénggōng.', arabic: 'ما دمت تجتهد فستنجح.' } },
  { id: 'h2-jieshu', hanzi: '结束', pinyin: 'jiéshù', pinyinPlain: 'jieshu', tones: [2, 4], arabic: 'ينتهي / ينهي', english: 'finish / end', pos: 'فعل', unit: 4, hskLevel: 2, example: { hanzi: '课程很快就要结束了。', pinyin: 'Kèchéng hěn kuài jiù yào jiéshù le.', arabic: 'الدورة على وشك الانتهاء.' } },
  { id: 'h2-wancheng', hanzi: '完成', pinyin: 'wánchéng', pinyinPlain: 'wancheng', tones: [2, 2], arabic: 'يُنجز / يكمل', english: 'complete', pos: 'فعل', unit: 4, hskLevel: 2, example: { hanzi: '我完成了今天的任务。', pinyin: 'Wǒ wánchéng le jīntiān de rènwù.', arabic: 'أنجزت مهمة اليوم.' } },
  { id: 'h2-lianxi', hanzi: '练习', pinyin: 'liànxí', pinyinPlain: 'lianxi', tones: [4, 2], arabic: 'يتدرب / تمرين', english: 'practice / exercise', pos: 'فعل/اسم', unit: 4, hskLevel: 2, example: { hanzi: '多练习口语很重要。', pinyin: 'Duō liànxí kǒuyǔ hěn zhòngyào.', arabic: 'التدرب الكثير على المحادثة مهم جدًا.' } },
  { id: 'h2-fuxi', hanzi: '复习', pinyin: 'fùxí', pinyinPlain: 'fuxi', tones: [4, 2], arabic: 'يراجع', english: 'review', pos: 'فعل', unit: 4, hskLevel: 2, example: { hanzi: '考试前要认真复习。', pinyin: 'Kǎoshì qián yào rènzhēn fùxí.', arabic: 'يجب المراجعة بجدّ قبل الامتحان.' } },
  { id: 'h2-yisi', hanzi: '意思', pinyin: 'yìsi', pinyinPlain: 'yisi', tones: [4, 5], arabic: 'معنى / دلالة', english: 'meaning', pos: 'اسم', unit: 4, hskLevel: 2, example: { hanzi: '这个词是什么意思？', pinyin: 'Zhège cí shì shénme yìsi?', arabic: 'ما معنى هذه الكلمة؟' } },
  { id: 'h2-youqu', hanzi: '有趣', pinyin: 'yǒuqù', pinyinPlain: 'youqu', tones: [3, 4], arabic: 'ممتع / شيّق', english: 'interesting', pos: 'صفة', unit: 4, hskLevel: 2, example: { hanzi: '这本书非常有趣。', pinyin: 'Zhè běn shū fēicháng yǒuqù.', arabic: 'هذا الكتاب شيّق جدًا.' } },
  { id: 'h2-geng', hanzi: '更', pinyin: 'gèng', pinyinPlain: 'geng', tones: [4], arabic: 'أكثر / بدرجة أكبر', english: 'even more', pos: 'ظرف', unit: 4, hskLevel: 2, example: { hanzi: '明天会更好！', pinyin: 'Míngtiān huì gèng hǎo!', arabic: 'غدًا سيكون أفضل!' } },
];

export const HSK2_EXTRA_UNITS: UnitMeta[] = [
  {
    id: 3,
    titleAr: 'العمل والمدينة والمواعيد',
    titleZh: '工作与城市',
    descriptionAr: 'تحدث عن الشركة والاجتماعات والمترو والمطار والمسافة بـ 离...远/近.',
    color: '#B45309',
    iconName: 'Compass',
    grammarTag: 'المسافة 离 · المواعيد',
  },
  {
    id: 4,
    titleAr: 'الخطط والمثابرة والتطور الشخصي',
    titleZh: '计划与梦想',
    descriptionAr: 'عبّر عن أهدافك وأحلامك والتطور المستمر باستخدام 越来越 و 打算 و 只要...就.',
    color: '#7E22CE',
    iconName: 'Sparkles',
    grammarTag: '越来越 · 只要…就…',
  },
];

export const HSK2_EXTRA_LESSONS: Lesson[] = [
  {
    id: 'hsk2-d7', hskLevel: 2, dayNumber: 7, estimatedMinutes: 40, unitId: 3, order: 1,
    titleAr: 'في الشركة والاجتماع', titleZh: '公司和会议',
    subtitleAr: 'مفردات بيئة العمل والالتزام بالمواعيد دون تأخير.',
    wordIds: ['h2-gongsi', 'h2-jingli', 'h2-shangban', 'h2-chidao', 'h2-huiyi'], xpReward: 45,
    grammarNote: {
      titleAr: 'التعبير عن البداية والالتزام في العمل',
      pattern: 'الفاعل + في مكان + فعل | من/على وشك + الفعل',
      explanationAr: 'استخدم 在 + مكان العمل + الفعل لوصف روتين الشركة والاجتماعات اليومية.',
      examples: [
        { hanzi: '我在一家公司上班。', pinyin: 'Wǒ zài yī jiā gōngsī shàngbān.', arabic: 'أعمل في شركة.' },
        { hanzi: '对不起，我迟到了。', pinyin: 'Duìbuqǐ, wǒ chídào le.', arabic: 'آسف، لقد تأخرت.' },
      ],
    },
    exercises: [
      { id: 'h2-d7-e1', type: 'meaning_match', promptAr: 'ما معنى 迟到؟', options: [{ id: 'a', label: 'يتأخر عن الموعد' }, { id: 'b', label: 'يصل مبكرًا' }, { id: 'c', label: 'يسافر' }], correctOptionId: 'a', explanationAr: '迟到 تعني التأخر عن الدوام أو الموعد.' },
      { id: 'h2-d7-e2', type: 'stroke_check', promptAr: 'ارسم رمز 会 (اجتماع/يعرف):', targetChar: '会', explanationAr: 'السقف العلوي أولًا ثم الخطوط السفلية.' },
    ],
  },
  {
    id: 'hsk2-d8', hskLevel: 2, dayNumber: 8, estimatedMinutes: 40, unitId: 3, order: 2,
    titleAr: 'المترو والمطار والفندق', titleZh: '地铁和宾馆',
    subtitleAr: 'إدارة تنقلاتك في المدن الصينية وحجز الفندق وخدمة العملاء.',
    wordIds: ['h2-ditie', 'h2-jichang', 'h2-binguang', 'h2-fuwuyuan', 'h2-xinzhao'], xpReward: 45,
    grammarNote: {
      titleAr: 'مكمل النتيجة البسيط 到 مع البحث والوصول',
      pattern: 'فعل + 到 (找到 وجد / 看到 رأى / 迟到 تأخر)',
      explanationAr: 'إضافة 到 بعد الفعل تؤكد نجاح الفعل أو الوصول للنتيجة المطلوبة.',
      examples: [
        { hanzi: '我找到宾馆了！', pinyin: 'Wǒ zhǎodào bīnguǎn le!', arabic: 'لقد وجدت الفندق!' },
      ],
    },
    exercises: [
      { id: 'h2-d8-e1', type: 'meaning_match', promptAr: 'ما معنى 地铁؟', options: [{ id: 'a', label: 'مترو الأنفاق' }, { id: 'b', label: 'حافلة' }, { id: 'c', label: 'طائرة' }], correctOptionId: 'a', explanationAr: '地铁 تعني المترو تحت الأرض.' },
      { id: 'h2-d8-e2', type: 'stroke_check', promptAr: 'ارسم رمز 找 (يبحث/يجد):', targetChar: '找', explanationAr: 'جذر اليد 扌 في اليسار ثم 戈.' },
    ],
  },
  {
    id: 'hsk2-d9', hskLevel: 2, dayNumber: 9, estimatedMinutes: 40, unitId: 3, order: 3,
    titleAr: 'قياس المسافات بـ 离', titleZh: '离这儿很近',
    subtitleAr: 'كيف تسأل وتجيب عن بُعد أو قرب الأماكن ومواعيد البدء.',
    wordIds: ['h2-li', 'h2-jin', 'h2-yuan', 'h2-shijian', 'h2-kaishi'], xpReward: 45,
    grammarNote: {
      titleAr: 'قاعدة المسافة الزمنية والمكانية بـ 离',
      pattern: 'المكان A + 离 + المكان B + 很近 / 很远',
      explanationAr: 'نستخدم حرف الجر 离 لقياس المسافة بين مكانين أو لحظتين زمنيتين بدقة.',
      examples: [
        { hanzi: '我家离公司很近。', pinyin: 'Wǒ jiā lí gōngsī hěn jìn.', arabic: 'بيتي قريب جدًا من الشركة.' },
        { hanzi: '机场离市区远不远？', pinyin: 'Jīchǎng lí shìqū yuǎn bu yuǎn?', arabic: 'هل المطار بعيد عن وسط المدينة؟' },
      ],
    },
    exercises: [
      { id: 'h2-d9-e1', type: 'meaning_match', promptAr: 'أي حرف يُستخدم للربط بين مكانين لبيان المسافة؟', options: [{ id: 'a', label: '离' }, { id: 'b', label: '比' }, { id: 'c', label: '的' }], correctOptionId: 'a', explanationAr: 'التركيب الرسمي هو A 离 B 很近/很远.' },
      { id: 'h2-d9-e2', type: 'stroke_check', promptAr: 'ارسم رمز 近 (قريب):', targetChar: '近', explanationAr: 'الجزء الداخلي 斤 ثم مسار المشي 辶.' },
    ],
  },
  {
    id: 'hsk2-d10', hskLevel: 2, dayNumber: 10, estimatedMinutes: 40, unitId: 4, order: 1,
    titleAr: 'الخطط والتطور المستمر', titleZh: '越来越好',
    subtitleAr: 'عبّر عن خططك بـ 打算 وآمالك بـ 希望 والتطور بـ 越来越.',
    wordIds: ['h2-dasuan', 'h2-xiwang', 'h2-juede', 'h2-yuelaiyue', 'h2-geng'], xpReward: 50,
    grammarNote: {
      titleAr: 'التطور التدريجي بـ 越来越',
      pattern: 'الفاعل + 越来越 + صفة (دون 很!)',
      explanationAr: 'تُعبّر 越来越 عن التزايد المستمر مع الوقت («أكثر فأكثر»)، ومثل 比 لا نضع معها 很.',
      examples: [
        { hanzi: '我的汉语越来越好。', pinyin: 'Wǒ de Hànyǔ yuèláiyuè hǎo.', arabic: 'لغتي الصينية تتحسّن أكثر فأكثر.' },
        { hanzi: '明天会更好！', pinyin: 'Míngtiān huì gèng hǎo!', arabic: 'غدًا سيكون أفضل!' },
      ],
    },
    exercises: [
      { id: 'h2-d10-e1', type: 'meaning_match', promptAr: 'ما معنى 越来越好؟', options: [{ id: 'a', label: 'أفضل فأفضل' }, { id: 'b', label: 'ليس جيدًا' }, { id: 'c', label: 'متشابه تمامًا' }], correctOptionId: 'a', explanationAr: '越来越 تعني التدرج نحو الأعلى.' },
      { id: 'h2-d10-e2', type: 'stroke_check', promptAr: 'ارسم رمز 更 (أكثر):', targetChar: '更', explanationAr: 'خط أفقي علوي ثم الإطار الوسطي فالخط المائل.' },
    ],
  },
  {
    id: 'hsk2-d11', hskLevel: 2, dayNumber: 11, estimatedMinutes: 40, unitId: 4, order: 2,
    titleAr: 'الاجتهاد والمواظبة والنجاح', titleZh: '坚持就会成功',
    subtitleAr: 'مفردات التحفيز والإنجاز وتحقيق الطموحات والأهداف.',
    wordIds: ['h2-nuli', 'h2-jianchi', 'h2-mengxiang', 'h2-chenggong', 'h2-wancheng'], xpReward: 50,
    grammarNote: {
      titleAr: 'الشرط التحفيزي بـ 只要……就……',
      pattern: '只要 + الشرط + 就 + النتيجة',
      explanationAr: 'تعني «ما دمت تفعل كذا فسوف يتحقق كذا» — من أقوى تراكيب التعبير في HSK 2!',
      examples: [
        { hanzi: '只要坚持，就能成功。', pinyin: 'Zhǐyào jiānchí, jiù néng chénggōng.', arabic: 'ما دمت تثابر فستنجح.' },
      ],
    },
    exercises: [
      { id: 'h2-d11-e1', type: 'meaning_match', promptAr: 'ما معنى 梦想؟', options: [{ id: 'a', label: 'حلم / طموح' }, { id: 'b', label: 'تأخير' }, { id: 'c', label: 'مطار' }], correctOptionId: 'a', explanationAr: '梦 و 梦想 تعنيان الحلم والطموح!' },
      { id: 'h2-d11-e2', type: 'stroke_check', promptAr: 'ارسم رمز 力 (قوة/اجتهاد):', targetChar: '力', explanationAr: 'حركتان قويتان: الخطاف المنحني ثم المائل.' },
    ],
  },
  {
    id: 'hsk2-d12', hskLevel: 2, dayNumber: 12, estimatedMinutes: 45, unitId: 4, order: 3,
    titleAr: 'المراجعة والانطلاق نحو HSK 3', titleZh: '复习与进步',
    subtitleAr: 'التدريب والمراجعة والاستعداد للانتقال إلى المرحلة المستقلة HSK 3.',
    wordIds: ['h2-jieshu', 'h2-lianxi', 'h2-fuxi', 'h2-yisi', 'h2-youqu'], xpReward: 60,
    grammarNote: {
      titleAr: 'تلخيص قواعد HSK 2 التأسيسية',
      pattern: '过 · 正在 · 比 · 离 · 越来越 · 因为…所以…',
      explanationAr: 'اجتزت أساسيات التواصل اليومي! اجمع بين المراجعة اليومية والتدرب الصوتي للانتقال بثقة إلى HSK 3.',
      examples: [
        { hanzi: '学习汉语非常有趣。', pinyin: 'Xuéxí Hànyǔ fēicháng yǒuqù.', arabic: 'تعلّم الصينية ممتع للغاية.' },
      ],
    },
    exercises: [
      { id: 'h2-d12-e1', type: 'meaning_match', promptAr: 'ما معنى 复习؟', options: [{ id: 'a', label: 'يراجع الدروس' }, { id: 'b', label: 'ينتهي' }, { id: 'c', label: 'يسأل عن السعر' }], correctOptionId: 'a', explanationAr: '复习 تعني المراجعة المنتظمة.' },
      { id: 'h2-d12-e2', type: 'stroke_check', promptAr: 'ارسم رمز 习 (يتدرب):', targetChar: '习', explanationAr: 'الخط المنحني العلوي ثم الشحطة الصاعدة.' },
    ],
  },
];
