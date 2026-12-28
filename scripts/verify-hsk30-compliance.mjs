import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = process.cwd();
const errors = [];
const assert = (cond, msg) => {
  if (!cond) errors.push(msg);
};

// Lightweight TS module loader for pure src/data/*.ts verification
const cache = new Map();
function loadTs(relPath) {
  const abs = path.resolve(ROOT, relPath);
  if (cache.has(abs)) return cache.get(abs);
  const src = fs.readFileSync(abs, 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: abs,
  });
  const mod = { exports: {} };
  cache.set(abs, mod.exports);
  const customRequire = (id) => {
    if (id.startsWith('@/')) {
      const target = id.slice(2);
      const tsFile = path.resolve(ROOT, 'src', `${target}.ts`);
      if (fs.existsSync(tsFile)) return loadTs(path.relative(ROOT, tsFile));
    }
    if (id.startsWith('.')) {
      const base = path.resolve(path.dirname(abs), id);
      const tsFile = base.endsWith('.ts') ? base : `${base}.ts`;
      if (fs.existsSync(tsFile)) return loadTs(path.relative(ROOT, tsFile));
    }
    return {};
  };
  const fn = new Function('require', 'module', 'exports', transpiled.outputText);
  fn(customRequire, mod, mod.exports);
  cache.set(abs, mod.exports);
  return mod.exports;
}

const ARABIC_RE = /[\u0600-\u06FF]/;
const HANZI_DIR = path.resolve(ROOT, 'public/hanzi-data');
const hasHanziJson = (ch) => fs.existsSync(path.join(HANZI_DIR, `${ch}.json`));

// 1. Official public/hsk-syllabus JSONs
const levels = ['1', '2', '3', '4', '5', '6', '7-9'];
let sumWords = 0;
let sumChars = 0;
let sumGrammar = 0;
let l1Json, l2Json;
for (const lvl of levels) {
  const fp = path.resolve(ROOT, `public/hsk-syllabus/level-${lvl}.json`);
  assert(fs.existsSync(fp), `Missing syllabus JSON: level-${lvl}.json`);
  const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
  sumWords += data.words.length;
  sumChars += data.chars.length;
  sumGrammar += data.grammar.length;
  if (lvl === '1') l1Json = data;
  if (lvl === '2') l2Json = data;
}
assert(l1Json.words.length === 500, `Expected level-1 words=500, got ${l1Json.words.length}`);
assert(l1Json.chars.length === 300, `Expected level-1 chars=300, got ${l1Json.chars.length}`);
assert(l1Json.grammar.length === 48, `Expected level-1 grammar=48, got ${l1Json.grammar.length}`);
assert(sumWords === 11092, `Expected total official words=11092, got ${sumWords}`);
assert(sumChars === 3000, `Expected total official chars=3000, got ${sumChars}`);
assert(
  sumGrammar === 573,
  `Expected total grammar rows=573 (572 official + 1 ※ cross-ref row #123 in L2), got ${sumGrammar}`
);

// 2. HSK 1 Vocab (exact 500/500 with Arabic)
const { HSK1_VOCAB } = loadTs('src/data/hsk1-vocab.ts');
assert(HSK1_VOCAB.length === 500, `Expected HSK1_VOCAB.length=500, got ${HSK1_VOCAB.length}`);
const vocabOfficialIds = new Set(HSK1_VOCAB.map((w) => w.officialId));
const l1OfficialIds = new Set(l1Json.words.map((w) => w.id));
assert(vocabOfficialIds.size === 500, `Expected 500 unique officialIds in HSK1_VOCAB, got ${vocabOfficialIds.size}`);
for (const oid of l1OfficialIds) {
  assert(vocabOfficialIds.has(oid), `Missing official HSK1 word id: ${oid}`);
}
for (const w of HSK1_VOCAB) {
  assert(ARABIC_RE.test(w.arabic || ''), `Missing Arabic translation for word ${w.id} (${w.hanzi})`);
  assert(ARABIC_RE.test(w.example?.arabic || ''), `Missing Arabic example for word ${w.id} (${w.hanzi})`);
}

// 3. HSK 1 Characters (exact 300/300 with Arabic + stroke JSON)
const { HSK1_CHARACTERS } = loadTs('src/data/characters.ts');
assert(HSK1_CHARACTERS.length === 300, `Expected HSK1_CHARACTERS.length=300, got ${HSK1_CHARACTERS.length}`);
const charSet = new Set(HSK1_CHARACTERS.map((c) => c.char));
assert(charSet.size === 300, `Expected 300 unique HSK1 chars, got ${charSet.size}`);
for (const c of l1Json.chars) {
  assert(charSet.has(c.char), `Missing official HSK1 char: ${c.char}`);
  assert(hasHanziJson(c.char), `Missing hanzi-data JSON for HSK1 char: ${c.char}`);
}
for (const c of HSK1_CHARACTERS) {
  assert(ARABIC_RE.test(c.arabic || ''), `Missing Arabic meaning for char ${c.char}`);
}

// 4. HSK 2 Character stroke JSONs (300/300)
for (const c of l2Json.chars) {
  assert(hasHanziJson(c.char), `Missing hanzi-data JSON for HSK2 char: ${c.char}`);
}

// 5. HSK 1 Official Grammar (48/48)
const { HSK1_OFFICIAL_GRAMMAR } = loadTs('src/data/hsk1-grammar-official.ts');
const { HSK1_DAILY_LESSONS, HSK2_DAILY_LESSONS, ALL_LESSONS } = loadTs('src/data/catalog.ts');
const { HSK2_VOCAB } = loadTs('src/data/hsk2.ts');
const { VERIFIED_YOUTUBE_ID_LIST } = loadTs('src/data/lessons-enrichment.ts');
const allowedYoutube = new Set(VERIFIED_YOUTUBE_ID_LIST);

