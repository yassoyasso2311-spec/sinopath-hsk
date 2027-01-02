import type {
  GrammarDrill,
  GrammarNote,
  Lesson,
  LessonExercise,
  SentenceExample,
  SyllabusGrammarItem,
  VocabWord,
} from '@/types/learning';
import { VERIFIED_ARABIC_VIDEOS } from '@/data/lessons-enrichment';
import { ALL_VOCAB_BY_HANZI } from '@/data/catalog';
import {
  getHigherLevelBlueprints,
  HIGHER_LEVEL_CONFIGS,
  type HigherLevelKey,
} from '@/data/higher-levels';
import {
  extractTonesFromPinyin,
  normalizeHanziChars,
  toPinyinPlain,
} from '@/lib/pinyin-utils';

export interface SyllabusWord {
  id: string;
  hanzi: string;
  officialForm: string;
  pinyin: string;
  pos: string;
  en: string;
}

export interface SyllabusChar {
  char: string;
  traditional: string;
  writingLevel: string;
  strokes: number;
  examples: string;
}

export interface SyllabusPayload {
  level: string;
  words: SyllabusWord[];
  chars: SyllabusChar[];
  grammar: SyllabusGrammarItem[];
}

export interface BuiltHigherLessonResult {
  lesson: Lesson;
  lessonWords: VocabWord[];
  featuredSentences: SentenceExample[];
  charMetaMap: Record<string, SyllabusChar>;
  nextLesson: Lesson | null;
  backHref: string;
  levelKey: HigherLevelKey;
}

const payloadCache = new Map<HigherLevelKey, Promise<SyllabusPayload>>();

export function fetchSyllabusPayload(levelKey: HigherLevelKey): Promise<SyllabusPayload> {
  const cached = payloadCache.get(levelKey);
  if (cached) return cached;

  const promise = fetch(`/hsk-syllabus/level-${levelKey}.json`).then((res) => {
    if (!res.ok) throw new Error(`تعذّر تحميل بيانات المستوى HSK ${levelKey}`);
    return res.json() as Promise<SyllabusPayload>;
  });

  payloadCache.set(levelKey, promise);
  promise.catch(() => {
    payloadCache.delete(levelKey);
  });
  return promise;
}

const SLUG_TO_LEVEL_KEY: Record<string, HigherLevelKey> = {
  hsk3: '3',
  hsk4: '4',
  hsk5: '5',
  hsk6: '6',
  hsk7: '7-9',
};

export function parseHigherLessonId(
  lessonId: string
): { levelKey: HigherLevelKey; dayNumber: number } | null {
  const match = /^(hsk[34567])-d(\d+)$/.exec(lessonId);
  if (!match) return null;
  const levelKey = SLUG_TO_LEVEL_KEY[match[1]];
  if (!levelKey) return null;
  const dayNumber = Number(match[2]);
  const config = HIGHER_LEVEL_CONFIGS[levelKey];
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > config.totalDays) {
    return null;
  }
  return { levelKey, dayNumber };
}

const POS_AR_MAP: Record<string, string> = {
  N: 'اسم',
  V: 'فعل',
  Adj: 'صفة',
  Adv: 'ظرف',
  Prep: 'حرف جر',
  Conj: 'أداة ربط',
  Pron: 'ضمير',
  M: 'أداة عد',
  Aux: 'أداة',
  Num: 'عدد',
  Int: 'تعجب',
  Onom: 'محاكاة صوت',
  Idiom: 'تعبير اصطلاحي',
  Pref: 'بادئة',
  Suff: 'لاحقة',
  Phrase: 'عبارة',
};

export function translatePosAr(pos: string): string {
  const clean = (pos || '').trim();
  if (!clean) return 'مفردة رسمية';
  return clean
    .split('/')
    .map((p) => POS_AR_MAP[p.trim()] ?? p.trim())
    .join(' / ');
}

const GRAMMAR_GROUP_AR: Record<string, string> = {
  语素: 'مقاطع صرفية',
  词类: 'أقسام الكلام',
  短语: 'التراكيب',
  固定格式: 'صيغ ثابتة',
  句子成分: 'أركان الجملة',
  句型: 'أنماط الجمل',
  复句: 'الجمل المركّبة',
  特殊句型: 'تراكيب خاصة',
  强调方法: 'أساليب التوكيد',
  口语格式: 'صيغ محادثة',
};

