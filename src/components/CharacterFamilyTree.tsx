'use client';

import React, { useMemo, useState } from 'react';
import { Eye, GitBranch, PenTool, Volume2 } from 'lucide-react';
import { HSK1_CHARACTERS } from '@/data/characters';
import { speakChinese } from '@/lib/audio';
import { getToneColor } from '@/components/ToneText';

interface CharacterFamilyTreeProps {
  onSelectChar: (char: string) => void;
  activeChar?: string;
}

interface RadicalFamilyMeta {
  radical: string;
  titleAr: string;
  ruleAr: string;
}

const RADICAL_FAMILIES: RadicalFamilyMeta[] = [
  { radical: '口', titleAr: 'الفم والكلام والطعام', ruleAr: 'أي رمز يحتوي على المربع (口) يرتبط عادةً بالفم أو الأكل أو الصوت أو أداة استفهام شفهية.' },
  { radical: '讠', titleAr: 'الكلام واللغة', ruleAr: 'هذا الجذر المختصر من 言 يعني «كلمة»؛ فتأتي معه أفعال التحدث والقراءة والاعتذار واللغة.' },
  { radical: '亻', titleAr: 'الإنسان والأشخاص', ruleAr: 'شكل مبسّط لرمز 人 يقف على اليسار، ويدل على الضمائر والصفات والأفعال المرتبطة بالإنسان.' },
  { radical: '木', titleAr: 'الشجرة والخشب', ruleAr: 'يمثّل شجرة بأغصانها؛ وتشتق منه الأشجار والأشياء المصنوعة من الخشب قديماً.' },
  { radical: '日', titleAr: 'الشمس والزمن', ruleAr: 'المستطيل ذو الخط الأوسط يمثّل الشمس، لذا يظهر في معظم كلمات الوقت والنهار والأمس.' },
  { radical: '辶', titleAr: 'الطريق والمشي', ruleAr: 'يمثّل طريقاً وقدمين تسيران؛ يظهر في أفعال الحركة والمسافة وفي شعارنا 道 (طريق).' },
  { radical: '女', titleAr: 'المرأة والعائلة', ruleAr: 'يدل على الأنثى وأفراد الأسرة من النساء والمشاعر الدافئة مثل 好 (جيد).' },
  { radical: '氵', titleAr: 'الماء والسوائل', ruleAr: 'ثلاث قطرات ماء على اليسار؛ تربط بين السوائل والغسل والعطش.' },
  { radical: '心', titleAr: 'القلب والمشاعر', ruleAr: 'يدل على التفكير أو الشعور أو الاحترام القلبي مثل 您 (حضرتك).' },
  { radical: '土', titleAr: 'الأرض والمكان', ruleAr: 'يمثّل كومة تراب فوق الأرض؛ ويظهر في المواقع والأماكن والجلوس.' },
  { radical: '目', titleAr: 'العين والنظر', ruleAr: 'يمثّل عيناً بمقلتها؛ ويرتبط بالرؤية والنوم والملاحظة.' },
  { radical: '子', titleAr: 'الطفل والتعلّم', ruleAr: 'يربط بين الطفل والحرف والعملية التعليمية في 子 و学 و字.' },
  { radical: '囗', titleAr: 'الحدود والإحاطة', ruleAr: 'إطار خارجي كبير يدل على الإحاطة والبلدان والأشكال المغلقة.' },
  { radical: '月', titleAr: 'القمر والجسد', ruleAr: 'يرتبط بالشهر والزمن وكذلك بأعضاء الجسد والملابس في الكتابة الصينية الحديثة.' },
];

