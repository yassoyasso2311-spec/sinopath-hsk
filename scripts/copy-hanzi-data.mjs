import fs from 'node:fs';
import path from 'node:path';

const projectRoot = process.cwd();
const dataDir = path.join(projectRoot, 'src', 'data');
const syllabusDir = path.join(projectRoot, 'public', 'hsk-syllabus');
const sourceDir = path.join(projectRoot, 'node_modules', 'hanzi-writer-data');
const targetDir = path.join(projectRoot, 'public', 'hanzi-data');

if (!fs.existsSync(sourceDir)) {
  console.error('hanzi-writer-data not found at', sourceDir);
  process.exit(1);
}

fs.mkdirSync(targetDir, { recursive: true });

const charSet = new Set();

// Include ALL official HSK 1 (300) and HSK 2 (300) characters from public/hsk-syllabus
for (const fname of ['level-1.json', 'level-2.json']) {
  const fpath = path.join(syllabusDir, fname);
  if (fs.existsSync(fpath)) {
    const payload = JSON.parse(fs.readFileSync(fpath, 'utf8'));
    for (const c of payload.chars ?? []) {
      if (c.char && /[\u4e00-\u9fff]/.test(c.char)) charSet.add(c.char);
    }
  }
}

// Also include every Hanzi appearing anywhere in src/data/*.ts|tsx
if (fs.existsSync(dataDir)) {
  for (const file of fs.readdirSync(dataDir)) {
    if (!file.endsWith('.ts') && !file.endsWith('.tsx')) continue;
    const content = fs.readFileSync(path.join(dataDir, file), 'utf8');
    const matches = content.match(/[\u4e00-\u9fff]/g) ?? [];
    for (const ch of matches) {
      charSet.add(ch);
    }
  }
}

let copied = 0;
let missing = 0;
for (const ch of charSet) {
  const srcFile = path.join(sourceDir, `${ch}.json`);
  const dstFile = path.join(targetDir, `${ch}.json`);
  if (fs.existsSync(srcFile)) {
    fs.copyFileSync(srcFile, dstFile);
    copied += 1;
  } else {
    missing += 1;
  }
}

console.log(`Copied ${copied} Hanzi stroke-order JSON files to public/hanzi-data/ (${missing} unavailable).`);