assert(HSK1_OFFICIAL_GRAMMAR.length === 48, `Expected 48 official grammar points, got ${HSK1_OFFICIAL_GRAMMAR.length}`);
const hsk1LessonIds = new Set(HSK1_DAILY_LESSONS.map((l) => l.id));
const gNos = new Set(HSK1_OFFICIAL_GRAMMAR.map((g) => g.officialNo));
assert(gNos.size === 48, `Expected 48 unique officialNo, got ${gNos.size}`);
for (const g of HSK1_OFFICIAL_GRAMMAR) {
  assert(hsk1LessonIds.has(g.lessonId), `Grammar #${g.officialNo} points to unknown lessonId ${g.lessonId}`);
}

// 6. Lesson Partitioning (25 HSK1 covering exact 500 words; 12 HSK2, 60 curated vocab)
assert(HSK1_DAILY_LESSONS.length === 25, `Expected 25 HSK1 lessons, got ${HSK1_DAILY_LESSONS.length}`);
assert(HSK2_DAILY_LESSONS.length === 12, `Expected 12 HSK2 lessons, got ${HSK2_DAILY_LESSONS.length}`);
assert(HSK2_VOCAB.length === 60, `Expected 60 curated HSK2 vocab words, got ${HSK2_VOCAB.length}`);

const assignedHsk1WordIds = [];
for (const l of HSK1_DAILY_LESSONS) assignedHsk1WordIds.push(...l.wordIds);
assert(assignedHsk1WordIds.length === 500, `Expected 500 total assigned wordIds across 25 lessons, got ${assignedHsk1WordIds.length}`);
assert(new Set(assignedHsk1WordIds).size === 500, `Duplicate wordId detected across 25 HSK1 lessons!`);

// 7. All 37 Playable Lessons Enrichment Quality
assert(ALL_LESSONS.length === 37, `Expected 37 total playable lessons, got ${ALL_LESSONS.length}`);
for (const l of ALL_LESSONS) {
  assert(
    l.grammarVideo && allowedYoutube.has(l.grammarVideo.youtubeId),
    `Lesson ${l.id} missing or unverified youtubeId: ${l.grammarVideo?.youtubeId}`
  );
  assert(
    (l.grammarVideo?.slides?.length ?? 0) >= 4,
    `Lesson ${l.id} has < 4 grammar slides (${l.grammarVideo?.slides?.length ?? 0})`
  );
  assert(
    (l.grammarDrills?.length ?? 0) >= 5,
    `Lesson ${l.id} has < 5 grammar drills (${l.grammarDrills?.length ?? 0})`
  );
  assert(
    (l.dialogue?.lines?.length ?? 0) >= 4,
    `Lesson ${l.id} has < 4 dialogue lines (${l.dialogue?.lines?.length ?? 0})`
  );
  assert(
    (l.exercises?.length ?? 0) >= 10,
    `Lesson ${l.id} has < 10 exam exercises (${l.exercises?.length ?? 0})`
  );
  for (const ex of l.exercises) {
    if (ex.type === 'stroke_check' && ex.targetChar) {
      assert(hasHanziJson(ex.targetChar), `Lesson ${l.id} stroke_check char ${ex.targetChar} missing from public/hanzi-data`);
    }
  }
}

// 8. Brand & Renumbering Cleanliness Scan across src/
const bannedStrings = [
  'DaoMing',
  'داومينغ',
  '道明',
  'DaoMeng',
  'داو مِنغ',
  '道梦',
  'SinoPath',
  'الجزء الأول',
  'الجزء الثاني',
  'الجزء الثالث',
  'الجزء ١',
  'الجزء ٢',
  'الجزء ٣',
];
function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx|css|svg)$/.test(entry.name)) out.push(full);
  }
  return out;
}
for (const file of walk(path.resolve(ROOT, 'src'))) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, 'utf8');
  for (const banned of bannedStrings) {
    assert(!content.includes(banned), `Found outdated string "${banned}" in ${rel}`);
  }
  for (const legacyKey of ['daoming', 'daomeng']) {
    if (rel !== 'src/lib/store.tsx') {
      assert(!content.includes(legacyKey), `Found leftover "${legacyKey}" in ${rel}`);
    } else {
      const matches = content.match(new RegExp(legacyKey, 'g')) || [];
      assert(matches.length <= 1, `Expected at most 1 migration reference to "${legacyKey}" in store.tsx, found ${matches.length}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`\n❌ COMPLIANCE AUDIT FAILED (${errors.length} issues):`);
  for (const e of errors.slice(0, 30)) console.error('  -', e);
  process.exit(1);
}

console.log('✅ HSK 3.0 (GF0025-2021) & DaoSino Brand Compliance Audit PASSED!');
console.log(`   - Official syllabus JSONs: ${sumWords} words, ${sumChars} chars, ${sumGrammar} grammar`);
console.log(`   - HSK 1 active: ${HSK1_VOCAB.length} words, ${HSK1_CHARACTERS.length} chars, ${HSK1_OFFICIAL_GRAMMAR.length} grammar, ${HSK1_DAILY_LESSONS.length} daily lessons`);
console.log(`   - HSK 2 active: ${HSK2_VOCAB.length} curated words, ${HSK2_DAILY_LESSONS.length} daily lessons, 300/300 stroke JSONs`);
console.log(`   - All ${ALL_LESSONS.length} lessons: verified Arabic YouTube IDs, >=4 slides, >=5 drills, >=4 dialogue lines, >=10 exam questions`);
console.log('   - Zero leftover outdated brand/part strings across src/');