const LOOKALIKE_GROUPS: {
  id: string;
  titleAr: string;
  tipAr: string;
  chars: { char: string; pinyin: string; arabic: string; diffAr: string }[];
}[] = [
  {
    id: 'sun-eye-white',
    titleAr: 'الشمس مقابل العين مقابل الأبيض',
    tipAr: 'لاحظ عدد الخطوط الأفقية الداخلية أو الشرطة العلوية فقط!',
    chars: [
      { char: '日', pinyin: 'rì', arabic: 'شمس / يوم', diffAr: 'خط واحد في المنتصف' },
      { char: '目', pinyin: 'mù', arabic: 'عين', diffAr: 'خطان في المنتصف (كالجفون)' },
      { char: '白', pinyin: 'bái', arabic: 'أبيض', diffAr: 'خط واحد + شرطة مائلة أعلى الصندوق' },
    ],
  },
  {
    id: 'person-enter-eight',
    titleAr: 'إنسان مقابل يدخل مقابل ثمانية',
    tipAr: 'اتجاه الخطين وطولهما يصنع المعنى كاملاً.',
    chars: [
      { char: '人', pinyin: 'rén', arabic: 'إنسان', diffAr: 'الخط الأيسر يعلو الأيمن ويلتقيان' },
      { char: '入', pinyin: 'rù', arabic: 'يدخل', diffAr: 'الخط الأيمن يعلو الأيسر' },
      { char: '八', pinyin: 'bā', arabic: 'ثمانية', diffAr: 'الخطان منفصلان في الأعلى' },
    ],
  },
  {
    id: 'big-too-sky',
    titleAr: 'كبير مقابل جداً مقابل سماء',
    tipAr: 'كلها تبدأ من نفس رسم الإنسان فاتح الذراعين (大)!',
    chars: [
      { char: '大', pinyin: 'dà', arabic: 'كبير', diffAr: 'بدون خط إضافي أو نقطة' },
      { char: '太', pinyin: 'tài', arabic: 'جداً / أكثر من اللازم', diffAr: 'نقطة صغيرة في الأسفل' },
      { char: '天', pinyin: 'tiān', arabic: 'سماء / يوم', diffAr: 'خط أفقي ثانٍ فوق الرأس' },
    ],
  },
  {
    id: 'tree-root-rest',
    titleAr: 'شجرة مقابل أصل مقابل يستريح',
    tipAr: 'أضف خطاً أو إنساناً لتصنع مفهوماً كاملاً من 木.',
    chars: [
      { char: '木', pinyin: 'mù', arabic: 'شجرة / خشب', diffAr: 'الرمز الأساسي للشجرة' },
      { char: '本', pinyin: 'běn', arabic: 'أصل / دفتر', diffAr: 'خط قصير في الأسفل يشير للجذور' },
      { char: '休', pinyin: 'xiū', arabic: 'يستريح', diffAr: 'شخص (亻) يستند إلى شجرة (木)' },
    ],
  },
  {
    id: 'noon-cow',
    titleAr: 'الظهر مقابل البقرة',
    tipAr: 'الخط العمودي يخرج للأعلى أم يتوقف عند الأفقي؟',
    chars: [
      { char: '午', pinyin: 'wǔ', arabic: 'الظهر', diffAr: 'العمودي لا يخترق الخط الأفقي العلوي' },
      { char: '牛', pinyin: 'niú', arabic: 'بقرة', diffAr: 'العمودي يبرز للأعلى كقرن البقرة' },
    ],
  },
  {
    id: 'left-right',
    titleAr: 'اليسار مقابل اليمين',
    tipAr: 'المربع باليمين يعني اليد التي تأكل بها (口)، والعمل (工) باليسار.',
    chars: [
      { char: '左', pinyin: 'zuǒ', arabic: 'اليسار', diffAr: 'يحتوي رمز العمل 工 بالداخل' },
      { char: '右', pinyin: 'yòu', arabic: 'اليمين', diffAr: 'يحتوي رمز الفم 口 بالداخل' },
    ],
  },
  {
    id: 'buy-sell',
    titleAr: 'يشتري مقابل يبيع',
    tipAr: 'إضافة الصليب/الزيادة (十) فوق الرأس = يبيع.',
    chars: [
      { char: '买', pinyin: 'mǎi', arabic: 'يشتري', diffAr: 'بسيط بدون 十 في الأعلى' },
      { char: '卖', pinyin: 'mài', arabic: 'يبيع', diffAr: 'يبدأ بـ 十 فوق رمز الشراء' },
    ],
  },
  {
    id: 'earth-in-sit',
    titleAr: 'التراب مقابل في مقابل يجلس',
    tipAr: 'القاعدة الترابية (土) هي الرابط البصري بين الثلاثة.',
    chars: [
      { char: '土', pinyin: 'tǔ', arabic: 'أرض / تراب', diffAr: 'الخط السفلي أطول من العلوي' },
      { char: '在', pinyin: 'zài', arabic: 'في / موجود', diffAr: 'يدعمه جدار على اليسار مع 土' },
      { char: '坐', pinyin: 'zuò', arabic: 'يجلس', diffAr: 'شخصان (人 人) يجلسان فوق التراب (土)' },
    ],
  },
];

