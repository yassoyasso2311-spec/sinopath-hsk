import type { Lesson, UnitMeta, VocabWord } from '@/types/learning';
import { HSK2_EXTRA_LESSONS, HSK2_EXTRA_UNITS, HSK2_EXTRA_VOCAB } from './hsk2-extra';

export const HSK2_VOCAB: VocabWord[] = [
  // Unit 1: السفر والصحة والاتجاهات
  {
    id: 'h2-luyou', hanzi: '旅游', pinyin: 'lǚyóu', pinyinPlain: 'lvyou', tones: [3, 2],
    arabic: 'يسافر للسياحة / سياحة', english: 'to travel / tourism', pos: 'فعل', unit: 1, hskLevel: 2,
    example: { hanzi: '我想去中国旅游。', pinyin: 'Wǒ xiǎng qù Zhōngguó lǚyóu.', arabic: 'أريد السفر إلى الصين للسياحة.' },
  },
  {
    id: 'h2-bing', hanzi: '生病', pinyin: 'shēngbìng', pinyinPlain: 'shengbing', tones: [1, 4],
    arabic: 'يمرض', english: 'to get sick', pos: 'فعل', unit: 1, hskLevel: 2,
    example: { hanzi: '他昨天生病了，今天好多了。', pinyin: 'Tā zuótiān shēngbìng le, jīntiān hǎo duō le.', arabic: 'مرض أمس، واليوم تحسّن كثيراً.' },
  },
  {
    id: 'h2-shenti', hanzi: '身体', pinyin: 'shēntǐ', pinyinPlain: 'shenti', tones: [1, 3],
    arabic: 'جسم / صحة', english: 'body / health', pos: 'اسم', unit: 1, hskLevel: 2,
    example: { hanzi: '你身体怎么样？', pinyin: 'Nǐ shēntǐ zěnmeyàng?', arabic: 'كيف حال صحتك؟' },
  },
  {
    id: 'h2-yao-med', hanzi: '药', pinyin: 'yào', pinyinPlain: 'yao', tones: [4],
    arabic: 'دواء', english: 'medicine', pos: 'اسم', unit: 1, hskLevel: 2,
    example: { hanzi: '医生说要多喝水，按时吃药。', pinyin: 'Yīshēng shuō yào duō hē shuǐ, ànshí chī yào.', arabic: 'قال الطبيب اشرب ماءً كثيراً وتناول الدواء في موعده.' },
  },
  {
    id: 'h2-xiuxi', hanzi: '休息', pinyin: 'xiūxi', pinyinPlain: 'xiuxi', tones: [1, 5],
    arabic: 'يستريح', english: 'to rest', pos: 'فعل', unit: 1, hskLevel: 2,
    example: { hanzi: '你太累了，休息一下吧。', pinyin: 'Nǐ tài lèi le, xiūxi yíxià ba.', arabic: 'أنت متعب جداً، استرح قليلاً.' },
  },
  {
    id: 'h2-fujin', hanzi: '附近', pinyin: 'fùjìn', pinyinPlain: 'fujin', tones: [4, 4],
    arabic: 'بالقرب من / الجوار', english: 'nearby', pos: 'مكان', unit: 1, hskLevel: 2,
    example: { hanzi: '学校附近有一个商店。', pinyin: 'Xuéxiào fùjìn yǒu yí gè shāngdiàn.', arabic: 'يوجد متجر بالقرب من المدرسة.' },
  },
  {
    id: 'h2-wang', hanzi: '往', pinyin: 'wǎng', pinyinPlain: 'wang', tones: [3],
    arabic: 'نحو / باتجاه', english: 'towards', pos: 'حرف جر', unit: 1, hskLevel: 2,
    example: { hanzi: '往前走五分钟就到了。', pinyin: 'Wǎng qián zǒu wǔ fēnzhōng jiù dào le.', arabic: 'امشِ للأمام خمس دقائق وستصل.' },
  },
  {
    id: 'h2-lu', hanzi: '路', pinyin: 'lù', pinyinPlain: 'lu', tones: [4],
    arabic: 'طريق / شارع', english: 'road / way', pos: 'اسم', unit: 1, hskLevel: 2,
    measureWord: { hanzi: '条', pinyin: 'tiáo', arabic: 'للشوارع والطرق' },
    example: { hanzi: '这条路很安静。', pinyin: 'Zhè tiáo lù hěn ānjìng.', arabic: 'هذا الطريق هادئ جداً.' },
  },
  {
    id: 'h2-piao', hanzi: '票', pinyin: 'piào', pinyinPlain: 'piao', tones: [4],
    arabic: 'تذكرة', english: 'ticket', pos: 'اسم', unit: 1, hskLevel: 2,
    measureWord: { hanzi: '张', pinyin: 'zhāng', arabic: 'للتذاكر والأوراق' },
    example: { hanzi: '我买了两张火车票。', pinyin: 'Wǒ mǎi le liǎng zhāng huǒchēpiào.', arabic: 'اشتريت تذكرتي قطار.' },
  },
  {
    id: 'h2-zhunbei', hanzi: '准备', pinyin: 'zhǔnbèi', pinyinPlain: 'zhunbei', tones: [3, 4],
    arabic: 'يستعد / يجهّز', english: 'to prepare', pos: 'فعل', unit: 1, hskLevel: 2,
    example: { hanzi: '我正在准备明天的考试。', pinyin: 'Wǒ zhèngzài zhǔnbèi míngtiān de kǎoshì.', arabic: 'أنا أستعد الآن لامتحان الغد.' },
  },
  {
    id: 'h2-kaoshi', hanzi: '考试', pinyin: 'kǎoshì', pinyinPlain: 'kaoshi', tones: [3, 4],
    arabic: 'امتحان / اختبار', english: 'exam / test', pos: 'اسم', unit: 1, hskLevel: 2,
    measureWord: { hanzi: '次', pinyin: 'cì', arabic: 'للمرات والاختبارات' },
    example: { hanzi: '下周有中文考试。', pinyin: 'Xià zhōu yǒu Zhōngwén kǎoshì.', arabic: 'الأسبوع القادم يوجد اختبار لغة صينية.' },
  },
  {
    id: 'h2-guo', hanzi: '过', pinyin: 'guo', pinyinPlain: 'guo', tones: [5],
    arabic: 'سبق أن (تجربة ماضية)', english: 'experience particle', pos: 'أداة', unit: 1, hskLevel: 2,
    example: { hanzi: '我去过北京。', pinyin: 'Wǒ qù guo Běijīng.', arabic: 'سبق أن زرت بكين.' },
  },
  {
    id: 'h2-zhengzai', hanzi: '正在', pinyin: 'zhèngzài', pinyinPlain: 'zhengzai', tones: [4, 4],
    arabic: 'الآن (حدث مستمر)', english: 'currently / -ing', pos: 'ظرف', unit: 1, hskLevel: 2,
    example: { hanzi: '我正在学习汉字。', pinyin: 'Wǒ zhèngzài xuéxí Hànzì.', arabic: 'أنا أتعلم الرموز الصينية الآن.' },
  },
  {
    id: 'h2-zuo-right', hanzi: '右边', pinyin: 'yòubian', pinyinPlain: 'youbian', tones: [4, 5],
    arabic: 'الجانب الأيمن', english: 'right side', pos: 'اتجاه', unit: 1, hskLevel: 2,
    example: { hanzi: '医院在学校右边。', pinyin: 'Yīyuàn zài xuéxiào yòubian.', arabic: 'المستشفى على يمين المدرسة.' },
  },
  {
    id: 'h2-zuobian', hanzi: '左边', pinyin: 'zuǒbian', pinyinPlain: 'zuobian', tones: [3, 5],
    arabic: 'الجانب الأيسر', english: 'left side', pos: 'اتجاه', unit: 1, hskLevel: 2,
    example: { hanzi: '书店在左边。', pinyin: 'Shūdiàn zài zuǒbian.', arabic: 'المكتبة على اليسار.' },
  },

  // Unit 2: الهوايات والمقارنات والربط
  {
    id: 'h2-bi', hanzi: '比', pinyin: 'bǐ', pinyinPlain: 'bi', tones: [3],
    arabic: 'أكثر من / مقارنة بـ', english: 'compared with (than)', pos: 'حرف جر', unit: 2, hskLevel: 2,
    example: { hanzi: '今天比昨天热。', pinyin: 'Jīntiān bǐ zuótiān rè.', arabic: 'اليوم أحرّ من أمس.' },
  },
  {
    id: 'h2-geng', hanzi: '更', pinyin: 'gèng', pinyinPlain: 'geng', tones: [4],
    arabic: 'أكثر / بصورة أكبر', english: 'even more', pos: 'ظرف', unit: 2, hskLevel: 2,
    example: { hanzi: '这个更好看。', pinyin: 'Zhège gèng hǎokàn.', arabic: 'هذا أجمل بكثير.' },
  },
  {
    id: 'h2-yinwei', hanzi: '因为', pinyin: 'yīnwèi', pinyinPlain: 'yinwei', tones: [1, 4],
    arabic: 'لأن / بسبب', english: 'because', pos: 'رابط', unit: 2, hskLevel: 2,
    example: { hanzi: '因为下雨，所以我没去。', pinyin: 'Yīnwèi xià yǔ, suǒyǐ wǒ méi qù.', arabic: 'لأن السماء أمطرت، لم أذهب.' },
  },
  {
    id: 'h2-suoyi', hanzi: '所以', pinyin: 'suǒyǐ', pinyinPlain: 'suoyi', tones: [3, 3],
    arabic: 'لذلك / إذن', english: 'so / therefore', pos: 'رابط', unit: 2, hskLevel: 2,
    example: { hanzi: '我喜欢中国菜，所以经常吃。', pinyin: 'Wǒ xǐhuan Zhōngguó cài, suǒyǐ jīngcháng chī.', arabic: 'أحب الطعام الصيني، لذلك آكله كثيراً.' },
  },
  {
    id: 'h2-suiran', hanzi: '虽然', pinyin: 'suīrán', pinyinPlain: 'suiran', tones: [1, 2],
    arabic: 'رغم أن / على الرغم من', english: 'although', pos: 'رابط', unit: 2, hskLevel: 2,
    example: { hanzi: '虽然中文很难，但是很有意思。', pinyin: 'Suīrán Zhōngwén hěn nán, dànshì hěn yǒuyìsi.', arabic: 'رغم أن الصينية صعبة، لكنها ممتعة جداً.' },
  },
  {
    id: 'h2-danshi', hanzi: '但是', pinyin: 'dànshì', pinyinPlain: 'danshi', tones: [4, 4],
    arabic: 'لكن / ولكن', english: 'but / however', pos: 'رابط', unit: 2, hskLevel: 2,
    example: { hanzi: '我想去，但是没有时间。', pinyin: 'Wǒ xiǎng qù, dànshì méiyǒu shíjiān.', arabic: 'أرغب بالذهاب، لكن ليس لديّ وقت.' },
  },
  {
    id: 'h2-yundong', hanzi: '运动', pinyin: 'yùndòng', pinyinPlain: 'yundong', tones: [4, 4],
    arabic: 'رياضة / يمارس الرياضة', english: 'sport / exercise', pos: 'اسم', unit: 2, hskLevel: 2,
    example: { hanzi: '每天运动对身体好。', pinyin: 'Měitiān yùndòng duì shēntǐ hǎo.', arabic: 'الرياضة يومياً مفيدة للصحة.' },
  },
  {
    id: 'h2-paobu', hanzi: '跑步', pinyin: 'pǎobù', pinyinPlain: 'paobu', tones: [3, 4],
    arabic: 'يركض / جري', english: 'to run / jog', pos: 'فعل', unit: 2, hskLevel: 2,
    example: { hanzi: '我早上喜欢跑步。', pinyin: 'Wǒ zǎoshang xǐhuan pǎobù.', arabic: 'أحب الجري في الصباح.' },
  },
  {
    id: 'h2-changge', hanzi: '唱歌', pinyin: 'chànggē', pinyinPlain: 'changge', tones: [4, 1],
    arabic: 'يغني', english: 'to sing', pos: 'فعل', unit: 2, hskLevel: 2,
    example: { hanzi: '她唱歌很好听。', pinyin: 'Tā chànggē hěn hǎotīng.', arabic: 'صوتها جميل جداً في الغناء.' },
  },
  {
    id: 'h2-shijian', hanzi: '时间', pinyin: 'shíjiān', pinyinPlain: 'shijian', tones: [2, 1],
    arabic: 'وقت', english: 'time', pos: 'اسم', unit: 2, hskLevel: 2,
    example: { hanzi: '你今天有时间吗？', pinyin: 'Nǐ jīntiān yǒu shíjiān ma?', arabic: 'هل لديك وقت اليوم؟' },
  },
  {
    id: 'h2-keyi', hanzi: '可以', pinyin: 'kěyǐ', pinyinPlain: 'keyi', tones: [3, 3],
    arabic: 'يمكن / مسموح', english: 'can / may', pos: 'فعل', unit: 2, hskLevel: 2,
    example: { hanzi: '这里可以坐吗？', pinyin: 'Zhèlǐ kěyǐ zuò ma?', arabic: 'هل يمكن الجلوس هنا؟' },
  },
  {
    id: 'h2-yinggai', hanzi: '应该', pinyin: 'yīnggāi', pinyinPlain: 'yinggai', tones: [1, 1],
    arabic: 'ينبغي / يجب أن', english: 'should / ought to', pos: 'فعل', unit: 2, hskLevel: 2,
    example: { hanzi: '你应该早点休息。', pinyin: 'Nǐ yīnggāi zǎodiǎn xiūxi.', arabic: 'يجب أن تستريح مبكراً.' },
  },
  {
    id: 'h2-juede', hanzi: '觉得', pinyin: 'juéde', pinyinPlain: 'juede', tones: [2, 5],
    arabic: 'يشعر / يعتقد', english: 'to feel / think', pos: 'فعل', unit: 2, hskLevel: 2,
    example: { hanzi: '我觉得汉语很有趣。', pinyin: 'Wǒ juéde Hànyǔ hěn yǒuqù.', arabic: 'أشعر أن اللغة الصينية ممتعة جداً.' },
  },
  {
    id: 'h2-jingchang', hanzi: '经常', pinyin: 'jīngcháng', pinyinPlain: 'jingchang', tones: [1, 2],
    arabic: 'غالباً / باستمرار', english: 'often', pos: 'ظرف', unit: 2, hskLevel: 2,
    example: { hanzi: '我经常去图书馆看书。', pinyin: 'Wǒ jīngcháng qù túshūguǎn kànshū.', arabic: 'أذهب للمكتبة للقراءة غالباً.' },
  },
  {
    id: 'h2-bangzhu', hanzi: '帮助', pinyin: 'bāngzhù', pinyinPlain: 'bangzhu', tones: [1, 4],
    arabic: 'يساعد / مساعدة', english: 'to help', pos: 'فعل', unit: 2, hskLevel: 2,
    example: { hanzi: '谢谢你帮助我！', pinyin: 'Xièxie nǐ bāngzhù wǒ!', arabic: 'شكراً لمساعدتك لي!' },
  },
  ...HSK2_EXTRA_VOCAB,
];

