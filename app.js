const $ = (selector) => document.querySelector(selector);
const state = { tasks: [], categories: [], status: 'all', category: 'all' };
let API_BASE = '/api/v1';
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

async function api(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.error || `Request failed (${response.status})`);
  return payload;
}
function showToast(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 2600); }
function visibleTasks() { return state.tasks.filter((task) => (state.status === 'all' || String(task.completed) === state.status) && (state.category === 'all' || String(task.category_id) === state.category)); }
function renderCategories() {
  $('#category-list').innerHTML = state.categories.map((category, i) => `<button class="category-item ${state.category === String(category.id) ? 'selected' : ''}" data-category="${category.id}"><span class="category-dot dot-${i % 5}"></span>${escapeHtml(category.name)}<span class="category-size">${state.tasks.filter((task) => String(task.category_id) === String(category.id)).length}</span></button>`).join('') || '<div class="category-empty">No categories yet</div>';
  const options = state.categories.map((category) => `<option value="${category.id}">${escapeHtml(category.name)}</option>`).join('');
  const filter = $('#category-filter'); const previous = state.category;
  filter.innerHTML = '<option value="all">All categories</option>' + options; filter.value = previous;
  const taskCategory = $('#task-category'); const selected = taskCategory.value;
  taskCategory.innerHTML = '<option value="">No category</option>' + options; taskCategory.value = selected;
}
function renderTasks() {
  const tasks = visibleTasks(); const list = $('#task-list');
  $('#visible-count').textContent = tasks.length; $('#total-count').textContent = state.tasks.length; $('#done-count').textContent = state.tasks.filter((t) => t.completed).length; $('#open-count').textContent = state.tasks.filter((t) => !t.completed).length;
  $('#footer-count').textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} shown`;
  if (!tasks.length) { list.innerHTML = `<div class="empty-state"><div class="empty-art">✳</div><h3>Nothing on your list yet</h3><p>Create a task and make a little progress today.</p><button class="primary-button" data-new-task>+ Add your first task</button></div>`; return; }
  list.innerHTML = tasks.map((task, i) => `<article class="task-row ${task.completed ? 'is-complete' : ''}" style="--i:${i}"><button class="check-button ${task.completed ? 'checked' : ''}" data-toggle="${task.id}" aria-label="Mark task ${task.completed ? 'incomplete' : 'complete'}">${task.completed ? '✓' : ''}</button><div class="task-copy"><h3>${escapeHtml(task.title)}</h3>${task.description ? `<p>${escapeHtml(task.description)}</p>` : ''}<div class="task-meta">${task.category_name ? `<span class="task-category"><span class="category-dot dot-${state.categories.findIndex((c) => String(c.id) === String(task.category_id)) % 5}"></span>${escapeHtml(task.category_name)}</span>` : '<span class="uncategorized">Uncategorized</span>'}<span class="task-separator">·</span><span>${task.completed ? 'Completed' : 'In progress'}</span></div></div><div class="task-actions"><button data-edit="${task.id}" title="Edit task" aria-label="Edit task">✎</button><button data-delete="${task.id}" title="Delete task" aria-label="Delete task">×</button></div></article>`).join('');
}
async function load() {
  try { const [categories, tasks] = await Promise.all([api('/categories'), api('/tasks')]); state.categories = categories; state.tasks = tasks; renderCategories(); renderTasks(); }
  catch (error) { $('#task-list').innerHTML = `<div class="error-state"><h3>Could not load your workspace</h3><p>${escapeHtml(error.message)}. Add <code>DATABASE_URL</code> to the Vercel project settings and run <code>database.sql</code> in Neon.</p><button class="secondary-button" onclick="location.reload()">Try again</button></div>`; }
}
function openTask(task) { $('#task-form').reset(); $('#task-id').value = task?.id ?? ''; $('#task-title').value = task?.title ?? ''; $('#task-description').value = task?.description ?? ''; $('#task-category').value = task?.category_id ?? ''; $('#task-modal-title').textContent = task ? 'Edit task' : 'Create a task'; $('#task-dialog').showModal(); }
function bind() {
  $('#today-label').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
  $('#new-task-open').addEventListener('click', () => openTask()); $('[data-new-task]')?.addEventListener('click', () => openTask());
  $('#add-category-open').addEventListener('click', () => $('#category-dialog').showModal());
  document.querySelectorAll('.close-modal').forEach((button) => button.addEventListener('click', () => button.closest('dialog').close()));
  document.querySelectorAll('.tab').forEach((button) => button.addEventListener('click', () => { state.status = button.dataset.status; document.querySelectorAll('.tab').forEach((tab) => tab.classList.toggle('active', tab === button)); renderTasks(); }));
  $('#category-filter').addEventListener('change', (event) => { state.category = event.target.value; renderCategories(); renderTasks(); });
  $('#category-list').addEventListener('click', (event) => { const item = event.target.closest('[data-category]'); if (item) { state.category = state.category === item.dataset.category ? 'all' : item.dataset.category; $('#category-filter').value = state.category; renderCategories(); renderTasks(); } });
  $('#task-list').addEventListener('click', async (event) => {
    const toggle = event.target.closest('[data-toggle]'); const edit = event.target.closest('[data-edit]'); const del = event.target.closest('[data-delete]');
    try {
      if (toggle) { const task = state.tasks.find((item) => String(item.id) === toggle.dataset.toggle); await api(`/tasks?id=${task.id}`, { method: 'PATCH', body: JSON.stringify({ completed: !task.completed }) }); await load(); }
      if (edit) openTask(state.tasks.find((item) => String(item.id) === edit.dataset.edit));
      if (del) { if (!confirm('Delete this task?')) return; await api(`/tasks?id=${del.dataset.delete}`, { method: 'DELETE' }); await load(); showToast('Task deleted'); }
    } catch (error) { showToast(error.message); }
  });
  $('#task-form').addEventListener('submit', async (event) => { event.preventDefault(); const id = $('#task-id').value; const body = { title: $('#task-title').value, description: $('#task-description').value, category_id: $('#task-category').value || null }; try { await api(id ? `/tasks?id=${id}` : '/tasks', { method: id ? 'PATCH' : 'POST', body: JSON.stringify(body) }); $('#task-dialog').close(); await load(); showToast(id ? 'Task updated' : 'Task created'); } catch (error) { showToast(error.message); } });
  $('#category-form').addEventListener('submit', async (event) => { event.preventDefault(); try { await api('/categories', { method: 'POST', body: JSON.stringify({ name: $('#category-name').value }) }); $('#category-dialog').close(); $('#category-form').reset(); await load(); showToast('Category added'); } catch (error) { showToast(error.message); } });
}
async function start() {
  try { const settings = await fetch('/config.json').then((response) => response.ok ? response.json() : null); if (settings?.apiBaseUrl) API_BASE = settings.apiBaseUrl.replace(/\/$/, ''); }
  catch { /* The same-origin Java API remains the default. */ }
  bind(); load();
}
start();
