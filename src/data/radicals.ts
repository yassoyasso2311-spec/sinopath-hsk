import { HSK1_CHARACTERS } from '@/data/characters';
import { ALL_LESSONS, ALL_VOCAB } from '@/data/catalog';
import type { CharacterEntry, VocabWord } from '@/types/learning';

export type RadicalCategory = 'all' | 'human' | 'nature' | 'speech' | 'action' | 'daily';

export interface RadicalCategoryMeta {
  key: RadicalCategory;
  labelAr: string;
  descriptionAr: string;
}

export const RADICAL_CATEGORIES: RadicalCategoryMeta[] = [
  { key: 'all', labelAr: 'كل الجذور', descriptionAr: 'جميع الجذور الصينية مصنفة حسب المعنى والجذر الأساسي' },
  { key: 'human', labelAr: 'الإنسان والجسد', descriptionAr: 'الضمائر، العائلة، الحواس، والمشاعر' },
  { key: 'nature', labelAr: 'الطبيعة والعناصر', descriptionAr: 'الماء، النار، الأشجار، الشمس، والطقس' },
  { key: 'speech', labelAr: 'الكلام والفكر', descriptionAr: 'اللغة، التعلم، الرؤية، والقيم' },
  { key: 'action', labelAr: 'الحركة والأماكن', descriptionAr: 'المشي، الأبواب، الأدوات، والاتجاهات' },
  { key: 'daily', labelAr: 'الحياة والأشياء', descriptionAr: 'الطعام، الملابس، المعادن، والأعداد' },
];

export interface CanonicalRadicalDef {
  id: string;
  glyph: string;
  variants: string[];
  pinyin: string;
  strokes: number;
  titleAr: string;
  category: Exclude<RadicalCategory, 'all'>;
  originAr: string;
  extraChars?: string[];
}