export const HSK2_UNITS: UnitMeta[] = [
  {
    id: 1,
    titleAr: 'السفر والصحة والاتجاهات',
    titleZh: '旅游与健康',
    descriptionAr: 'خطط لرحلتك، اسأل عن الاتجاهات، وتحدث عن التجارب الماضية والحدث المستمر.',
    color: '#1D4ED8',
    iconName: 'Compass',
    grammarTag: 'التجربة بـ 过 · الاستمرار بـ 正在',
  },
  {
    id: 2,
    titleAr: 'المقارنات والهوايات وربط الجمل',
    titleZh: '比较与表达',
    descriptionAr: 'ارفع مستواك بالمقارنة باستخدام 比 وربط الأفكار بـ 因为...所以 و 虽然...但是.',
    color: '#1D7A63',
    iconName: 'Sparkles',
    grammarTag: 'المقارنة بـ 比 · الروابط المنطقية',
  },
  ...HSK2_EXTRA_UNITS,
];

export const HSK2_LESSONS: Lesson[] = [
  {
    id: 'hsk2-d1',
    hskLevel: 2,
    dayNumber: 1,
    estimatedMinutes: 35,
    unitId: 1,
    order: 1,
    titleAr: 'خطط السفر والتجارب السابقة',
    titleZh: '我去过北京',
    subtitleAr: 'استخدم 过 للتحدث عن الأماكن التي سبق أن زرتها والرحلات.',
    wordIds: ['h2-luyou', 'h2-piao', 'h2-guo', 'h2-zhunbei', 'h2-kaoshi'],
    xpReward: 40,
    grammarNote: {
      titleAr: 'أداة التجربة الماضية 过 (guo)',
      pattern: 'الفاعل + الفعل + 过 + المفعول به',
      explanationAr:
        'تُضاف 过 مباشرة بعد الفعل للدلالة على أنك جرّبت هذا الفعل ولو مرة واحدة في حياتك! وللنفي نضع 没 قبل الفعل (我没去过中国).',
      examples: [
        { hanzi: '我去过北京。', pinyin: 'Wǒ qù guo Běijīng.', arabic: 'سبق أن زرت بكين.' },
        { hanzi: '你买过火车票吗？', pinyin: 'Nǐ mǎi guo huǒchēpiào ma?', arabic: 'هل سبق أن اشتريت تذكرة قطار؟' },
      ],
    },
    exercises: [
      {
        id: 'h2-d1-e1',
        type: 'meaning_match',
        promptAr: 'ماذا تعني الجملة 我去过中国؟',
        options: [
          { id: 'a', label: 'أنا ذاهب الآن للصين' },
          { id: 'b', label: 'سبق أن زرت الصين' },
          { id: 'c', label: 'أريد السفر للصين غداً' },
        ],
        correctOptionId: 'b',
        explanationAr: 'وجود 过 بعد الفعل 去 يعني أنك خضت تجربة زيارة الصين من قبل.',
      },
      {
        id: 'h2-d1-e2',
        type: 'sentence_builder',
        promptAr: 'رتّب: "اشتريت تذكرتي قطار"',
        tiles: ['火车票', '两张', '买了', '我'],
        correctOrder: ['我', '买了', '两张', '火车票'],
        explanationAr: 'أداة العد للتذاكر والأوراق المسطحة هي 张.',
      },
      {
        id: 'h2-d1-e3',
        type: 'listen_choice',
        promptAr: 'استمع وحدد معنى الجملة:',
        audioText: '我想去中国旅游',
        options: [
          { id: 'a', label: 'أريد السفر للصين للسياحة' },
          { id: 'b', label: 'أدرس اللغة الصينية' },
          { id: 'c', label: 'أستعد للاختبار' },
        ],
        correctOptionId: 'a',
        explanationAr: '旅游 تعني السياحة والسفر.',
      },
    ],
  },
  {
    id: 'hsk2-d2',
    hskLevel: 2,
    dayNumber: 2,
    estimatedMinutes: 35,
    unitId: 1,
    order: 2,
    titleAr: 'الصحة والراحة وزيارة الطبيب',
    titleZh: '你身体怎么样',
    subtitleAr: 'تحدث عن صحتك واطلب الراحة وتناول الدواء بوضوح.',
    wordIds: ['h2-bing', 'h2-shenti', 'h2-yao-med', 'h2-xiuxi', 'h2-zhengzai'],
    xpReward: 40,
    grammarNote: {
      titleAr: 'وصف الفعل المستمر الآن بـ 正在',
      pattern: 'الفاعل + 正在 + الفعل + المفعول به',
      explanationAr:
        'تشبه زمن المضارع المستمر (ing) في الإنجليزية! ضع 正在 قبل الفعل لتوضح أن الحدث يقع في هذه اللحظة تحديداً.',
      examples: [
        { hanzi: '我正在休息。', pinyin: 'Wǒ zhèngzài xiūxi.', arabic: 'أنا أستريح الآن.' },
        { hanzi: '他正在吃药。', pinyin: 'Tā zhèngzài chī yào.', arabic: 'هو يتناول الدواء الآن.' },
      ],
    },
    exercises: [
      {
        id: 'h2-d2-e1',
        type: 'listen_choice',
        promptAr: 'استمع: ماذا يفعل الشخص الآن؟',
        audioText: '我正在学习汉字',
        options: [
          { id: 'a', label: 'يتعلم الرموز الصينية الآن' },
          { id: 'b', label: 'ينام الآن' },
          { id: 'c', label: 'يتناول الدواء' },
        ],
        correctOptionId: 'a',
        explanationAr: '正在 + 学习 = يدرس الآن.',
      },
      {
        id: 'h2-d2-e2',
        type: 'meaning_match',
        promptAr: 'ما الفعل الصيني الذي نستخدمه مع "تناول الدواء" (药)؟',
        options: [
          { id: 'a', label: '吃药', sub: 'حرفياً: يأكل الدواء' },
          { id: 'b', label: '看药', sub: 'يرى الدواء' },
          { id: 'c', label: '写药', sub: 'يكتب الدواء' },
        ],
        correctOptionId: 'a',
        explanationAr: 'في الصينية نقول دائماً 吃药 (يأكل الدواء) بدلاً من يشرب.',
      },
    ],
  },
  {
    id: 'hsk2-d3',
    hskLevel: 2,
    dayNumber: 3,
    estimatedMinutes: 30,
    unitId: 1,
    order: 3,
    titleAr: 'الاتجاهات ووصف الطريق',
    titleZh: '往前走',
    subtitleAr: 'يمين، يسار، بالقرب من، وكيف تصف الطريق باختصار.',
    wordIds: ['h2-fujin', 'h2-wang', 'h2-lu', 'h2-zuo-right', 'h2-zuobian'],
    xpReward: 40,
    grammarNote: {
      titleAr: 'وصف الاتجاه باستخدام 往 (باتجاه)',
      pattern: '往 + اتجاه (前 / 左 / 右) + 走',
      explanationAr:
        'استخدم 往 قبل الاتجاه ثم الفعل 走 (يمشي): 往前走 (امشِ للأمام)، 往右走 (انعطف يميناً).',
      examples: [
        { hanzi: '往前走五分钟。', pinyin: 'Wǎng qián zǒu wǔ fēnzhōng.', arabic: 'امشِ للأمام خمس دقائق.' },
        { hanzi: '学校在右边。', pinyin: 'Xuéxiào zài yòubian.', arabic: 'المدرسة على اليمين.' },
      ],
    },
    exercises: [
      {
        id: 'h2-d3-e1',
        type: 'meaning_match',
        promptAr: 'ما معنى 附近؟',
        options: [
          { id: 'a', label: 'بعيد جداً' },
          { id: 'b', label: 'بالقرب من / في الجوار' },
          { id: 'c', label: 'أمس' },
        ],
        correctOptionId: 'b',
        explanationAr: '附近 تعني قريب/بجوار وتأتي بعد اسم المكان: 学校附近.',
      },
      {
        id: 'h2-d3-e2',
        type: 'sentence_builder',
        promptAr: 'رتّب: "المستشفى على يمين المدرسة"',
        tiles: ['右边', '学校', '在', '医院'],
        correctOrder: ['医院', '在', '学校', '右边'],
        explanationAr: 'الشيء + 在 + المرجع + الاتجاه.',
      },
    ],
  },
  {
    id: 'hsk2-d4',
    hskLevel: 2,
    dayNumber: 4,
    estimatedMinutes: 35,
    unitId: 2,
    order: 1,
    titleAr: 'أسلوب المقارنة باستخدام 比 و 更',
    titleZh: '今天比昨天热',
    subtitleAr: 'قارن بين الطقس والأسعار والمهارات بسهولة.',
    wordIds: ['h2-bi', 'h2-geng', 'h2-shijian', 'h2-juede', 'h2-jingchang'],
    xpReward: 45,
    grammarNote: {
      titleAr: 'صيغة المقارنة الذهبية في HSK 2',
      pattern: 'A + 比 + B + الصفة   (انتبه: لا تضع 很!)',
      explanationAr:
        'في جملة المقارنة بـ 比 نمنع وضع 很 قبل الصفة! نقول 今天比昨天热، وليس 今天比昨天很热. وإذا أردت تأكيد الزيادة استخدم 更.',
      examples: [
        { hanzi: '今天比昨天热。', pinyin: 'Jīntiān bǐ zuótiān rè.', arabic: 'اليوم أحرّ من أمس.' },
        { hanzi: '我觉得这个更好。', pinyin: 'Wǒ juéde zhège gèng hǎo.', arabic: 'أشعر أن هذا أفضل.' },
      ],
    },
    exercises: [
      {
        id: 'h2-d4-e1',
        type: 'meaning_match',
        promptAr: 'أي جملة مقارنة صحيحة نحوياً؟',
        options: [
          { id: 'a', label: '他比我很高。' },
          { id: 'b', label: '他比我高。' },
          { id: 'c', label: '他很比我高。' },
        ],
        correctOptionId: 'b',
        explanationAr: 'ممنوع وضع 很 مع أسلوب المقارنة 比!',
      },
      {
        id: 'h2-d4-e2',
        type: 'sentence_builder',
        promptAr: 'رتّب: "اليوم أحرّ من أمس"',
        tiles: ['热', '昨天', '比', '今天'],
        correctOrder: ['今天', '比', '昨天', '热'],
        explanationAr: 'A + 比 + B + الصفة.',
      },
    ],
  },
  {
    id: 'hsk2-d5',
    hskLevel: 2,
    dayNumber: 5,
    estimatedMinutes: 35,
    unitId: 2,
    order: 2,
    titleAr: 'السبب والنتيجة والتناقض',
    titleZh: '因为……所以……',
    subtitleAr: 'اربط جملك بطلاقة باستخدام 因为...所以 و 虽然...但是.',
    wordIds: ['h2-yinwei', 'h2-suoyi', 'h2-suiran', 'h2-danshi', 'h2-bangzhu'],
    xpReward: 45,
    grammarNote: {
      titleAr: 'أزواج الربط الثنائية الشهيرة',
      pattern: '因为 (لأن) ... 所以 (لذلك)  |  虽然 (رغم أن) ... 但是 (لكن)',
      explanationAr:
        'في الصينية يمكن استخدام الكلمتين معاً في نفس الجملة لتوضيح العلاقة المنطقية بين السبب والنتيجة أو الاستدراك بكل سلاسة.',
      examples: [
        { hanzi: '因为下雨，所以我没去。', pinyin: 'Yīnwèi xià yǔ, suǒyǐ wǒ méi qù.', arabic: 'لأن السماء أمطرت، لم أذهب.' },
        { hanzi: '虽然难，但是很有意思。', pinyin: 'Suīrán nán, dànshì hěn yǒuyìsi.', arabic: 'رغم الصعوبة، إلا أنه ممتع جداً.' },
      ],
    },
    exercises: [
      {
        id: 'h2-d5-e1',
        type: 'meaning_match',
        promptAr: 'ما الكلمة التي تكمل زوج 虽然 ... ؟',
        options: [
          { id: 'a', label: '所以', sub: 'لذلك' },
          { id: 'b', label: '但是', sub: 'لكن' },
          { id: 'c', label: '因为', sub: 'لأن' },
        ],
        correctOptionId: 'b',
        explanationAr: 'الزوج الثنائي الثابت هو 虽然 ... 但是 (رغم أن ... لكن).',
      },
      {
        id: 'h2-d5-e2',
        type: 'listen_choice',
        promptAr: 'استمع للجملة: ما السبب؟',
        audioText: '因为下雨，所以我没去',
        options: [
          { id: 'a', label: 'لأن السماء أمطرت' },
          { id: 'b', label: 'لأنه مريض' },
          { id: 'c', label: 'لأنه مشغول جداً' },
        ],
        correctOptionId: 'a',
        explanationAr: '下雨 تعني هطول المطر.',
      },
    ],
  },
  {
    id: 'hsk2-d6',
    hskLevel: 2,
    dayNumber: 6,
    estimatedMinutes: 35,
    unitId: 2,
    order: 3,
    titleAr: 'الهوايات والنصيحة والالتزام',
    titleZh: '运动与应该',
    subtitleAr: 'الرياضة، الجري، الغناء، والتفريق بين 可以 و 应该.',
    wordIds: ['h2-yundong', 'h2-paobu', 'h2-changge', 'h2-keyi', 'h2-yinggai'],
    xpReward: 45,
    grammarNote: {
      titleAr: 'النصيحة بـ 应该 والإذن بـ 可以',
      pattern: '可以 = مسموح/يمكن · 应该 = ينبغي/يُستحسن',
      explanationAr:
        'استخدم 可以 عند طلب الإذن أو السؤال عمّا هو متاح، واستخدم 应该 لإعطاء نصيحة إيجابية مثل 你应该多运动 (ينبغي أن تمارس الرياضة كثيراً).',
      examples: [
        { hanzi: '你应该早点休息。', pinyin: 'Nǐ yīnggāi zǎodiǎn xiūxi.', arabic: 'يجب أن تستريح مبكراً.' },
        { hanzi: '我喜欢跑步和唱歌。', pinyin: 'Wǒ xǐhuan pǎobù hé chànggē.', arabic: 'أحب الجري والغناء.' },
      ],
    },
    exercises: [
      {
        id: 'h2-d6-e1',
        type: 'meaning_match',
        promptAr: 'أي كلمة تعني "ينبغي / يجب أن" لتقديم نصيحة؟',
        options: [
          { id: 'a', label: '应该', sub: 'yīnggāi' },
          { id: 'b', label: '跑步', sub: 'pǎobù' },
          { id: 'c', label: '唱歌', sub: 'chànggē' },
        ],
        correctOptionId: 'a',
        explanationAr: '应该 تُستخدم للنصح والالتزام الأخلاقي أو العملي.',
      },
      {
        id: 'h2-d6-e2',
        type: 'sentence_builder',
        promptAr: 'رتّب: "يجب أن تستريح مبكراً"',
        tiles: ['休息', '早点', '应该', '你'],
        correctOrder: ['你', '应该', '早点', '休息'],
        explanationAr: 'الفاعل + 应该 + الظرف (早点) + الفعل.',
      },
    ],
  },
  ...HSK2_EXTRA_LESSONS,
];

