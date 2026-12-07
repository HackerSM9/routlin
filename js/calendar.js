// calendar.js 

// ========================================
// CALENDAR FUNCTIONS
// ========================================

import { appData, currentDate, setCurrentDate, selectedDateForModal, setSelectedDateForModal } from './config.js';
import { calculatePredictions } from './health.js';
import { sessionsForDate, deleteSession, formatMinutes } from './study.js';
import { getSubject, getChapter } from './syllabusUser.js';

// Render calendar grid
export function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    document.getElementById('currentMonthYear').textContent = 
        currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const calendarDays = document.getElementById('calendarDays');
    calendarDays.innerHTML = '';
    
    // Get predicted period dates
    const predictions = calculatePredictions();
    const predictedDates = new Set();
    
    predictions.forEach(pred => {
        const start = new Date(pred.start);
        const end = new Date(pred.end);
        
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            predictedDates.add(d.toISOString().split('T')[0]);
        }
    });

    // Get ACTUAL (Past) period dates
    const actualPeriodDates = new Set();
    const userData = appData.users[appData.currentUser];
    
    if (userData && userData.health && userData.health.entries) {
        userData.health.entries.forEach(entry => {
            const start = new Date(entry.startDate);
            const end = new Date(entry.endDate);
            for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                actualPeriodDates.add(d.toISOString().split('T')[0]);
            }
        });
    }
    
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        calendarDays.appendChild(emptyDay);
    }
    
    const today = new Date();
    
    for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day bg-gray-100';
        if (document.body.classList.contains('dark')) {
            dayDiv.className = 'calendar-day bg-gray-700';
        }
        
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const cellDate = new Date(year, month, day);
        
        const todayMidnight = new Date();
        todayMidnight.setHours(0, 0, 0, 0);
        const isFuture = cellDate > todayMidnight;
        
        // Check dates
        const isPredictedPeriod = predictedDates.has(dateStr);
        const isActualPeriod = actualPeriodDates.has(dateStr);
        
        if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
            dayDiv.classList.add('today');
        }
        
        // --- NEW COLOR LOGIC ---
        if (isActualPeriod) {
            // Dark pink for confirmed past/current periods
            dayDiv.style.border = '2px solid #be185d'; // Dark Pink
        } else if (isPredictedPeriod) {
            // Baby pink border for predictions
            dayDiv.style.border = '2px solid #f9a8d4'; // Baby Pink
            dayDiv.style.boxShadow = '0 0 4px rgba(249, 168, 212, 0.3)';
        }
        
        if (isFuture) {
            dayDiv.style.opacity = '0.3';
            dayDiv.style.cursor = 'not-allowed';
            dayDiv.style.pointerEvents = 'none';
        }
        
        const dayNumber = document.createElement('div');
        dayNumber.textContent = day;
        dayDiv.appendChild(dayNumber);

        // Study minutes badge (JEE study tracking)
        const daySessions = sessionsForDate(dateStr);
        const dayMinutes = daySessions.reduce((n, s) => n + (s.minutes || 0), 0);
        if (dayMinutes > 0) {
            const minLabel = document.createElement('div');
            minLabel.className = 'day-min-label';
            minLabel.textContent = formatMinutes(dayMinutes);
            dayDiv.appendChild(minLabel);
        }
        
        if (!isFuture) {
            dayDiv.onclick = () => openDayModal(dateStr);
        }
        calendarDays.appendChild(dayDiv);
    }
}

// Change month (navigation)
export function changeMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    renderCalendar();
}

// Open the day detail modal (study sessions)
export function openDayModal(dateStr) {
    setSelectedDateForModal(dateStr);
    const modal = document.getElementById('dayModal');
    
    const selectedDateEl = document.getElementById('selectedDate');
    selectedDateEl.textContent =
        new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    selectedDateEl.dataset.date = dateStr;

    renderDayStudyList();
    modal.classList.add('active');
}

// Close the day detail modal
export function closeDayModal() {
    document.getElementById('dayModal').classList.remove('active');
}

// Render the "study sessions" section inside the day modal
export function renderDayStudyList() {
    const box = document.getElementById('dayStudyList');
    if (!box) return;
    const dateStr = selectedDateForModal;
    if (!dateStr) { box.innerHTML = ''; return; }
    const sessions = sessionsForDate(dateStr);
    const totalMin = sessions.reduce((n, s) => n + (s.minutes || 0), 0);

    if (sessions.length === 0) {
        box.innerHTML = '<p class="text-sm text-gray-500">No study logged for this day yet.</p>';
        return;
    }

    box.innerHTML = `
        <div class="text-xs text-gray-500 mb-2">Total: <strong>${formatMinutes(totalMin)}</strong> • ${sessions.length} session${sessions.length === 1 ? '' : 's'}</div>
        ${sessions.map(s => {
            const subject = s.subjectId ? getSubject(s.subjectId) : null;
            const chapter = s.chapterId ? getChapter(s.chapterId) : null;
            return `
                <div class="day-session-row">
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 flex-wrap">
                            ${subject ? `<span class="task-chip" style="background:${subject.color}20;color:${subject.color}">${subject.icon} ${subject.short}</span>` : ''}
                            <span class="font-semibold text-sm">${formatMinutes(s.minutes)}</span>
                            ${s.questions ? `<span class="text-xs text-gray-500">• ${s.questions} Q</span>` : ''}
                            <span class="text-xs text-gray-400">conf ${s.confidence}/5</span>
                        </div>
                        ${chapter ? `<div class="text-xs text-gray-500 truncate">${chapter.name}</div>` : ''}
                        ${s.note ? `<div class="text-xs text-gray-500 italic truncate">${escapeHtml(s.note)}</div>` : ''}
                    </div>
                    <button class="task-action delete day-session-delete" data-session="${s.id}">🗑</button>
                </div>
            `;
        }).join('')}
    `;

    box.querySelectorAll('.day-session-delete').forEach(btn => {
        btn.onclick = () => {
            deleteSession(btn.dataset.session);
            renderCalendar();
            renderDayStudyList();
            if (window.renderSyllabus) window.renderSyllabus();
            if (window.updateStats) window.updateStats();
        };
    });
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
