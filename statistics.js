const STUDENT_ID = 'REPLACE_WITH_STUDENT_ID';
const $ = (selector) => document.querySelector(selector);
let API_BASE = '/api/v1';
async function getJSON(url) { const response = await fetch(`${API_BASE}${url}`); const body = await response.json().catch(() => null); if (!response.ok) throw new Error(body?.error || `Request failed (${response.status})`); return body; }
async function refreshStatistics() {
  const button = $('#refresh-statistics'); button.disabled = true; button.textContent = 'Loading…';
  try {
    const [tasks, categories] = await Promise.all([getJSON('/tasks'), getJSON('/categories')]);
    const completed = tasks.filter((task) => task.completed).length;
    $('#stat-total').textContent = tasks.length; $('#stat-completed').textContent = completed; $('#stat-incomplete').textContent = tasks.length - completed;
    $('#stat-percent').textContent = `${tasks.length ? Math.round(completed / tasks.length * 100) : 0}%`;
    $('#category-stats').innerHTML = categories.length ? categories.map((category, i) => { const count = tasks.filter((task) => String(task.category_id) === String(category.id)).length; const ratio = tasks.length ? Math.round(count / tasks.length * 100) : 0; return `<div class="stats-category-row"><span class="category-dot dot-${i % 5}"></span><span>${String(category.name).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</span><div class="stat-progress"><span style="width:${ratio}%"></span></div><strong>${count}</strong></div>`; }).join('') : '<p class="stats-empty">No categories created yet.</p>';
    $('#updated-at').textContent = `Updated ${new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date())}`;
  } catch (error) { $('#category-stats').textContent = `${error.message}. Check your PostgreSQL connection settings and make sure the database is running.`; }
  finally { button.disabled = false; button.textContent = '↻ Refresh Statistics'; }
}
async function startStatistics() {
  try { const settings = await fetch('/config.json').then((response) => response.ok ? response.json() : null); if (settings?.apiBaseUrl) API_BASE = settings.apiBaseUrl.replace(/\/$/, ''); }
  catch { /* The same-origin Java API remains the default. */ }
  $('#student-id').textContent = STUDENT_ID;
  $('#refresh-statistics').addEventListener('click', refreshStatistics);
  refreshStatistics();
}
startStatistics();