const GRAMMAR_CAT_AR: Record<string, string> = {
  前缀: 'بادئة',
  后缀: 'لاحقة',
  动词: 'فعل',
  名词: 'اسم',
  形容词: 'صفة',
  副词: 'ظرف',
  介词: 'حرف جر',
  连词: 'أداة ربط',
  助词: 'أداة بنيوية',
  代词: 'ضمير',
  量词: 'أداة عد',
  数词: 'عدد',
  能愿动词: 'فعل مساعد',
  趋向动词: 'فعل اتجاه',
  时间副词: 'ظرف زمن',
  程度副词: 'ظرف درجة',
  否定副词: 'ظرف نفي',
  语气副词: 'ظرف أسلوب/نبرة',
  关联词语: 'روابط نصية',
};

export function translateGrammarGroupAr(group: string, category: string): string {
  const g = GRAMMAR_GROUP_AR[group.trim()] ?? group.trim();
  const c = GRAMMAR_CAT_AR[category.trim()] ?? category.trim();
  return c && c !== g ? `${g} · ${c}` : g || c || 'قاعدة رسمية';
}

export function sliceBalanced<T>(items: T[], dayNumber: number, totalDays: number): T[] {
  if (items.length === 0 || totalDays <= 0) return [];
  const idx = dayNumber - 1;
  const start = Math.floor((idx * items.length) / totalDays);
  const end = Math.floor(((idx + 1) * items.length) / totalDays);
  return items.slice(start, Math.max(start, end));
}

export function sliceLevelWordsForDay(
  words: SyllabusWord[],
  dayNumber: number,
  totalDays: number
): SyllabusWord[] {
  return sliceBalanced(words, dayNumber, totalDays);
}

function conciseDef(en: string, fallback: string): string {
  const clean = (en || '').trim();
  if (!clean) return fallback;
  return clean.length > 70 ? `${clean.slice(0, 67).replace(/[;,\s]+$/, '')}...` : clean;
}

function pickDistinctDistractors(
  pool: SyllabusWord[],
  target: SyllabusWord,
  count: number,
  seed: number
): SyllabusWord[] {
  const others = pool.filter((w) => w.id !== target.id && (w.en || '').trim().length > 0);
  const picked: SyllabusWord[] = [];
  if (others.length === 0) return picked;
  let cursor = seed % others.length;
  const maxTries = others.length;
  for (let i = 0; i < maxTries && picked.length < count; i += 1) {
    const cand = others[(cursor + i * 3) % others.length];
    if (!picked.some((p) => p.id === cand.id)) {
      picked.push(cand);
    }
    cursor += 1;
  }
  return picked;
}

export function toHigherVocabWord(
  w: SyllabusWord,
  hskLevel: number,
  unitId: number,
  featuredSentences: SentenceExample[],
  wordIndex: number,
  charExamplesByChar: Map<string, string>
): VocabWord {
  const curated = ALL_VOCAB_BY_HANZI[w.hanzi];
  const tones = extractTonesFromPinyin(w.pinyin, normalizeHanziChars(w.hanzi).length);
  const firstChar = normalizeHanziChars(w.hanzi)[0] ?? '';
  const charCompounds = firstChar ? charExamplesByChar.get(firstChar) : undefined;
  const fallbackSent = featuredSentences[wordIndex % Math.max(1, featuredSentences.length)];

  const example: SentenceExample = curated?.example
    ? curated.example
    : charCompounds
    ? {
        hanzi: `常见搭配：${charCompounds.split(/\s+/).slice(0, 4).join(' · ')}`,
        pinyin: `${w.pinyin} — تراكيب رسمية شائعة مع «${w.hanzi}»`,
        arabic: w.en ? `المعنى المرجعي: ${w.en}` : `كلمة رسمية ضمن معيار HSK ${hskLevel}.`,
      }
    : fallbackSent ?? {
        hanzi: w.hanzi,
        pinyin: w.pinyin,
        arabic: w.en || `مفردة رسمية من مستوى HSK ${hskLevel}`,
      };

  return {
    id: w.id,
    officialId: w.id,
    officialForm: w.officialForm,
    hanzi: w.hanzi,
    pinyin: w.pinyin,
    pinyinPlain: toPinyinPlain(w.pinyin),
    tones,
    arabic: curated?.arabic ?? (w.en || 'مفردة رسمية (GF0025-2021)'),
    english: w.en || curated?.english || w.officialForm,
    pos: translatePosAr(w.pos),
    unit: unitId,
    hskLevel,
    example,
    radicalNote: curated?.radicalNote,
    measureWord: curated?.measureWord,
  };
}

