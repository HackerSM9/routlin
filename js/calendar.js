// calendar.js 

// ========================================
// CALENDAR FUNCTIONS
// ========================================

import { appData, currentDate, setCurrentDate, selectedDateForModal, setSelectedDateForModal } from './config.js';
import { saveData } from './data.js';
import { updateStats } from './stats.js';
import { calculatePredictions } from './health.js';
import { sessionsForDate, deleteSession, formatMinutes } from './study.js';
import { getSubject, getChapter } from './syllabus.js';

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
        
        const dayTags = userData.entries[dateStr] || [];
        if (dayTags.length > 0) {
            dayDiv.classList.add('has-tags');
        }
        
        const dayNumber = document.createElement('div');
        dayNumber.textContent = day;
        dayDiv.appendChild(dayNumber);
        
        if (dayTags.length > 0) {
            const dotsContainer = document.createElement('div');
            dotsContainer.className = 'tag-dots';
            dayTags.slice(0, 4).forEach(tagId => {
                const tag = userData.tags.find(t => t.id === tagId);
                if (tag) {
                    const dot = document.createElement('div');
                    dot.className = 'tag-dot';
                    dot.style.backgroundColor = tag.color;
                    dotsContainer.appendChild(dot);
                }
            });
            if (dayTags.length > 4) {
                const moreDot = document.createElement('div');
                moreDot.textContent = '+';
                moreDot.className = 'text-xs';
                dotsContainer.appendChild(moreDot);
            }
            dayDiv.appendChild(dotsContainer);
        }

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
            dayDiv.onclick = () => openTagSelectionModal(dateStr);
        }
        calendarDays.appendChild(dayDiv);
    }
}

// Change month (navigation)
export function changeMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    renderCalendar();
}

// Open tag selection modal for a date
export function openTagSelectionModal(dateStr) {
    setSelectedDateForModal(dateStr);
    const modal = document.getElementById('tagSelectionModal');
    const userData = appData.users[appData.currentUser];
    const selectedTags = userData.entries[dateStr] || [];
    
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
    
    const tagCheckboxList = document.getElementById('tagCheckboxList');
    tagCheckboxList.innerHTML = '';
    
    if (userData.tags.length === 0) {
        tagCheckboxList.innerHTML = '<p class="text-gray-500">No tags yet. Create tags in the Tags tab.</p>';
    } else {
        userData.tags.forEach(tag => {
            const checkboxDiv = document.createElement('div');
            checkboxDiv.className = 'tag-checkbox';
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `tag-${tag.id}`;
            checkbox.checked = selectedTags.includes(tag.id);
            checkbox.className = 'w-5 h-5';
            
            const colorBox = document.createElement('div');
            colorBox.className = 'w-6 h-6 rounded';
            colorBox.style.backgroundColor = tag.color;
            
            const label = document.createElement('label');
            label.textContent = tag.name;
            label.className = 'flex-1 cursor-pointer';
            label.htmlFor = `tag-${tag.id}`;
            
            checkboxDiv.appendChild(checkbox);
            checkboxDiv.appendChild(colorBox);
            checkboxDiv.appendChild(label);
            
            checkboxDiv.onclick = (e) => {
                if (e.target.tagName !== 'INPUT') {
                    checkbox.checked = !checkbox.checked;
                }
            };
            
            tagCheckboxList.appendChild(checkboxDiv);
        });
    }
    
    modal.classList.add('active');
}

// Close tag selection modal
export function closeTagSelectionModal() {
    document.getElementById('tagSelectionModal').classList.remove('active');
}

// Save tag selection for a date
export function saveTagSelection() {
    const userData = appData.users[appData.currentUser];
    const selectedTags = [];
    
    userData.tags.forEach(tag => {
        const checkbox = document.getElementById(`tag-${tag.id}`);
        if (checkbox && checkbox.checked) {
            selectedTags.push(tag.id);
        }
    });
    
    if (selectedTags.length > 0) {
        userData.entries[selectedDateForModal] = selectedTags;
    } else {
        delete userData.entries[selectedDateForModal];
    }
    
    saveData();
    closeTagSelectionModal();
    renderCalendar();
    updateStats();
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
