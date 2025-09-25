// Personalized Plan Script
const form = document.getElementById('activity-form');
const activityList = document.getElementById('activity-list');

// Load activities from localStorage
let activities = JSON.parse(localStorage.getItem('activities') || '[]');

function saveActivities() {
  localStorage.setItem('activities', JSON.stringify(activities));
}

function getToday() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}
function getCompletedActivities() {
  return JSON.parse(localStorage.getItem('completedActivities') || '[]');
}
function saveCompletedActivities(arr) {
  localStorage.setItem('completedActivities', JSON.stringify(arr));
}

function renderActivities() {
  activityList.innerHTML = '';
  if (activities.length === 0) {
    activityList.innerHTML = '<li>No activities planned yet.</li>';
    return;
  }
  // Sort by time
  activities.sort((a, b) => a.time.localeCompare(b.time));
  const completed = getCompletedActivities().filter(a => a.date === getToday());
  activities.forEach((act, idx) => {
    const isDone = completed.some(a => a.name === act.name && a.time === act.time);
    const li = document.createElement('li');
    li.innerHTML = `<strong>${act.name}</strong> at <em>${act.time}</em><br><span>${act.note}</span> <button data-idx="${idx}" class="delete-btn">Delete</button> <button data-idx="${idx}" class="complete-btn" ${isDone ? 'disabled' : ''}>${isDone ? 'Completed' : 'Mark as Complete'}</button>`;
    activityList.appendChild(li);
  });
}

form.addEventListener('submit', function(e) {
  e.preventDefault();
  const name = document.getElementById('activity-name').value.trim();
  const time = document.getElementById('activity-time').value;
  const note = document.getElementById('activity-note').value.trim();
  if (!name || !time || !note) return;
  activities.push({ name, time, note, notified: false });
  saveActivities();
  renderActivities();
  form.reset();
});

activityList.addEventListener('click', function(e) {
  if (e.target.classList.contains('delete-btn')) {
    const idx = e.target.getAttribute('data-idx');
    activities.splice(idx, 1);
    saveActivities();
    renderActivities();
  }
  if (e.target.classList.contains('complete-btn')) {
    const idx = e.target.getAttribute('data-idx');
    const act = activities[idx];
    let completed = getCompletedActivities();
    if (!completed.some(a => a.name === act.name && a.time === act.time && a.date === getToday())) {
      completed.push({ name: act.name, time: act.time, note: act.note, date: getToday() });
      saveCompletedActivities(completed);
      renderActivities();
    }
  }
});

// Notification logic
function checkNotifications() {
  if (!('Notification' in window)) return;
  const now = new Date();
  const currentTime = now.toTimeString().slice(0,5); // "HH:MM"
  activities.forEach((act, idx) => {
    if (act.time === currentTime && !act.notified) {
      showNotification(act.name, act.note);
      activities[idx].notified = true;
      saveActivities();
    }
    // Reset notified flag for next day
    if (act.time !== currentTime && act.notified && now.getHours() === 0 && now.getMinutes() === 0) {
      activities[idx].notified = false;
      saveActivities();
    }
  });
}

function showNotification(title, body) {
  if (Notification.permission === 'granted') {
    new Notification(`Time for: ${title}`, { body });
  }
}

// Ask for notification permission on load
if ('Notification' in window && Notification.permission !== 'granted') {
  Notification.requestPermission();
}

renderActivities();
setInterval(checkNotifications, 60000); // Check every minute 

// Show personalized plan section on button click
const showPlanBtn = document.getElementById('show-plan-btn');
const planSection = document.getElementById('personalized-plan-section');
if (showPlanBtn && planSection) {
  showPlanBtn.addEventListener('click', function() {
    planSection.style.display = 'block';
    showPlanBtn.classList.add('selected');
    planSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
} 