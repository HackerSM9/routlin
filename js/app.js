// ========================================
// MAIN APP – ENTRY POINT
// ========================================

// Imports from other modules
import { appData, setAppData } from './config.js';
import { togglePassword } from './utils.js';
import { loadData, saveData } from './data.js';
import { toggleAuthForm, signup, login, logout, deleteAccount, initAuthListeners } from './auth.js';
import { renderCalendar, changeMonth, openTagSelectionModal, closeTagSelectionModal, saveTagSelection } from './calendar.js';
import { renderTags, openAddTagModal, closeAddTagModal, saveNewTag, openEditTagModal, closeEditTagModal, saveEditTag, deleteTag, tryCustomColor } from './tags.js';
import { updateStats, setTrendPeriod, tryPremiumFeature } from './stats.js';
import { openAddGoalModal, closeAddGoalModal, saveGoal, updateGoals, deleteGoal } from './goals.js';
import { changePassword, toggleDarkMode, exportData } from './profile.js';
import { initHealthData, renderHealthTab, openHealthSetup, closeHealthSetup, saveHealthSetup, openLogPeriodModal, closeLogPeriodModal, logPeriod, openEditHealthSettings, closeEditHealthSettings, saveHealthSettings, deletePeriodEntry } from './health.js';
import { initNotifications, enableNotifications, renderNotifStatus, checkDueTasks, handleNotificationQueryParams, notificationStatus } from './notifications.js';
import { renderTasks, openAddTaskModal, openEditTaskModal, closeTaskModal, saveTask, completeTaskWithRepeat, completeTask, snoozeTask } from './tasks.js';
import { ensureStudy } from './study.js';
import { renderSyllabus, renderSyllabusOverview, renderChapterList, toggleChapter, expandAllSubtopics, cycleSubtopicStatus, openStudyModal, openStudyModalForSelectedDate, closeStudyModal, saveStudySession, saveStudySettings, loadStudySettings, renderStudyStats, initSyllabusFilters, updateNavBadge } from './syllabusUI.js';
import { vibrateLogin, vibrateTabChange } from './haptics.js';
import { customAlert, customConfirm } from './modals.js';

// Make functions globally accessible for onclick handlers
window.togglePassword = togglePassword;
window.toggleAuthForm = toggleAuthForm;
window.signup = signup;
window.login = login;
window.logout = logout;
window.deleteAccount = deleteAccount;
window.renderCalendar = renderCalendar;
window.changeMonth = changeMonth;
window.openTagSelectionModal = openTagSelectionModal;
window.closeTagSelectionModal = closeTagSelectionModal;
window.saveTagSelection = saveTagSelection;
window.renderTags = renderTags;
window.openAddTagModal = openAddTagModal;
window.closeAddTagModal = closeAddTagModal;
window.saveNewTag = saveNewTag;
window.openEditTagModal = openEditTagModal;
window.closeEditTagModal = closeEditTagModal;
window.saveEditTag = saveEditTag;
window.deleteTag = deleteTag;
window.tryCustomColor = tryCustomColor;
window.updateStats = updateStats;
window.setTrendPeriod = setTrendPeriod;
window.tryPremiumFeature = tryPremiumFeature;
window.openAddGoalModal = openAddGoalModal;
window.closeAddGoalModal = closeAddGoalModal;
window.saveGoal = saveGoal;
window.updateGoals = updateGoals;
window.deleteGoal = deleteGoal;
window.changePassword = changePassword;
window.toggleDarkMode = toggleDarkMode;
window.exportData = exportData;
window.openHealthSetup = openHealthSetup;
window.closeHealthSetup = closeHealthSetup;
window.saveHealthSetup = saveHealthSetup;
window.openLogPeriodModal = openLogPeriodModal;
window.closeLogPeriodModal = closeLogPeriodModal;
window.logPeriod = logPeriod;
window.openEditHealthSettings = openEditHealthSettings;
window.closeEditHealthSettings = closeEditHealthSettings;
window.saveHealthSettings = saveHealthSettings;
window.deletePeriodEntry = deletePeriodEntry;
window.initNotifications = initNotifications;
window.enableNotifications = enableNotifications;
window.checkDueTasks = checkDueTasks;
window.renderTasks = renderTasks;
window.openAddTaskModal = openAddTaskModal;
window.openEditTaskModal = openEditTaskModal;
window.closeTaskModal = closeTaskModal;
window.saveTask = saveTask;
window.completeTaskWithRepeat = completeTaskWithRepeat;
window.completeTask = completeTask;
window.snoozeTask = snoozeTask;
window.renderSyllabus = renderSyllabus;
window.renderSyllabusOverview = renderSyllabusOverview;
window.renderChapterList = renderChapterList;
window.toggleChapter = toggleChapter;
window.expandAllSubtopics = expandAllSubtopics;
window.cycleSubtopicStatus = cycleSubtopicStatus;
window.openStudyModal = openStudyModal;
window.openStudyModalForSelectedDate = openStudyModalForSelectedDate;
window.closeStudyModal = closeStudyModal;
window.saveStudySession = saveStudySession;
window.saveStudySettings = saveStudySettings;
window.renderStudyStats = renderStudyStats;
window.updateNavBadge = updateNavBadge;
window.customAlert = customAlert;
window.customConfirm = customConfirm;