export const CANONICAL_RADICALS: CanonicalRadicalDef[] = [
  // ── Human & Body ──
  { id: 'mouth', glyph: '口', variants: [], pinyin: 'kǒu', strokes: 3, titleAr: 'الفم والكلام والطعام', category: 'human', originAr: 'صورة فم مفتوح؛ يدخل في أفعال الأكل والشرب والسماع والصوت وأدوات الاستفهام الشفهية.' },
  { id: 'person', glyph: '人', variants: ['亻'], pinyin: 'rén', strokes: 2, titleAr: 'الإنسان والأشخاص', category: 'human', originAr: 'شكل شخص يمشي بقدميه، وعندما يقف على يسار الرمز يتحول إلى 亻.' },
  { id: 'heart', glyph: '心', variants: ['忄'], pinyin: 'xīn', strokes: 4, titleAr: 'القلب والمشاعر والتفكير', category: 'human', originAr: 'تصوير للقلب؛ يظهر أسفل الرمز أو على يساره (忄) ليدل على العواطف والإدراك والسرعة.' },
  { id: 'woman', glyph: '女', variants: [], pinyin: 'nǚ', strokes: 3, titleAr: 'المرأة والعائلة', category: 'human', originAr: 'يدل على الأنثى وأفراد الأسرة من النساء والمشاعر الدافئة مثل 好 (امرأة وطفل).' },
  { id: 'hand', glyph: '手', variants: ['扌'], pinyin: 'shǒu', strokes: 4, titleAr: 'اليد والأفعال اليدوية', category: 'human', originAr: 'خمس أصابع مرسومة بشكل مبسط، وتُختصر إلى 扌 في أفعال الضرب والبحث والمسك.' },
  { id: 'eye', glyph: '目', variants: [], pinyin: 'mù', strokes: 5, titleAr: 'العين والنظر والنوم', category: 'human', originAr: 'عين مرسومة عمودياً بخطين داخليين كالجفون؛ يظهر في النظر والرؤية والنوم.' },
  { id: 'child', glyph: '子', variants: [], pinyin: 'zǐ', strokes: 3, titleAr: 'الطفل والتعلّم', category: 'human', originAr: 'صورة طفل رضيع بذراعيه الممدودتين؛ يرتبط بالطفولة والحروف والتعلم.' },
  { id: 'moon-flesh', glyph: '月', variants: [], pinyin: 'yuè / ròu', strokes: 4, titleAr: 'القمر والزمن والجسد', category: 'human', originAr: 'يجمع بين رسم الهلال (للزمن والشهر) وشكل اللحم (لأعضاء الجسد والملابس).' },
  { id: 'foot', glyph: '足', variants: ['⻊'], pinyin: 'zú', strokes: 7, titleAr: 'القدم والمشي والجري', category: 'human', originAr: 'صورة قدم تسير؛ يظهر على اليسار في أفعال الجري والمشي والطرق.' },
  { id: 'big', glyph: '大', variants: [], pinyin: 'dà', strokes: 3, titleAr: 'كبير / إنسان باسط ذراعيه', category: 'human', originAr: 'إنسان يفتح ذراعيه ليدل على الضخامة والسماء والزيادة (太 · 天).' },
  { id: 'small', glyph: '小', variants: [], pinyin: 'xiǎo', strokes: 3, titleAr: 'صغير / قليل', category: 'human', originAr: 'حبات صغيرة متناثرة؛ يظهر في كلمات الصغر والقلة.' },
  { id: 'body', glyph: '身', variants: [], pinyin: 'shēn', strokes: 7, titleAr: 'الجسم والبدن', category: 'human', originAr: 'رسم جانب جسد إنسان قائم؛ يرتبط بالصحة والبدن (身体).' },
  { id: 'father', glyph: '父', variants: [], pinyin: 'fù', strokes: 4, titleAr: 'الأب والجد', category: 'human', originAr: 'يد تحمل عصا أو رمز قيادة الأسرة؛ يظهر في 爸 (أب) و 爷 (جد).' },
  { id: 'page-head', glyph: '页', variants: [], pinyin: 'yè', strokes: 6, titleAr: 'الرأس والصفحة', category: 'human', originAr: 'صورة رأس الإنسان قديماً؛ ويُستخدم حديثاً لصفحات الكتب أيضاً.' },

  // ── Nature & Elements ──
  { id: 'water', glyph: '水', variants: ['氵'], pinyin: 'shuǐ', strokes: 4, titleAr: 'الماء والسوائل', category: 'nature', originAr: 'تيار ماء متدفق، ويتحول إلى ثلاث قطرات (氵) على يسار الرمز ليدل على السوائل والغسل والعطش.' },
  { id: 'wood', glyph: '木', variants: [], pinyin: 'mù', strokes: 4, titleAr: 'الشجرة والخشب', category: 'nature', originAr: 'شجرة بجذعها وأغصانها وجذورها؛ يرتبط بكل ما هو خشبي أو نباتي.' },
  { id: 'sun', glyph: '日', variants: [], pinyin: 'rì', strokes: 4, titleAr: 'الشمس واليوم والزمن', category: 'nature', originAr: 'قرص الشمس داخل إطار؛ يظهر في الأيام والوقت والسطوع.' },
  { id: 'fire', glyph: '火', variants: ['灬'], pinyin: 'huǒ', strokes: 4, titleAr: 'النار والحرارة والضوء', category: 'nature', originAr: 'ألسنة لهب متصاعدة؛ قد يظهر أسفل الرمز على شكل أربع نقاط (灬) كما في 热 (حار) و 点.' },
  { id: 'earth', glyph: '土', variants: [], pinyin: 'tǔ', strokes: 3, titleAr: 'الأرض والتراب والمكان', category: 'nature', originAr: 'كومة تراب فوق سطح الأرض؛ يرتبط بالأماكن والجلوس والمواقع.' },
  { id: 'grass', glyph: '草', variants: ['艹'], pinyin: 'cǎo', strokes: 3, titleAr: 'النباتات والعشب والخضار', category: 'nature', originAr: 'برعمان نابتان أعلى الرمز (艹)؛ يرتبط بالشاي (茶) والخضار (菜) والزهور (花).' },
  { id: 'bamboo', glyph: '竹', variants: ['⺮'], pinyin: 'zhú', strokes: 6, titleAr: 'الخيزران والأدوات والورق', category: 'nature', originAr: 'سيقان خيزران متقابلة أعلى الرمز (⺮)؛ يدل على الكتابة والترتيب والانتظار والضحك.' },
  { id: 'ice', glyph: '冫', variants: [], pinyin: 'bīng', strokes: 2, titleAr: 'الجليد والبرودة', category: 'nature', originAr: 'بلورتا جليد على اليسار؛ يشير إلى البرد (冷) والنقاء والاستعداد.' },
  { id: 'rain', glyph: '雨', variants: [], pinyin: 'yǔ', strokes: 8, titleAr: 'المطر والسماء والطقس', category: 'nature', originAr: 'سحابة تتساقط منها قطرات المطر؛ يظهر في ظواهر الجو (雨 · 零).' },
  { id: 'mountain', glyph: '山', variants: [], pinyin: 'shān', strokes: 3, titleAr: 'الجبل والمرتفعات', category: 'nature', originAr: 'ثلاث قمم جبلية واضحة؛ يظهر في الجبال والعمر/السن (岁).' },
  { id: 'metal', glyph: '金', variants: ['钅'], pinyin: 'jīn', strokes: 5, titleAr: 'المعادن والمال', category: 'nature', originAr: 'يدل على الذهب والمعادن والنقود القديمة؛ مثل 钱 (مال) و 错 (خطأ).' },
  { id: 'field', glyph: '田', variants: [], pinyin: 'tián', strokes: 5, titleAr: 'الحقل والأرض الزراعية', category: 'nature', originAr: 'أرض زراعية مقسّمة؛ يدخل في 男 (رجل يحرث الحقل) و 电 (كهرباء).' },
  { id: 'white', glyph: '白', variants: [], pinyin: 'bái', strokes: 5, titleAr: 'الأبيض والنقاء والوضوح', category: 'nature', originAr: 'شعاع ضوء أبيض؛ يدخل في 白 (أبيض) و 百 (مئة) و 的.' },
  { id: 'wind', glyph: '风', variants: [], pinyin: 'fēng', strokes: 4, titleAr: 'الريح والهواء', category: 'nature', originAr: 'يدل على هبوب الرياح وحالة الطقس.' },
  { id: 'air', glyph: '气', variants: [], pinyin: 'qì', strokes: 4, titleAr: 'الهواء والطاقة والمزاج', category: 'nature', originAr: 'خطوط تمثل تصاعد البخار والهواء؛ يدخل في 天气 (الطقس) و 生气 (الغضب).' },
  { id: 'evening', glyph: '夕', variants: [], pinyin: 'xī', strokes: 3, titleAr: 'المساء والقمر', category: 'nature', originAr: 'هلال المساء؛ يظهر في 多 (كثير) و 外 (خارج).' },
  { id: 'sun-say', glyph: '曰', variants: [], pinyin: 'yuē', strokes: 4, titleAr: 'القول والتفضيل', category: 'nature', originAr: 'شكل عريض يشبه 日، يظهر في 最 (الأكثر).' },

  // ── Speech, Thought & Learning ──
  { id: 'speech', glyph: '言', variants: ['讠'], pinyin: 'yán', strokes: 2, titleAr: 'الكلام واللغة والتواصل', category: 'speech', originAr: 'فم يصدر عنه كلام؛ يُختصر في المبسطة إلى 讠 ويضم معظم أفعال اللغة والدرس والاعتذار.' },
  { id: 'see', glyph: '见', variants: [], pinyin: 'jiàn', strokes: 4, titleAr: 'الرؤية والإدراك', category: 'speech', originAr: 'عين فوق قدمين؛ يظهر في الرؤية والمقابلة والإحساس (见 · 觉 · 视).' },
  { id: 'shell', glyph: '贝', variants: [], pinyin: 'bèi', strokes: 4, titleAr: 'الصدفة والمال والقيمة', category: 'speech', originAr: 'كانت الأصداف عملة قديمة بالصين؛ فارتبط الجذر بالغلاء (贵) والتجارة.' },
  { id: 'lack', glyph: '欠', variants: [], pinyin: 'qiàn', strokes: 4, titleAr: 'النقص والتنفس والغناء', category: 'speech', originAr: 'شخص فاتح فمه يتثاءب أو يغني؛ يظهر في 歌 (أغنية) و 欢 (فرح) و 次.' },
  { id: 'knock', glyph: '攵', variants: [], pinyin: 'pū', strokes: 4, titleAr: 'التوجيه والفعل والتعليم', category: 'speech', originAr: 'يد تحمل عصا للتوجيه أو التدريس؛ يظهر في 教 (يُعلّم) و 放 (يضع/يطلق).' },
  { id: 'altar', glyph: '示', variants: ['礻'], pinyin: 'shì', strokes: 5, titleAr: 'الرمز والإشارة والتذكرة', category: 'speech', originAr: 'طاولة تقديم أو لوحة علامة؛ يرتبط بالتذاكر والعلامات (票).' },
  { id: 'writing', glyph: '文', variants: [], pinyin: 'wén', strokes: 4, titleAr: 'الكتابة واللغة والثقافة', category: 'speech', originAr: 'يمثّل الزخرف والنص المكتوب؛ أساس 中文 (اللغة الصينية) و 课文.' },
  { id: 'stand', glyph: '立', variants: [], pinyin: 'lì', strokes: 5, titleAr: 'الوقوف والثبات', category: 'speech', originAr: 'إنسان يقف ثابتاً على خط الأرض (站).' },
  { id: 'old', glyph: '老', variants: ['耂'], pinyin: 'lǎo', strokes: 6, titleAr: 'العمر والخبرة والاحترام', category: 'speech', originAr: 'شخص كبير السن متكئ على عكاز؛ يرتبط بالمعلم 老师 والامتحان 考.' },
  { id: 'arrow', glyph: '矢', variants: [], pinyin: 'shǐ', strokes: 5, titleAr: 'السهم والمعرفة الدقيقة', category: 'speech', originAr: 'سهم مستقيم يصيب الهدف؛ يدخل في 知 (يعرف).' },
  { id: 'work', glyph: '工', variants: [], pinyin: 'gōng', strokes: 3, titleAr: 'العمل والأداة والاتجاه', category: 'speech', originAr: 'أداة بناء متوازنة؛ يرتبط بالعمل (工) واليسار (左) والفرق (差).' },

  // ── Movement, Shelter & Tools ──
  { id: 'walk-road', glyph: '辶', variants: ['走'], pinyin: 'chuò / zǒu', strokes: 3, titleAr: 'الطريق والمشي والحركة', category: 'action', originAr: 'يمثل طريقاً وقدمين تسيران؛ يظهر في أفعال الذهاب والعودة والبعد، وفي شعار DaoSino (道).' },
  { id: 'door', glyph: '门', variants: [], pinyin: 'mén', strokes: 3, titleAr: 'الباب والمدخل والغرفة', category: 'action', originAr: 'ضلفَتَا بابٍ مرسومتان بوضوح؛ يرتبط بالمداخل والغرف والوقت بينهما (门 · 间).' },
  { id: 'roof', glyph: '宀', variants: [], pinyin: 'mián', strokes: 3, titleAr: 'سقف البيت والعائلة', category: 'action', originAr: 'سقف منزل يحمي ما تحته؛ يظهر في 家 (بيت/أسرة) و 客 (ضيف).' },
  { id: 'enclosure', glyph: '囗', variants: [], pinyin: 'wéi', strokes: 3, titleAr: 'الحدود والإحاطة والدولة', category: 'action', originAr: 'إطار خارجي كبير يدل على الإحاطة والبلدان والأشكال المغلقة (国 · 回 · 四 · 图).' },
  { id: 'shelter', glyph: '广', variants: [], pinyin: 'guǎng', strokes: 3, titleAr: 'المبنى والمحل والسقف', category: 'action', originAr: 'سقف واسع مفتوح من جهة واحدة؛ يظهر في المتاجر (店) والسرير (床).' },
  { id: 'mound', glyph: '阝', variants: [], pinyin: 'fù / yì', strokes: 2, titleAr: 'الأماكن والمدن والمنحدرات', category: 'action', originAr: 'جذر ثنائي الجانب يظهر على اليمين للمدن والضواحي (都 · 那) وعلى اليسار للأماكن (院).' },
  { id: 'step', glyph: '彳', variants: [], pinyin: 'chì', strokes: 3, titleAr: 'الخطوة والسير البطيء', category: 'action', originAr: 'أثر خطوة على الطريق؛ يرتبط بالدرجة والانتظار والحصول (很 · 得).' },
  { id: 'knife', glyph: '刀', variants: ['刂'], pinyin: 'dāo', strokes: 2, titleAr: 'السكين والقطع والتمييز', category: 'action', originAr: 'شفرة سكين حادة تُختصر إلى 刂 على اليمين؛ تظهر في الوصول (到) والتمييز (别) والأمام (前).' },
  { id: 'power', glyph: '力', variants: [], pinyin: 'lì', strokes: 2, titleAr: 'القوة والحركة', category: 'action', originAr: 'يد أو عضلة عاملة؛ يظهر في 动 (يتحرك).' },
  { id: 'vehicle', glyph: '车', variants: [], pinyin: 'chē', strokes: 4, titleAr: 'المركبة والسيارة والقطار', category: 'action', originAr: 'عربة بعجلتين من الأعلى؛ أساس 火车 (قطار) و 汽车 (سيارة).' },
  { id: 'horse', glyph: '马', variants: [], pinyin: 'mǎ', strokes: 3, titleAr: 'الحصان والسرعة', category: 'action', originAr: 'رسم حصان يعدو؛ يرتبط بـ 马上 (فوراً) و 马路 (شارع).' },
  { id: 'inch', glyph: '寸', variants: [], pinyin: 'cùn', strokes: 3, titleAr: 'القياس واليد الدقيقة', category: 'action', originAr: 'يد تشير لموضع النبض؛ تظهر في 对 (صحيح / مقابل).' },
  { id: 'wrap', glyph: '勹', variants: [], pinyin: 'bāo', strokes: 2, titleAr: 'الاحتواء والحقيبة', category: 'action', originAr: 'ذراع تحيط بشيء؛ يظهر في 包 (حقيبة / معجنات محشوة).' },
  { id: 'box-hide', glyph: '匚', variants: [], pinyin: 'fāng', strokes: 2, titleAr: 'الصندوق والطب', category: 'action', originAr: 'صندوق يحتوي أدوات؛ يدخل في 医 (طبيب/طب).' },
  { id: 'cover', glyph: '冖', variants: [], pinyin: 'mì', strokes: 2, titleAr: 'الغطاء والكتابة', category: 'action', originAr: 'غطاء يعلو الرمز؛ يظهر في 写 (يكتب).' },

  // ── Food, Clothes, Materials & Counting ──
  { id: 'food', glyph: '食', variants: ['饣'], pinyin: 'shí', strokes: 3, titleAr: 'الطعام والأكل والمطعم', category: 'daily', originAr: 'يظهر في المبسطة بشكل 饣 على اليسار ليجمع كل كلمات الطعام والمطاعم والجوع (饭 · 饿 · 馆).' },
  { id: 'cloth', glyph: '巾', variants: [], pinyin: 'jīn', strokes: 3, titleAr: 'القماش والمساعدة والمعلم', category: 'daily', originAr: 'قطعة قماش متدلية؛ يدخل في 帮 (يساعد) و 常 (دائماً) و 师 (معلم).' },
  { id: 'clothes', glyph: '衣', variants: ['衤'], pinyin: 'yī', strokes: 6, titleAr: 'الملابس والكساء', category: 'daily', originAr: 'رداء مفتوح عند الياقة؛ يظهر في 衣服 (ملابس).' },
  { id: 'silk', glyph: '丝', variants: ['纟', '糸'], pinyin: 'sī', strokes: 3, titleAr: 'الخيط والربط والوصل', category: 'daily', originAr: 'خيوط حرير متشابكة؛ يظهر في الإعطاء والربط والتعريف (给 · 绍 · 累 · 系).' },
  { id: 'jade', glyph: '玉', variants: ['王'], pinyin: 'yù / wáng', strokes: 4, titleAr: 'اليشم والجمال والقيمة', category: 'daily', originAr: 'أحجار كريمة متراصة؛ يرتبط بالكرة واللعب والصف والوقت الحاضر (球 · 玩 · 班 · 现).' },
  { id: 'rice', glyph: '米', variants: [], pinyin: 'mǐ', strokes: 6, titleAr: 'الأرز والحبوب', category: 'daily', originAr: 'حبات أرز متفرقة؛ يظهر في 米饭 (أرز مطبوخ).' },
  { id: 'meat', glyph: '肉', variants: [], pinyin: 'ròu', strokes: 6, titleAr: 'اللحم', category: 'daily', originAr: 'شريحة لحم بخطين داخليين؛ يظهر في 肉 (لحم).' },
  { id: 'sickness', glyph: '病', variants: ['疒'], pinyin: 'nè', strokes: 5, titleAr: 'المرض والصحة', category: 'daily', originAr: 'شخص مستند إلى سرير؛ يدل على المرض والشفاء (病 · 看病).' },
  { id: 'one', glyph: '一', variants: [], pinyin: 'yī', strokes: 1, titleAr: 'الواحد والأساس والاتجاه', category: 'daily', originAr: 'أبسط حركة أفقية؛ أساس الأرقام وتحديد الأعلى والأسفل (一 · 上 · 下 · 不).' },
  { id: 'ten', glyph: '十', variants: [], pinyin: 'shí', strokes: 2, titleAr: 'العشرة والاكتمال', category: 'daily', originAr: 'تقاطع أفقي وعمودي يمثّل الكمال والعدد عشرة والنصف والظهر (十 · 半 · 午).' },
  { id: 'two', glyph: '二', variants: [], pinyin: 'èr', strokes: 2, titleAr: 'الاثنان والتعدد', category: 'daily', originAr: 'خطان متوازيان يمثّلان الاثنين والقلة (二 · 五 · 些).' },
  { id: 'eight', glyph: '八', variants: [], pinyin: 'bā', strokes: 2, titleAr: 'الثمانية والفصل والانفتاح', category: 'daily', originAr: 'خطان متباعدان يدلان على الانفتاح والقسمة (八 · 六 · 关 · 兴).' },
  { id: 'bend', glyph: '乙', variants: [], pinyin: 'yǐ', strokes: 1, titleAr: 'الحركة المنحنية والأوليات', category: 'daily', originAr: 'جذر الخط المنحني؛ يدخل في كلمات أساسية مثل 书 (كتاب) و 了 و 也 و 习.' },
];

