// ========================================
// STATISTICS — study analytics (no tags, everything free)
// ========================================

import { appData, statsChart, setStatsChart, trendChart, setTrendChart, currentTrendPeriod, setCurrentTrendPeriod } from './config.js';
import { getDateRange } from './utils.js';
import { SUBJECTS } from './syllabus.js';
import { subjectStats, dailyMinutes, studySummary, formatMinutes, studyStreak } from './study.js';

const PERIOD_LABELS = {
    daily: 'Today',
    weekly: 'This Week',
    monthly: 'This Month',
    yearly: 'This Year'
};

const TREND_LABELS = {
    '7days': 'Past 7 Days',
    '30days': 'Past 30 Days',
    '365days': 'Past Year'
};

function sessionsInPeriod(period) {
    const userData = appData.users[appData.currentUser];
    const sessions = (userData.study && userData.study.sessions) || [];
    const range = getDateRange(period);
    const start = range.start;
    const end = range.end;
    return sessions.filter(s => {
        const [y, m, d] = s.date.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        return dt >= start && dt <= end;
    });
}

function isDark() {
    return document.body.classList.contains('dark');
}

// ---- main stats ---------------------------------------------------------

export function updateStats() {
    const period = document.getElementById('statsPeriod').value;
    const sessions = sessionsInPeriod(period);
    const minutes = sessions.reduce((n, s) => n + (s.minutes || 0), 0);
    const questions = sessions.reduce((n, s) => n + (s.questions || 0), 0);

    // period info banner
    const periodInfo = document.getElementById('periodInfo');
    const range = getDateRange(period);
    const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    let text;
    if (period === 'daily') text = `📅 Today • ${fmt(range.start)}`;
    else if (period === 'weekly') text = `📅 This week • ${fmt(range.start)} – ${fmt(range.end)}`;
    else if (period === 'monthly') text = `📅 ${range.start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`;
    else text = `📅 Year ${range.start.getFullYear()}`;
    periodInfo.querySelector('.text-sm').textContent = `${text}  •  ${formatMinutes(minutes)} studied  •  ${sessions.length} session${sessions.length === 1 ? '' : 's'}  •  ${questions} questions`;
    periodInfo.style.background = isDark() ? '#1e3a5f' : '#e0f2fe';
    const label = periodInfo.querySelector('.text-sm');
    label.classList.toggle('text-blue-900', !isDark());
    label.classList.toggle('text-blue-200', isDark());

    // per-subject minutes for this period
    const bySubject = {};
    SUBJECTS.forEach(s => { bySubject[s.id] = { ...s, minutes: 0, sessions: 0, questions: 0 }; });
    sessions.forEach(s => {
        const row = bySubject[s.subjectId];
        if (!row) return;
        row.minutes += s.minutes || 0;
        row.sessions += 1;
        row.questions += s.questions || 0;
    });

    const rows = SUBJECTS.map(s => bySubject[s.id]).filter(r => r.minutes > 0);
    const chartCanvas = document.getElementById('statsChart');
    const noDataMsg = document.getElementById('statsNoData');
    const statsDetails = document.getElementById('statsDetails');

    if (statsChart) { statsChart.destroy(); setStatsChart(null); }

    if (rows.length === 0) {
        chartCanvas.style.display = 'none';
        noDataMsg.style.display = 'block';
        statsDetails.innerHTML = `<div class="stats-card"><div class="text-gray-500">No study sessions in this period. Tap a calendar day or the Syllabus tab to log one.</div></div>`;
        updateTrendChart();
        updateStreaks();
        return;
    }

    chartCanvas.style.display = 'block';
    noDataMsg.style.display = 'none';

    const chart = new Chart(chartCanvas, {
        type: 'doughnut',
        data: {
            labels: rows.map(r => `${r.icon} ${r.name}`),
            datasets: [{
                data: rows.map(r => r.minutes),
                backgroundColor: rows.map(r => r.color),
                borderWidth: 2,
                borderColor: isDark() ? '#1a1a1a' : '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: isDark() ? '#e0e0e0' : '#1f2937', padding: 14, font: { size: 12 } } },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                            return ` ${formatMinutes(ctx.raw)} (${((ctx.raw / total) * 100).toFixed(1)}%)`;
                        }
                    }
                }
            }
        }
    });
    setStatsChart(chart);

    const top = rows.slice().sort((a, b) => b.minutes - a.minutes)[0];
    statsDetails.innerHTML = `
        <div class="stats-card">
            <div class="flex items-center gap-2 mb-2">
                <span class="text-green-500 text-lg">▲</span>
                <strong>Most studied:</strong> <span>${top.icon} ${top.name}</span>
                <span class="text-gray-500">(${formatMinutes(top.minutes)})</span>
            </div>
            <div class="text-sm text-gray-500">
                ${rows.length} subject${rows.length === 1 ? '' : 's'} active • average confidence ${
                    (sessions.reduce((n, s) => n + (s.confidence || 0), 0) / (sessions.length || 1)).toFixed(1)
                } / 5
            </div>
        </div>`;

    updateTrendChart();
    updateStreaks();
}