function buildDrills(
  lessonId: string,
  dayWords: SyllabusWord[],
  allWords: SyllabusWord[],
  unitFeatured: SentenceExample[],
  dayGrammar: SyllabusGrammarItem[],
  unitGrammarNote: GrammarNote,
  seed: number
): GrammarDrill[] {
  const drills: GrammarDrill[] = [];
  const w0 = dayWords[0];
  const w1 = dayWords[1] ?? dayWords[0];
  const w2 = dayWords[2] ?? dayWords[0];
  const s0 = unitFeatured[seed % unitFeatured.length];
  const s1 = unitFeatured[(seed + 1) % unitFeatured.length];
  const g0 = dayGrammar[0];

  // 1. Multiple choice — word meaning in context
  if (w0) {
    const distractors = pickDistinctDistractors(dayWords.length >= 4 ? dayWords : allWords, w0, 3, seed + 1);
    const opts = [w0, ...distractors].sort((a, b) => a.hanzi.localeCompare(b.hanzi));
    drills.push({
      id: `${lessonId}-dr1`,
      kind: 'multiple_choice',
      promptAr: `ما المعنى الأدق للكلمة الرسمية «${w0.hanzi}» (${w0.pinyin})؟`,
      options: opts.map((o, i) => ({
        id: String.fromCharCode(97 + i),
        label: conciseDef(o.en, o.officialForm),
        sub: translatePosAr(o.pos),
      })),
      correctOptionId: String.fromCharCode(97 + opts.findIndex((o) => o.id === w0.id)),
      explanationAr: `الكلمة «${w0.hanzi}» (${w0.pinyin}) نوعها (${translatePosAr(w0.pos)}) ومعناها: ${w0.en || w0.officialForm}.`,
    });
  }

  // 2. Fill blank / POS match using second word or grammar rule
  if (w1) {
    const distractors = pickDistinctDistractors(dayWords.length >= 4 ? dayWords : allWords, w1, 2, seed + 5);
    const opts = [w1, ...distractors].sort((a, b) => a.pinyin.localeCompare(b.pinyin));
    drills.push({
      id: `${lessonId}-dr2`,
      kind: 'fill_blank',
      promptAr: g0
        ? `أي كلمة تنطبق مع المعنى: «${conciseDef(w1.en, w1.officialForm)}» وتساعدك في توظيف قاعدة «${translateGrammarGroupAr(g0.group, g0.category)}»؟`
        : `اختر الرمز الصيني الصحيح للمعنى التالي: «${conciseDef(w1.en, w1.officialForm)}»`,
      contextZh: w1.pinyin,
      options: opts.map((o, i) => ({
        id: String.fromCharCode(97 + i),
        label: o.hanzi,
        sub: o.pinyin,
      })),
      correctOptionId: String.fromCharCode(97 + opts.findIndex((o) => o.id === w1.id)),
      explanationAr: `الإجابة الصحيحة هي «${w1.hanzi}» (${w1.pinyin}).`,
    });
  }

  // 3. Order build from featured unit sentence
  const cleanTokens = Array.from(normalizeHanziChars(s0.hanzi)).slice(0, 6);
  const shuffled = [...cleanTokens].reverse();
  if (shuffled.join('') === cleanTokens.join('') && shuffled.length >= 2) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }
  drills.push({
    id: `${lessonId}-dr3`,
    kind: 'order_build',
    promptAr: `رتّب بداية هذه الجملة النموذجية: «${s0.arabic}»`,
    tiles: shuffled,
    correctOrder: cleanTokens,
    explanationAr: `الترتيب الصحيح: ${s0.hanzi} (${s0.pinyin}).`,
  });

  // 4. Spot error using real unit grammar mistake (mistakeWrong / mistakeRight)
  const wrongZh = unitGrammarNote.mistakeWrong ?? `${s1.hanzi.slice(1)}${s1.hanzi.slice(0, 1)}`;
  const rightZh = unitGrammarNote.mistakeRight ?? s1.hanzi;
  const rightFirst = seed % 2 === 1;
  const spotOptions = rightFirst
    ? [
        { id: 'a', label: rightZh },
        { id: 'b', label: wrongZh },
      ]
    : [
        { id: 'a', label: wrongZh },
        { id: 'b', label: rightZh },
      ];
  drills.push({
    id: `${lessonId}-dr4`,
    kind: 'spot_error',
    promptAr: 'اختر التصحيح النحوي السليم للجملة الخاطئة التالية:',
    wrongSentenceZh: wrongZh,
    options: spotOptions,
    correctOptionId: rightFirst ? 'a' : 'b',
    explanationAr: `الصواب: ${rightZh}. ${unitGrammarNote.mistakeNoteAr ?? ''}`.trim(),
  });

  // 5. Transform / grammar identification
  if (w2) {
    const distractors = pickDistinctDistractors(dayWords.length >= 4 ? dayWords : allWords, w2, 2, seed + 9);
    const opts = [w2, ...distractors].sort((a, b) => a.id.localeCompare(b.id));
    drills.push({
      id: `${lessonId}-dr5`,
      kind: 'transform',
      promptAr: g0?.details
        ? `القاعدة الرسمية اليوم (#${g0.no}): ${g0.details}. اختر المفردة المطابقة للنطق «${w2.pinyin}»:`
        : `اختر الكتابة الصينية الصحيحة للنطق «${w2.pinyin}»:`,
      options: opts.map((o, i) => ({
        id: String.fromCharCode(97 + i),
        label: o.hanzi,
        sub: conciseDef(o.en, o.officialForm),
      })),
      correctOptionId: String.fromCharCode(97 + opts.findIndex((o) => o.id === w2.id)),
      explanationAr: `الرمز المطابق للنطق «${w2.pinyin}» هو «${w2.hanzi}» (${w2.en || w2.officialForm}).`,
    });
  }

  return drills;
}

