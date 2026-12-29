import type { LearningStoreData } from '@/types/learning';

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function computeSummaryMetrics(data: LearningStoreData) {
  const totalMinutes = data.studySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const pureSessions = data.studySessions.filter((s) => s.distractionsCount === 0);
  const pureMinutes = pureSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const focusDepthPct =
    totalMinutes > 0 ? Math.round((pureMinutes / totalMinutes) * 100) : 100;
  const completedLessons = Object.values(data.lessonProgress).filter((l) => l.completed).length;
  return { totalMinutes, totalHours, focusDepthPct, completedLessons };
}

export function downloadProgressCsv(data: LearningStoreData): void {
  if (typeof window === 'undefined') return;
  const { totalMinutes, totalHours, focusDepthPct, completedLessons } = computeSummaryMetrics(data);

  const lines: string[] = [];
  lines.push(['ملخص تقرير داو سينو (DaoSino)', 'القيمة'].map(escapeCsvCell).join(','));
  lines.push(['الاسم', data.profile.displayName].map(escapeCsvCell).join(','));
  lines.push(['إجمالي XP', data.profile.totalXp].map(escapeCsvCell).join(','));
  lines.push(['سلسلة الأيام الحالية', data.profile.currentStreak].map(escapeCsvCell).join(','));
  lines.push(['الدروس المكتملة', completedLessons].map(escapeCsvCell).join(','));
  lines.push(['إجمالي ساعات المذاكرة', totalHours].map(escapeCsvCell).join(','));
  lines.push(['إجمالي الدقائق', totalMinutes].map(escapeCsvCell).join(','));
  lines.push(['نسبة الوقت الصافي (Focus Depth)', `${focusDepthPct}%`].map(escapeCsvCell).join(','));
  lines.push(['بطاقات SRS', Object.keys(data.srsCards).length].map(escapeCsvCell).join(','));
  lines.push(['الجمل المحفوظة', data.savedSentences.length].map(escapeCsvCell).join(','));
  lines.push('');

  lines.push(['جلسات المذاكرة', 'النوع', 'المدة (دقيقة)', 'التشتت', 'المستوى', 'ملاحظات'].map(escapeCsvCell).join(','));
  data.studySessions.forEach((s) => {
    lines.push(
      [s.studyDate, s.sessionType, s.durationMinutes, s.distractionsCount, `HSK ${s.hskLevel}`, s.notes]
        .map(escapeCsvCell)
        .join(',')
    );
  });
  lines.push('');

  lines.push(['ملاحظات الإنجاز اليومية', 'العنوان', 'المزاج', 'المحتوى'].map(escapeCsvCell).join(','));
  data.dailyNotes.forEach((n) => {
    lines.push([n.noteDate, n.title, n.mood, n.content].map(escapeCsvCell).join(','));
  });
  lines.push('');

  lines.push(['الاختبارات التجريبية', 'الاستماع', 'القراءة', 'الكتابة', 'الإجمالي', 'النتيجة'].map(escapeCsvCell).join(','));
  data.examAttempts.forEach((e) => {
    lines.push(
      [
        `HSK ${e.hskLevel}`,
        e.listeningScore,
        e.readingScore,
        e.writingScore,
        `${e.totalScore}/300`,
        e.passed ? 'ناجح' : 'إعادة',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  });

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `daosino-progress-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printProgressReport(data: LearningStoreData): void {
  if (typeof window === 'undefined') return;
  const win = window.open('', '_blank', 'width=860,height=720');
  if (!win) return;

  const { totalHours, focusDepthPct, completedLessons } = computeSummaryMetrics(data);
  const dateLabel = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const sessionsRows =
    data.studySessions.length === 0
      ? '<tr><td colspan="4" style="text-align:center;color:#78716c;">لا توجد جلسات مسجلة بعد.</td></tr>'
      : data.studySessions
          .slice(0, 30)
          .map(
            (s) =>
              `<tr><td>${escapeHtml(s.studyDate)}</td><td>HSK ${s.hskLevel}</td><td>${s.durationMinutes} د</td><td>${escapeHtml(s.notes || '-')}</td></tr>`
          )
          .join('');

  const notesRows =
    data.dailyNotes.length === 0
      ? '<tr><td colspan="3" style="text-align:center;color:#78716c;">لا توجد ملاحظات يومية بعد.</td></tr>'
      : data.dailyNotes
          .slice(0, 20)
          .map(
            (n) =>
              `<tr><td>${escapeHtml(n.noteDate)}</td><td>${escapeHtml(n.title)}</td><td>${escapeHtml(n.content)}</td></tr>`
          )
          .join('');

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<title>تقرير تقدم داو سينو (DaoSino)</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #1c1917; background: #fff; padding: 28px; line-height: 1.6; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #c83e2b; padding-bottom: 12px; margin-bottom: 20px; }
  .brand { font-size: 22px; font-weight: 800; color: #c83e2b; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 24px; }
  .kpi { border: 1px solid #e7e0d5; background: #faf7f2; border-radius: 12px; padding: 12px; text-align: center; }
  .kpi strong { display: block; font-size: 20px; color: #1c1917; }
  .kpi span { font-size: 11px; color: #57534e; }
  h2 { font-size: 16px; margin: 20px 0 8px; color: #1d7a63; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 16px; }
  th, td { border: 1px solid #e7e0d5; padding: 8px; text-align: right; }
  th { background: #f3ede3; }
  @media print { body { padding: 10px; } }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">داو سينو — DaoSino (HSK 3.0)</div>
      <div style="font-size:13px;color:#57534e;">تقرير التقدم وعمق التركيز · ${escapeHtml(data.profile.displayName)}</div>
    </div>
    <div style="font-size:12px;color:#78716c;">${escapeHtml(dateLabel)}</div>
  </div>
  <div class="grid">
    <div class="kpi"><strong>${totalHours} س</strong><span>إجمالي ساعات المذاكرة</span></div>
    <div class="kpi"><strong>${focusDepthPct}%</strong><span>نسبة الوقت الصافي</span></div>
    <div class="kpi"><strong>${completedLessons}</strong><span>دروس مكتملة</span></div>
    <div class="kpi"><strong>${data.profile.totalXp} XP</strong><span>نقاط الخبرة</span></div>
  </div>
  <h2>آخر جلسات المذاكرة والتركيز</h2>
  <table><thead><tr><th>التاريخ</th><th>المستوى</th><th>المدة</th><th>الملاحظات</th></tr></thead><tbody>${sessionsRows}</tbody></table>
  <h2>ملاحظات الإنجاز اليومية</h2>
  <table><thead><tr><th>التاريخ</th><th>العنوان</th><th>التفاصيل</th></tr></thead><tbody>${notesRows}</tbody></table>
  <script>window.onload = function () { window.print(); };</script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
