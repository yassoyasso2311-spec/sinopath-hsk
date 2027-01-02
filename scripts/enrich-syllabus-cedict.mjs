import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import ts from 'typescript';

const ROOT = process.cwd();
const CEDICT_URL = 'https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz';
const LEVELS = ['1', '2', '3', '4', '5', '6', '7-9'];

// Lightweight TS loader to pull curated English glosses from HSK1/HSK2 vocab
const tsCache = new Map();
function loadTs(relPath) {
  const abs = path.resolve(ROOT, relPath);
  if (tsCache.has(abs)) return tsCache.get(abs);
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
  tsCache.set(abs, mod.exports);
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
  tsCache.set(abs, mod.exports);
  return mod.exports;
}

function cleanDefList(rawDefs) {
  const cleaned = [];
  const fallbacks = [];
  for (const d of rawDefs) {
    const t = d.trim();
    if (!t) continue;
    if (/^CL:/i.test(t)) continue;
    if (/^(old |archaic |also )?variant of /i.test(t) || /^see /i.test(t)) {
      fallbacks.push(t);
      continue;
    }
    if (/^surname /i.test(t)) {
      fallbacks.push(t);
      continue;
    }
    // Strip verbose bracketed traditional refs
    const concise = t.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
    if (concise && !cleaned.includes(concise)) cleaned.push(concise);
    if (cleaned.length >= 3) break;
  }
  const chosen = cleaned.length > 0 ? cleaned : fallbacks.slice(0, 2);
  let out = chosen.join('; ');
  if (out.length > 110) out = `${out.slice(0, 107).replace(/[;,\s]+$/, '')}...`;
  return out;
}

function generateLookupKeys(word) {
  const candidates = [];
  const add = (s) => {
    const v = s.trim();
    if (v && !candidates.includes(v)) candidates.push(v);
  };
  const rawHanzi = word.hanzi || '';
  const rawForm = word.officialForm || rawHanzi;

  add(rawHanzi);
  add(rawForm);

  // Split alternatives like 零|〇 or 哪儿|哪里
  for (const part of rawForm.split(/[|｜/]/)) {
    const stripped = part
      .replace(/（[^）]*）/g, '')
      .replace(/\([^)]*\)/g, '')
      .replace(/[0-9]+$/g, '')
      .trim();
    add(stripped);
    if (stripped.endsWith('儿') && stripped.length > 1) {
      add(stripped.slice(0, -1));
    }
  }
  const hanziNoParen = rawHanzi
    .replace(/（[^）]*）/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/[0-9]+$/g, '')
    .trim();
  add(hanziNoParen);
  if (hanziNoParen.endsWith('儿') && hanziNoParen.length > 1) {
    add(hanziNoParen.slice(0, -1));
  }
  // Remove trailing punctuation/symbols
  add(hanziNoParen.replace(/[^\u4e00-\u9fff]/g, ''));

  return candidates;
}

async function main() {
  console.log('Downloading CC-CEDICT from MDBG...');
  const res = await fetch(CEDICT_URL);
  if (!res.ok) throw new Error(`CC-CEDICT HTTP ${res.status}`);
  const gzBuf = Buffer.from(await res.arrayBuffer());
  const txt = zlib.gunzipSync(gzBuf).toString('utf8');
  console.log(`Parsed CC-CEDICT raw size: ${(txt.length / 1024 / 1024).toFixed(2)} MB`);

  const cedict = new Map();
  const lineRe = /^(\S+)\s+(\S+)\s+\[([^\]]+)\]\s+\/(.+)\/\s*$/;
  for (const line of txt.split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue;
    const m = lineRe.exec(line);
    if (!m) continue;
    const simp = m[2];
    const defs = m[4].split('/');
    const formatted = cleanDefList(defs);
    if (!formatted) continue;
    const existing = cedict.get(simp);
    // Prefer non-surname, non-variant entry if multiple exist for same simplified headword
    if (!existing) {
      cedict.set(simp, formatted);
    } else if (/^(surname|variant|see )/i.test(existing) && !/^(surname|variant|see )/i.test(formatted)) {
      cedict.set(simp, formatted);
    }
  }
  console.log(`Indexed ${cedict.size} unique simplified CC-CEDICT entries.`);

  const { HSK1_VOCAB } = loadTs('src/data/hsk1-vocab.ts');
  const { HSK2_VOCAB } = loadTs('src/data/hsk2.ts');
  const curatedEnByHanzi = new Map();
  for (const w of [...HSK1_VOCAB, ...HSK2_VOCAB]) {
    if (w.english && !curatedEnByHanzi.has(w.hanzi)) {
      curatedEnByHanzi.set(w.hanzi, w.english);
    }
  }

  let grandTotal = 0;
  let grandWithDef = 0;
  let grandNewlyFilled = 0;

  for (const lvl of LEVELS) {
    const fp = path.resolve(ROOT, `public/hsk-syllabus/level-${lvl}.json`);
    const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
    let withDef = 0;
    let newlyFilled = 0;

    for (const w of data.words) {
      if (w.en && w.en.trim().length > 0) {
        withDef += 1;
        continue;
      }
      let found = '';
      for (const key of generateLookupKeys(w)) {
        if (cedict.has(key)) {
          found = cedict.get(key);
          break;
        }
        if (curatedEnByHanzi.has(key)) {
          found = curatedEnByHanzi.get(key);
          break;
        }
      }
      if (found) {
        w.en = found;
        withDef += 1;
        newlyFilled += 1;
      }
    }

    // Compact JSON keeps level-7-9.json fast to download on mobile
    fs.writeFileSync(fp, JSON.stringify(data), 'utf8');
    const pct = ((withDef / data.words.length) * 100).toFixed(1);
    const sizeKb = (fs.statSync(fp).size / 1024).toFixed(0);
    console.log(`Level ${lvl}: ${withDef}/${data.words.length} (${pct}%) defined | +${newlyFilled} added | ${sizeKb} KB`);
    grandTotal += data.words.length;
    grandWithDef += withDef;
    grandNewlyFilled += newlyFilled;
  }

  console.log(`\nTOTAL: ${grandWithDef}/${grandTotal} (${((grandWithDef / grandTotal) * 100).toFixed(1)}%) defined | +${grandNewlyFilled} newly enriched via CC-CEDICT`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