export const HSK_EXTENDED_ROADMAP = [
  { level: 2, band: 'المبتدئ ٢', titleAr: 'الحياة اليومية والمقارنات', totalWords: 1272, newWords: 772, chars: 600, targetHours: 120, status: 'starter' as const },
  { level: 3, band: 'المبتدئ ٣', titleAr: 'السفر والعمل والتعبير الواضح', totalWords: 2245, newWords: 973, chars: 900, targetHours: 220, status: 'planned' as const },
  { level: 4, band: 'المتوسط ٤', titleAr: 'المناقشات العامة والثقافة', totalWords: 3245, newWords: 1000, chars: 1200, targetHours: 320, status: 'planned' as const },
  { level: 5, band: 'المتوسط ٥', titleAr: 'الإعلام والمواضيع المجتمعية', totalWords: 4316, newWords: 1071, chars: 1500, targetHours: 420, status: 'planned' as const },
  { level: 6, band: 'المتوسط ٦', titleAr: 'التعبير السلس والأكاديمي', totalWords: 5456, newWords: 1140, chars: 1800, targetHours: 500, status: 'planned' as const },
  { level: 7, band: 'المتقدم ٧–٩', titleAr: 'الإتقان العالي والترجمة', totalWords: 11092, newWords: 5636, chars: 3000, targetHours: 600, status: 'planned' as const },
];