// ---- trend chart --------------------------------------------------------

export function setTrendPeriod(period) {
    setCurrentTrendPeriod(period);
    document.querySelectorAll('.period-btn').forEach(btn => btn.classList.remove('active'));
    const btn = document.querySelector(`.period-btn[onclick*="'${period}'"]`);
    if (btn) btn.classList.add('active');
    updateTrendChart();
}

export function updateTrendChart() {
    const days = currentTrendPeriod === '7days' ? 7 : currentTrendPeriod === '30days' ? 30 : 365;
    renderTrendChart(days);
}

function renderTrendChart(days) {
    const chartCanvas = document.getElementById('trendChart');
    const noDataMsg = document.getElementById('trendNoData');

    if (trendChart) { trendChart.destroy(); setTrendChart(null); }

    const data = dailyMinutes(days);
    const hasData = data.some(d => d.minutes > 0);

    if (!hasData) {
        chartCanvas.style.display = 'none';
        noDataMsg.style.display = 'block';
        return;
    }

    chartCanvas.style.display = 'block';
    noDataMsg.style.display = 'none';

    const goal = (appData.users[appData.currentUser].study?.settings?.dailyGoalMin) || 240;
    const labels = days === 365
        ? data.map(d => d.date.slice(0, 7))       // group by month label
        : data.map(d => (d.label || '').slice(0, 2));

    const chart = new Chart(chartCanvas, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Minutes',
                data: data.map(d => d.minutes),
                backgroundColor: data.map(d => (d.minutes >= goal ? '#10b981' : '#6366f1')),
                borderRadius: 3,
                maxBarThickness: days === 365 ? 8 : 22
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        title: (items) => {
                            const i = items[0].dataIndex;
                            return days === 365 ? `Month ${data[i].date}` : data[i].date;
                        },
                        label: (ctx) => ` ${formatMinutes(ctx.raw)} studied`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: isDark() ? '#e0e0e0' : '#1f2937' },
                    grid: { color: isDark() ? '#404040' : '#e5e7eb' }
                },
                x: {
                    ticks: {
                        color: isDark() ? '#e0e0e0' : '#1f2937',
                        maxRotation: days === 365 ? 0 : 45,
                        autoSkip: true,
                        maxTicksLimit: days === 365 ? 12 : 10
                    },
                    grid: { color: isDark() ? '#404040' : '#e5e7eb' }
                }
            }
        }
    });
    setTrendChart(chart);
}

// ---- streaks ------------------------------------------------------------

export function updateStreaks() {
    const el = document.getElementById('streaksList');
    if (!el) return;
    const sum = studySummary();
    const stats = subjectStats();
    const best = stats.reduce((a, b) => (b.minutes > a.minutes ? b : a), { name: '—', icon: '📘', minutes: 0 });

    el.innerHTML = `
        <div class="grid grid-cols-2 gap-3 text-center mb-3">
            <div class="p-3 rounded-lg" style="background:${isDark() ? '#374151' : '#f9fafb'};">
                <div class="text-2xl font-bold">${sum.streak}🔥</div>
                <div class="text-xs text-gray-500">Day streak</div>
            </div>
            <div class="p-3 rounded-lg" style="background:${isDark() ? '#374151' : '#f9fafb'};">
                <div class="text-2xl font-bold">${formatMinutes(sum.total)}</div>
                <div class="text-xs text-gray-500">Total studied</div>
            </div>
        </div>
        <div class="text-sm text-gray-500">Most studied subject: <strong>${best.icon} ${best.name}</strong> (${formatMinutes(best.minutes)})</div>`;
}

// keep config in sync if other modules read the current trend period
export { currentTrendPeriod, TREND_LABELS, PERIOD_LABELS };
