import fs from 'node:fs';
import path from 'node:path';

const projectRoot = process.cwd();
const dataDir = path.join(projectRoot, 'src', 'data');
const sourceDir = path.join(projectRoot, 'node_modules', 'hanzi-writer-data');
const targetDir = path.join(projectRoot, 'public', 'hanzi-data');

if (!fs.existsSync(sourceDir)) {
  console.error('hanzi-writer-data not found at', sourceDir);
  process.exit(1);
}

fs.mkdirSync(targetDir, { recursive: true });

// Core HSK 1 characters to ensure baseline coverage
const extraChars =
  '一二三四五六七八九十百零年月日时分点半星期今天明昨早晚上下左右中东西南北大小多少高低冷热新旧好坏忙快乐爱喜欢吃喝看听读说写做去来回坐走跑开关注叫是有的不在没很太真都也就还也这那哪谁什么怎么几多少个本只块杯碗家口人男女子爸妈哥姐弟妹朋友老同学老师医生猫狗鱼肉米饭面包茶水咖啡果苹果牛奶菜书笔车门路山火木林森风雪雨天云电手足目耳口心身头脸';

const charSet = new Set();
for (const ch of extraChars) {
  if (/[\u4e00-\u9fff]/.test(ch)) charSet.add(ch);
}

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