export function CharacterFamilyTree({ onSelectChar, activeChar }: CharacterFamilyTreeProps) {
  const [subMode, setSubMode] = useState<'radicals' | 'lookalikes'>('radicals');
  const [selectedRadical, setSelectedRadical] = useState<string>('口');

  const familyMap = useMemo(() => {
    const map = new Map<string, typeof HSK1_CHARACTERS>();
    for (const c of HSK1_CHARACTERS) {
      const list = map.get(c.radical) ?? [];
      list.push(c);
      map.set(c.radical, list);
    }
    return map;
  }, []);

  const currentFamily =
    RADICAL_FAMILIES.find((f) => f.radical === selectedRadical) ?? RADICAL_FAMILIES[0];
  const familyMembers = (familyMap.get(currentFamily.radical) ?? []).slice(0, 12);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Sub-mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#1C1917] inline-flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-[#C83E2B]" />
            <span>شجرة عائلات الرموز الصينية</span>
          </h2>
          <p className="text-xs text-[#78716C] mt-0.5">
            بدلاً من حفظ كل رمز كصورة منفصلة، اربط الرموز بجذرها المشترك أو فرّق بين الرموز المتشابهة بصرياً بلمحة.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
          <button
            type="button"
            onClick={() => setSubMode('radicals')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              subMode === 'radicals' ? 'bg-white text-[#C83E2B] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>شجرة الجذور (14 عائلة)</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('lookalikes')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              subMode === 'lookalikes' ? 'bg-white text-[#1D7A63] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>متشابهة بصرياً (8 خرائط)</span>
          </button>
        </div>
      </div>

      {/* Sub-mode A: Radical Family Tree */}
      {subMode === 'radicals' && (
        <div className="space-y-5">
          {/* Radical Selector Pills */}
          <div className="flex flex-wrap gap-2">
            {RADICAL_FAMILIES.map((fam) => {
              const count = familyMap.get(fam.radical)?.length ?? 0;
              const selected = fam.radical === currentFamily.radical;
              return (
                <button
                  key={fam.radical}
                  type="button"
                  onClick={() => setSelectedRadical(fam.radical)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                    selected
                      ? 'bg-[#C83E2B] text-white border-[#C83E2B] shadow-sm'
                      : 'bg-white text-[#1C1917] border-[#E7E0D5] hover:border-[#C83E2B]'
                  }`}
                >
                  <span className="font-zh text-base leading-none">{fam.radical}</span>
                  <span>{fam.titleAr.split(' ')[0]}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${selected ? 'bg-white/20 text-white' : 'bg-[#FAF7F2] text-[#78716C]'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Visual Tree Diagram Card */}
          <div className="paper-card p-5 sm:p-7 bg-white">
            {/* Root Node */}
            <div className="flex flex-col items-center text-center">
              <div className="h-20 w-20 rounded-3xl bg-[#C83E2B] text-white flex flex-col items-center justify-center seal-shadow">
                <span className="font-zh text-4xl font-bold leading-none">{currentFamily.radical}</span>
                <span className="text-[10px] font-semibold opacity-90 mt-1">الجذر الأم</span>
              </div>
              <h3 className="text-lg font-bold text-[#1C1917] mt-3">{currentFamily.titleAr}</h3>
              <p className="text-xs sm:text-sm text-[#57534E] max-w-xl mt-1 leading-relaxed">
                {currentFamily.ruleAr}
              </p>

              {/* Branching SVG Connector */}
              <svg viewBox="0 0 400 36" className="w-full max-w-lg h-9 my-1" aria-hidden="true">
                <line x1="200" y1="0" x2="200" y2="18" stroke="#C83E2B" strokeWidth="2.5" opacity="0.55" />
                <line x1="40" y1="18" x2="360" y2="18" stroke="#C83E2B" strokeWidth="2" opacity="0.4" />
                {[40, 120, 200, 280, 360].map((x) => (
                  <line key={x} x1={x} y1="18" x2={x} y2="36" stroke="#C83E2B" strokeWidth="2" opacity="0.4" />
                ))}
              </svg>
            </div>

            {/* Child Character Nodes */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
              {familyMembers.map((ch) => {
                const isSelected = activeChar === ch.char;
                return (
                  <div
                    key={ch.char}
                    className={`p-3.5 rounded-2xl border transition-all space-y-2 ${
                      isSelected
                        ? 'bg-[#FBECE9] border-[#C83E2B] shadow-sm'
                        : 'bg-[#FAF7F2] border-[#E7E0D5] hover:border-[#C83E2B]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectChar(ch.char)}
                        className="text-right cursor-pointer"
                        title={`تدرّب على رسم ${ch.char}`}
                      >
                        <span
                          className="font-zh text-3xl font-bold leading-none block"
                          style={{ color: getToneColor(ch.tone) }}
                        >
                          {ch.char}
                        </span>
                        <span dir="ltr" className="text-[11px] font-bold text-[#78716C] block text-right mt-1">
                          {ch.pinyin}
                        </span>
                      </button>
                      <div className="flex flex-col gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakChinese(ch.char, { slow: true, fallbackTones: [ch.tone] })}
                          className="h-7 w-7 rounded-lg bg-white border border-[#E7E0D5] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                          aria-label={`استماع لـ ${ch.char}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectChar(ch.char)}
                          className="h-7 w-7 rounded-lg bg-white border border-[#E7E0D5] text-[#1D7A63] flex items-center justify-center hover:bg-[#1D7A63] hover:text-white cursor-pointer"
                          aria-label={`كتابة ${ch.char}`}
                        >
                          <PenTool className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs font-bold text-[#1C1917]">{ch.arabic.split('/')[0].trim()}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Sub-mode B: Visual Lookalike Mini-Maps */}
      {subMode === 'lookalikes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LOOKALIKE_GROUPS.map((grp) => (
            <div key={grp.id} className="paper-card p-5 bg-white space-y-3.5">
              <div>
                <h3 className="text-base font-bold text-[#1C1917]">{grp.titleAr}</h3>
                <p className="text-xs text-[#78716C] mt-0.5">{grp.tipAr}</p>
              </div>
              <div className={`grid gap-2.5 ${grp.chars.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {grp.chars.map((item) => (
                  <button
                    key={item.char}
                    type="button"
                    onClick={() => {
                      speakChinese(item.char, { slow: true });
                      onSelectChar(item.char);
                    }}
                    className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] text-center space-y-1 transition-all cursor-pointer"
                  >
                    <span className="font-zh text-3xl font-bold text-[#1C1917] block">{item.char}</span>
                    <span dir="ltr" className="text-[11px] font-bold text-[#C83E2B] block">{item.pinyin}</span>
                    <span className="text-xs font-bold text-[#1C1917] block">{item.arabic}</span>
                    <span className="text-[10px] text-[#78716C] leading-snug block">{item.diffAr}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