// --- Bug Fix Functions ---

// The following functions were missing, causing the "Edit" button in the period history to fail.
// By adding them here, we ensure the modal opens, saves, and closes correctly.

/**
 * Opens the modal to edit a period entry.
 * @param {number} index - The index of the period entry in the user's health data.
 */
function editPeriodEntry(index) {
    const userData = appData.users[appData.currentUser];
    const entry = userData.health.entries[index];

    document.getElementById('editPeriodEntryId').value = index;
    document.getElementById('editPeriodStartDate').value = entry.startDate;
    document.getElementById('editPeriodEndDate').value = entry.endDate;

    document.getElementById('editPeriodEntryModal').classList.add('active');
}

/**
 * Saves the edited period entry.
 */
function saveEditPeriodEntry() {
    const index = document.getElementById('editPeriodEntryId').value;
    const startDate = document.getElementById('editPeriodStartDate').value;
    const endDate = document.getElementById('editPeriodEndDate').value;
    const userData = appData.users[appData.currentUser];

    // Basic validation
    if (!startDate || !endDate) {
        customAlert('Please select both a start and end date.', 'Invalid Date');
        return;
    }
    if (new Date(startDate) > new Date(endDate)) {
        customAlert('Start date cannot be after the end date.', 'Invalid Date Range');
        return;
    }

    userData.health.entries[index] = { startDate, endDate };

    // Sort entries by date after editing
    userData.health.entries.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    saveData();
    renderHealthTab();
    renderCalendar(); // Re-render calendar to show changes
    closeEditPeriodEntry();
}

/**
 * Closes the edit period entry modal.
 */
function closeEditPeriodEntry() {
    document.getElementById('editPeriodEntryModal').classList.remove('active');
}

// Assign to window object to be accessible from HTML
window.editPeriodEntry = editPeriodEntry;
window.saveEditPeriodEntry = saveEditPeriodEntry;
window.closeEditPeriodEntry = closeEditPeriodEntry;


// Initialize application
function init() {
    loadData();
    initAuthListeners();

    // JEE study suite: service worker, reminders, syllabus
    ensureStudy(appData.users[appData.currentUser] || {});
    initSyllabusFilters();
    initNotifications();
    handleNotificationQueryParams();

    // Default Dark Mode preference
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode === null || savedDarkMode === 'true') {
        document.body.classList.add('dark');
        localStorage.setItem('darkMode', 'true');
    } else {
        document.body.classList.remove('dark');
    }

    // Update toggle checkbox
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.checked = document.body.classList.contains('dark');
    }

    // Only show main app if session exists
    if (appData.currentUser && appData.sessionToken) {
        console.log('✅ Session found for user:', appData.currentUser);
        showMainApp();
    } else {
        console.log('❌ No active session found');
        setAppData({
            users: appData.users || {},
            currentUser: null,
            sessionToken: null
        });
    }
}

// Show main UI after authentication
export function showMainApp() {
    vibrateLogin();
    document.getElementById('authScreen').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';
    document.getElementById('profileUsername').textContent = appData.currentUser;

    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    document.getElementById('darkModeToggle').checked = savedDarkMode;
    if (savedDarkMode) document.body.classList.add('dark');

    // Initialize health data AFTER user is logged in
    initHealthData();

    ensureStudy(appData.users[appData.currentUser]);
    loadStudySettings();

    renderCalendar();
    renderTags();
    renderHealthTab();
    renderSyllabus();
    renderTasks();
    renderNotifStatus();
    renderStudyStats();
    updateStats();
    checkDueTasks();
}

// Switch visible tab
export function switchTab(tab) {
    vibrateTabChange();
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));

    const tabElement = document.getElementById(tab + 'Tab');
    if (tabElement) tabElement.classList.add('active');
    
    // Get the clicked nav item and mark it active
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach((item, index) => {
        const tabName = ['calendar', 'syllabus', 'tasks', 'tags', 'stats', 'health', 'profile'][index];
        if (tabName === tab) {
            item.classList.add('active');
        }
    });

    // Load specific content for each tab
    if (tab === 'stats') { updateStats(); renderStudyStats(); }
    else if (tab === 'tags') renderTags();
    else if (tab === 'health') renderHealthTab();
    else if (tab === 'syllabus') renderSyllabus();
    else if (tab === 'tasks') { renderTasks(); renderNotifStatus(); }
}

// Make switchTab globally available
window.switchTab = switchTab;
window.showMainApp = showMainApp;

/* Keyboard shortcuts for power users */
window.addEventListener('keydown', (e) => {
    // Don't trigger shortcuts when typing in input fields
    if (e.target.matches('input, textarea, select')) return;
    
    if (e.key === 'c') switchTab('calendar');
    if (e.key === 'y') switchTab('syllabus');
    if (e.key === 'k') switchTab('tasks');
    if (e.key === 't') switchTab('tags');
    if (e.key === 's') switchTab('stats');
    if (e.key === 'h') switchTab('health');
    if (e.key === 'p') switchTab('profile');
    if (e.key === 'n') openAddTagModal();
});

/* Initialize on page load */
init();