function buildExercises(
  lessonId: string,
  dayWords: SyllabusWord[],
  allWords: SyllabusWord[],
  unitDialogueLines: { hanzi: string; pinyin: string; arabic: string }[],
  dayGrammar: SyllabusGrammarItem[],
  targetChar: string,
  seed: number
): LessonExercise[] {
  const exercises: LessonExercise[] = [];
  const pool = dayWords.length >= 6 ? dayWords : allWords;

  // 3 Listen & Choose
  for (let i = 0; i < 3; i += 1) {
    const target = pool[(seed + i) % pool.length];
    const distractors = pickDistinctDistractors(pool, target, 3, seed + i * 7 + 3);
    const opts = [target, ...distractors].sort((a, b) => a.hanzi.localeCompare(b.hanzi));
    exercises.push({
      id: `${lessonId}-e-l${i + 1}`,
      type: 'listen_choice',
      promptAr: 'استمع جيداً للكلمة الصينية واختر المعنى الصحيح:',
      audioText: target.hanzi,
      pinyinHint: target.pinyin,
      options: opts.map((o, oi) => ({
        id: String.fromCharCode(97 + oi),
        label: conciseDef(o.en, o.officialForm),
        sub: o.hanzi,
      })),
      correctOptionId: String.fromCharCode(97 + opts.findIndex((o) => o.id === target.id)),
      explanationAr: `الكلمة المنطوقة هي «${target.hanzi}» (${target.pinyin}) وتعني: ${target.en || target.officialForm}.`,
    });
  }

  // 3 Meaning Match
  for (let i = 0; i < 3; i += 1) {
    const target = pool[(seed + i + 3) % pool.length];
    const distractors = pickDistinctDistractors(pool, target, 3, seed + i * 11 + 5);
    const opts = [target, ...distractors].sort((a, b) => a.id.localeCompare(b.id));
    exercises.push({
      id: `${lessonId}-e-m${i + 1}`,
      type: 'meaning_match',
      promptAr: `أي كلمة صينية تقابل المعنى: «${conciseDef(target.en, target.officialForm)}»؟`,
      options: opts.map((o, oi) => ({
        id: String.fromCharCode(97 + oi),
        label: o.hanzi,
        sub: o.pinyin,
      })),
      correctOptionId: String.fromCharCode(97 + opts.findIndex((o) => o.id === target.id)),
      explanationAr: `المعنى «${target.en || target.officialForm}» يطابق الكلمة «${target.hanzi}» (${target.pinyin}).`,
    });
  }

  // 1 Grammar Choice
  const g0 = dayGrammar[0];
  const gTarget = pool[(seed + 6) % pool.length];
  const gDistractors = pickDistinctDistractors(pool, gTarget, 2, seed + 19);
  const gOpts = [gTarget, ...gDistractors].sort((a, b) => a.pinyin.localeCompare(b.pinyin));
  exercises.push({
    id: `${lessonId}-e-g1`,
    type: 'grammar_choice',
    promptAr: g0
      ? `ضمن دراسة القاعدة الرسمية #${g0.no} (${translateGrammarGroupAr(g0.group, g0.category)}): ما القسم الكلامي للكلمة «${gTarget.hanzi}»؟`
      : `اختر الكتابة الصينية الصحيحة للنطق «${gTarget.pinyin}»:`,
    options: g0
      ? [
          { id: 'a', label: translatePosAr(gTarget.pos), sub: gTarget.pinyin },
          { id: 'b', label: translatePosAr(gTarget.pos) === 'اسم' ? 'فعل' : 'اسم', sub: 'خيار غير مطابق' },
          { id: 'c', label: 'أداة استفهام', sub: 'خيار غير مطابق' },
        ]
      : gOpts.map((o, oi) => ({
          id: String.fromCharCode(97 + oi),
          label: o.hanzi,
          sub: conciseDef(o.en, o.officialForm),
        })),
    correctOptionId: g0 ? 'a' : String.fromCharCode(97 + gOpts.findIndex((o) => o.id === gTarget.id)),
    explanationAr: `الكلمة «${gTarget.hanzi}» (${gTarget.pinyin}) تُصنّف كـ (${translatePosAr(gTarget.pos)}): ${gTarget.en || gTarget.officialForm}.`,
  });

  // 1 Reading Choice from unit dialogue
  const dl = unitDialogueLines[seed % unitDialogueLines.length];
  const otherDl = unitDialogueLines[(seed + 1) % unitDialogueLines.length];
  const otherDl2 = unitDialogueLines[(seed + 2) % unitDialogueLines.length];
  exercises.push({
    id: `${lessonId}-e-r1`,
    type: 'reading_choice',
    promptAr: 'اقرأ السطر التالي من حوار الوحدة واختر ترجمته الدقيقة:',
    passageZh: dl.hanzi,
    options: [
      { id: 'a', label: dl.arabic },
      { id: 'b', label: otherDl.arabic },
      { id: 'c', label: otherDl2.arabic },
    ],
    correctOptionId: 'a',
    explanationAr: `السطر «${dl.hanzi}» (${dl.pinyin}) يعني: ${dl.arabic}.`,
  });

  // 1 Tone Pick
  const toneWord = pool[(seed + 7) % pool.length];
  const firstTone = extractTonesFromPinyin(toneWord.pinyin, normalizeHanziChars(toneWord.hanzi).length)[0];
  const toneChar = normalizeHanziChars(toneWord.hanzi)[0] ?? toneWord.hanzi;
  exercises.push({
    id: `${lessonId}-e-t1`,
    type: 'tone_pick',
    promptAr: `استمع جيداً للرمز الأول «${toneChar}» في كلمة «${toneWord.hanzi}» وحدد نغمته:`,
    audioText: toneChar,
    pinyinHint: toneWord.pinyin.split(/\s+/)[0] ?? toneWord.pinyin,
    options: [
      { id: '1', label: 'النغمة 1 (مستوية عالية)', sub: 'ā' },
      { id: '2', label: 'النغمة 2 (صاعدة)', sub: 'á' },
      { id: '3', label: 'النغمة 3 (منخفضة متموجة)', sub: 'ǎ' },
      { id: '4', label: 'النغمة 4 (هابطة حادة)', sub: 'à' },
    ],
    correctOptionId: String(firstTone >= 1 && firstTone <= 4 ? firstTone : 1),
    explanationAr: `كلمة «${toneWord.hanzi}» تُنطق (${toneWord.pinyin})، ونغمة مقطعها الأول هي النغمة ${firstTone >= 1 && firstTone <= 4 ? firstTone : 'الخفيفة'}.`,
  });

  // 1 Stroke Check
  exercises.push({
    id: `${lessonId}-e-s1`,
    type: 'stroke_check',
    promptAr: `تدرّب على رسم الرمز «${targetChar}» بالترتيب الصحيح للحركات:`,
    targetChar,
    explanationAr: `حافظ على قواعد ترتيب الحركات: من الأعلى للأسفل، ومن اليسار لليمين، والأفقي قبل العمودي.`,
  });

  return exercises;
}