export interface WordLessonRef {
  hskLevel: number;
  unitId: number;
  dayNumber: number;
  lessonId: string;
  lessonTitleAr: string;
}

export interface RadicalWordItem {
  word: VocabWord;
  matchedChars: string[];
  lessonRef: WordLessonRef | null;
}

export interface EnrichedRadical extends CanonicalRadicalDef {
  characters: CharacterEntry[];
  words: RadicalWordItem[];
  allForms: Set<string>;
}

let cachedEnrichedRadicals: EnrichedRadical[] | null = null;
let cachedCharToRadical: Map<string, CanonicalRadicalDef> | null = null;

function buildWordLessonRefMap(): Map<string, WordLessonRef> {
  const map = new Map<string, WordLessonRef>();
  for (const lesson of ALL_LESSONS) {
    const ref: WordLessonRef = {
      hskLevel: lesson.hskLevel ?? 1,
      unitId: lesson.unitId,
      dayNumber: lesson.dayNumber ?? lesson.order,
      lessonId: lesson.id,
      lessonTitleAr: lesson.titleAr,
    };
    for (const wid of lesson.wordIds) {
      if (!map.has(wid)) {
        map.set(wid, ref);
      }
    }
  }
  return map;
}

export function getEnrichedRadicals(): EnrichedRadical[] {
  if (cachedEnrichedRadicals) return cachedEnrichedRadicals;

  const lessonRefByWordId = buildWordLessonRefMap();

  // Group HSK1_CHARACTERS by normalized first glyph of `radical`
  const charsByForm = new Map<string, CharacterEntry[]>();
  for (const ch of HSK1_CHARACTERS) {
    const first = (ch.radical || '').trim().charAt(0);
    if (!first) continue;
    const list = charsByForm.get(first) ?? [];
    list.push(ch);
    charsByForm.set(first, list);
  }

  // Also index ALL_VOCAB words by each Hanzi char they contain for O(1) lookup
  const wordsByChar = new Map<string, VocabWord[]>();
  for (const w of ALL_VOCAB) {
    const seen = new Set<string>();
    for (const c of Array.from(w.hanzi)) {
      if (!/[\u4e00-\u9fff]/.test(c) || seen.has(c)) continue;
      seen.add(c);
      const list = wordsByChar.get(c) ?? [];
      list.push(w);
      wordsByChar.set(c, list);
    }
  }

  const charMap = new Map<string, CanonicalRadicalDef>();

  const enriched: EnrichedRadical[] = CANONICAL_RADICALS.map((def) => {
    const allForms = new Set<string>([def.glyph, ...def.variants]);
    const charSet = new Map<string, CharacterEntry>();

    for (const form of allForms) {
      const matched = charsByForm.get(form) ?? [];
      for (const entry of matched) {
        charSet.set(entry.char, entry);
        if (!charMap.has(entry.char)) {
          charMap.set(entry.char, def);
        }
      }
    }

    // Also include the radical glyph itself if it is in HSK1_CHARACTERS
    for (const form of allForms) {
      const direct = HSK1_CHARACTERS.find((c) => c.char === form);
      if (direct && !charSet.has(direct.char)) {
        charSet.set(direct.char, direct);
      }
    }

    const characters = Array.from(charSet.values());

    // Build complete word list built from any character in this radical
    const wordMap = new Map<string, RadicalWordItem>();
    const searchChars = new Set<string>([...characters.map((c) => c.char), ...(def.extraChars ?? [])]);

    for (const c of searchChars) {
      const matchingWords = wordsByChar.get(c) ?? [];
      for (const w of matchingWords) {
        const existing = wordMap.get(w.id);
        if (existing) {
          if (!existing.matchedChars.includes(c)) existing.matchedChars.push(c);
        } else {
          wordMap.set(w.id, {
            word: w,
            matchedChars: [c],
            lessonRef: lessonRefByWordId.get(w.id) ?? null,
          });
        }
      }
    }

    // Sort: single-char root words first, then shorter compounds, then by HSK level
    const words = Array.from(wordMap.values()).sort((a, b) => {
      const lenDiff = a.word.hanzi.length - b.word.hanzi.length;
      if (lenDiff !== 0) return lenDiff;
      const lvlDiff = (a.word.hskLevel ?? 1) - (b.word.hskLevel ?? 1);
      if (lvlDiff !== 0) return lvlDiff;
      return a.word.pinyinPlain.localeCompare(b.word.pinyinPlain);
    });

    return {
      ...def,
      characters,
      words,
      allForms,
    };
  });

  cachedCharToRadical = charMap;
  cachedEnrichedRadicals = enriched;
  return enriched;
}

export function getRadicalForChar(ch: string): CanonicalRadicalDef | null {
  if (!cachedCharToRadical) {
    getEnrichedRadicals();
  }
  return cachedCharToRadical?.get(ch) ?? null;
}