export function buildHigherLessonData(
  lessonId: string,
  payload: SyllabusPayload
): BuiltHigherLessonResult | null {
  const parsed = parseHigherLessonId(lessonId);
  if (!parsed) return null;

  const { levelKey, dayNumber } = parsed;
  const config = HIGHER_LEVEL_CONFIGS[levelKey];
  const blueprints = getHigherLevelBlueprints(levelKey);
  const bp = blueprints.find((b) => b.dayNumber === dayNumber);
  if (!bp) return null;

  const unit = config.units.find((u) => u.id === bp.unitId) ?? config.units[0];
  const dayRawWords = sliceBalanced(payload.words, dayNumber, config.totalDays);
  const dayGrammar = sliceBalanced(payload.grammar, dayNumber, config.totalDays);
  const dayChars = sliceBalanced(payload.chars, dayNumber, config.totalDays);

  const charExamplesByChar = new Map<string, string>();
  const charMetaMap: Record<string, SyllabusChar> = {};
  for (const c of payload.chars) {
    charMetaMap[c.char] = c;
    if (c.examples) charExamplesByChar.set(c.char, c.examples);
  }

  const lessonWords = dayRawWords.map((w, idx) =>
    toHigherVocabWord(w, config.hskLevel, unit.id, unit.featuredSentences, idx, charExamplesByChar)
  );

  // Choose a stroke_check target guaranteed to be a CJK character from today's slice
  const strokeTarget =
    dayChars[0]?.char ??
    normalizeHanziChars(dayRawWords[0]?.hanzi ?? '')[0] ??
    normalizeHanziChars(unit.titleZh)[0] ??
    '好';

  const baseVideo = VERIFIED_ARABIC_VIDEOS[unit.videoKey];
  const extraGrammarSlide =
    dayGrammar.length > 0
      ? [
          {
            titleAr: `نقاط القواعد الرسمية المخصّصة لليوم ${dayNumber}`,
            formula: dayGrammar
              .slice(0, 3)
              .map((g) => `#${g.no} ${g.details || g.content || g.category}`)
              .join(' · '),
            explanationAr: dayGrammar
              .map((g) => `• #${g.no} (${translateGrammarGroupAr(g.group, g.category)}): ${g.details || g.content}`)
              .join('  '),
            exampleZh: unit.featuredSentences[dayNumber % unit.featuredSentences.length]?.hanzi,
            examplePinyin: unit.featuredSentences[dayNumber % unit.featuredSentences.length]?.pinyin,
            exampleAr: unit.featuredSentences[dayNumber % unit.featuredSentences.length]?.arabic,
          },
        ]
      : [];

  const lesson: Lesson = {
    id: bp.id,
    unitId: bp.unitId,
    order: bp.order,
    dayNumber: bp.dayNumber,
    hskLevel: bp.hskLevel,
    levelKey: bp.levelKey,
    titleAr: bp.titleAr,
    titleZh: bp.titleZh,
    subtitleAr: bp.subtitleAr,
    wordIds: dayRawWords.map((w) => w.id),
    xpReward: bp.xpReward,
    estimatedMinutes: bp.estimatedMinutes,
    grammarNote: unit.grammarNote,
    officialSyllabusGrammar: dayGrammar,
    grammarVideo: {
      youtubeId: baseVideo.youtubeId,
      titleAr: baseVideo.titleAr,
      channelAr: baseVideo.channelAr,
      durationAr: baseVideo.durationAr,
      slides: [...unit.slides, ...extraGrammarSlide],
    },
    grammarDrills: buildDrills(
      bp.id,
      dayRawWords,
      payload.words,
      unit.featuredSentences,
      dayGrammar,
      unit.grammarNote,
      dayNumber
    ),
    dialogue: unit.dialogue,
    exercises: buildExercises(
      bp.id,
      dayRawWords,
      payload.words,
      unit.dialogue.lines,
      dayGrammar,
      strokeTarget,
      dayNumber
    ),
  };

  const nextBp = blueprints.find((b) => b.dayNumber === dayNumber + 1);
  const nextLesson: Lesson | null = nextBp
    ? {
        id: nextBp.id,
        unitId: nextBp.unitId,
        order: nextBp.order,
        dayNumber: nextBp.dayNumber,
        hskLevel: nextBp.hskLevel,
        levelKey: nextBp.levelKey,
        titleAr: nextBp.titleAr,
        titleZh: nextBp.titleZh,
        subtitleAr: nextBp.subtitleAr,
        wordIds: [],
        xpReward: nextBp.xpReward,
        grammarNote: unit.grammarNote,
        exercises: [],
      }
    : null;

  return {
    lesson,
    lessonWords,
    featuredSentences: unit.featuredSentences,
    charMetaMap,
    nextLesson,
    backHref: `/levels/${levelKey}`,
    levelKey,
  };
}
