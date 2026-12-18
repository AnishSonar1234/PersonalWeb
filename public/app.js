import { demoReply } from './responder.js';
import { animateRole } from './role-animation.js';
import { setupProfileActions } from './profile-actions.js';
import { configuredLink } from './profile-links.js';

const $ = id => document.getElementById(id);
let profile;
let demo = false;
let pending = null;

// Theme selection follows the system until the visitor makes a choice.
function setupTheme() {
  const toggle = $('theme-toggle');
  const system = matchMedia('(prefers-color-scheme: dark)');
  let chosen = false;
  try { chosen = ['light', 'dark'].includes(localStorage.getItem('profile-theme')); } catch {}
  const apply = theme => {
    document.documentElement.dataset.theme = theme;
    toggle.setAttribute('aria-pressed', String(theme === 'dark'));
  };
  apply(document.documentElement.dataset.theme);
  toggle.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    chosen = true;
    apply(theme);
    try { localStorage.setItem('profile-theme', theme); } catch {}
  });
  system.addEventListener('change', e => { if (!chosen) apply(e.matches ? 'dark' : 'light'); });
}

const icons = {
  GitHub: '<path d="M9 19c-4 1-4-2-6-2m12 5v-4a3.5 3.5 0 0 0-1-2.7c3.3-.4 6.8-1.6 6.8-7.2a5.6 5.6 0 0 0-1.5-4A5.2 5.2 0 0 0 19.2 1S18 0.6 15 2.5a14 14 0 0 0-7 0C5 .6 3.8 1 3.8 1a5.2 5.2 0 0 0-.1 4.1 5.6 5.6 0 0 0-1.5 4c0 5.6 3.5 6.8 6.8 7.2A3.5 3.5 0 0 0 8 19v3"/>',
  LinkedIn: '<path d="M5 9v11M5 5v.1M10 20V9h4v2c1-3 6-3 6 2v7M3 5a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z"/>',
  Email: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'
};

function renderProfile(data) {
  $('profile-name').textContent = data.name;
  document.title = `${data.name} — Personal Profile`;
  animateRole($('role'), data.role);
  setupProfileActions(data);
  const names = data.name.trim().split(/\s+/);
  $('avatar').textContent = (names[0][0] + (names.length > 1 ? names.at(-1)[0] : '')).toUpperCase();
  $('tagline').textContent = data.tagline;
  $('bio').textContent = data.bio;
  $('location').textContent = data.location;
  $('skills').replaceChildren();
  for (const skill of data.featuredSkills) {
    const item = document.createElement('div');
    item.className = 'skill';
    const name = document.createElement('span');
    name.className = 'skill-name';
    name.textContent = skill.name;
    const track = document.createElement('div');
    track.className = 'skill-track';
    track.setAttribute('role', 'meter');
    track.setAttribute('aria-label', skill.name);
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    const level = Math.max(0, Math.min(100, Number(skill.level) || 0));
    track.setAttribute('aria-valuenow', String(level));
    const fill = document.createElement('div');
    fill.className = 'skill-fill';
    fill.style.width = `${level}%`;
    track.append(fill);
    item.append(name, track);
    $('skills').append(item);
  }
  renderProjects(data.projects);
  $('socials').replaceChildren();
  let missingLinks = false;
  for (const [label, value] of Object.entries(data.links)) {
    if (!icons[label]) continue;
    const path = configuredLink(value, label);
    const link = document.createElement(path ? 'a' : 'span');
    if (path) {
      link.href = path;
      link.setAttribute('aria-label', label);
      if (path.startsWith('https:')) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    } else {
      missingLinks = true;
      link.className = 'social-placeholder';
      link.setAttribute('role', 'img');
      link.setAttribute('aria-label', `${label} not configured`);
    }
    link.title = path ? label : `${label} not configured`;
    link.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[label]}</svg>`;
    $('socials').append(link);
  }
  $('contact-note').hidden = !missingLinks;
}

function renderProjects(projects) {
  $('project-count').textContent = String(projects.length);
  const list = $('project-list');
  list.replaceChildren();
  for (const project of projects) {
    const article = document.createElement('article');
    article.className = 'project';
    const heading = document.createElement('h3');
    heading.textContent = project.name + (project.status ? ` · ${project.status}` : '');
    const subtitle = document.createElement('p');
    subtitle.className = 'project-subtitle';
    subtitle.textContent = project.subtitle;
    const description = document.createElement('p');
    description.textContent = project.description;
    const stack = document.createElement('ul');
    stack.className = 'stack-chips';
    stack.setAttribute('aria-label', `${project.name} technology stack`);
    for (const technology of project.stack) {
      const chip = document.createElement('li');
      chip.textContent = technology;
      stack.append(chip);
    }
    article.append(heading, subtitle, description, stack);
    list.append(article);
  }
}

function setDemo(value, { retry = false } = {}) {
  // Only a confirmed demo configuration should skip future API calls.
  demo = value && !retry;
  $('mode-notice').textContent = retry
    ? 'Live chat unavailable. Using demo replies; send again to retry.'
    : 'Running in demo mode';
  $('mode-notice').hidden = !value;
}

function addMessage(text, speaker) {
  const message = document.createElement('div');
  message.className = `message ${speaker}`;
  const content = document.createElement('span');
  content.textContent = text;
  const time = document.createElement('time');
  const now = new Date();
  time.dateTime = now.toISOString();
  time.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  message.append(content, time);
  $('messages').append(message);
  $('messages').scrollTop = $('messages').scrollHeight;
  return message;
}

function clearChat() {
  pending?.abort();
  pending = null;
  $('send').disabled = false;
  $('messages').replaceChildren();
  $('suggestions').hidden = false;
  addMessage("Hi! Ask me about my skills, projects, experience, or availability.", 'bot');
}

// A failed or unavailable API gracefully falls back to the loaded profile.
async function sendQuestion(raw) {
  const question = raw.trim();
  if (!question || question.length > 300 || pending || !profile) return;
  addMessage(question, 'user');
  $('chat-input').value = '';
  $('suggestions').hidden = true;
  const typing = addMessage('Thinking…', 'bot');
  const controller = new AbortController();
  pending = controller;
  $('send').disabled = true;
  let reply;
  try {
    if (demo) {
      reply = demoReply(question, profile);
    } else {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question }), signal: controller.signal
      });
      if (!response.ok) {
        if (response.status === 429) {
          reply = 'Too many requests. Please wait a minute and try again.';
        } else throw new Error('Chat unavailable');
      } else {
        const data = await response.json();
        setDemo(data.mode === 'demo');
        reply = data.reply;
      }
    }
  } catch {
    if (controller.signal.aborted) return;
    setDemo(true, { retry: true });
    reply = demoReply(question, profile);
  } finally {
    if (pending === controller) { pending = null; $('send').disabled = false; }
    typing.remove();
  }
  if (!controller.signal.aborted) addMessage(reply || "I couldn't find an answer.", 'bot');
}

function setupChat() {
  const launcher = $('chat-launcher');
  const panel = $('chat-panel');
  const mobile = matchMedia('(max-width: 540px)');
  const background = [...document.querySelectorAll('.topbar, .stage, .chat-launcher')];
  const updateModal = () => {
    const modal = mobile.matches && !panel.hidden;
    document.body.classList.toggle('chat-modal-open', modal);
    for (const element of background) element.inert = modal;
    if (modal) {
      panel.setAttribute('aria-modal', 'true');
      if (!panel.contains(document.activeElement)) $('chat-input').focus();
    } else {
      panel.removeAttribute('aria-modal');
    }
  };
  const close = () => {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    updateModal();
    launcher.focus();
  };
  launcher.addEventListener('click', () => {
    if (!panel.hidden) { close(); return; }
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    updateModal();
    $('chat-input').focus();
  });
  $('close-chat').addEventListener('click', close);
  mobile.addEventListener('change', updateModal);
  document.addEventListener('keydown', e => {
    if (panel.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab' || !mobile.matches) return;
    const controls = [...panel.querySelectorAll('button:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]')]
      .filter(element => element.getClientRects().length);
    const first = controls[0];
    const last = controls.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  });
  $('clear-chat').addEventListener('click', clearChat);
  $('chat-form').addEventListener('submit', e => { e.preventDefault(); sendQuestion($('chat-input').value); });
  $('chat-input').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      $('chat-form').requestSubmit();
    }
  });
  $('suggestions').addEventListener('click', e => {
    if (e.target instanceof HTMLButtonElement) sendQuestion(e.target.textContent);
  });
  clearChat();
}

async function initialize() {
  setupTheme();
  setupChat();
  try {
    const response = await fetch('/profile.json');
    if (!response.ok) throw new Error('Profile unavailable');
    profile = await response.json();
    renderProfile(profile);
  } catch {
    $('chat-launcher').disabled = true;
    return;
  }
  try {
    const response = await fetch('/api/status', { signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error('Server unavailable');
    setDemo((await response.json()).mode === 'demo');
  } catch { setDemo(true, { retry: true }); }
  // Cache the app shell and profile after the first successful visit.
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
}
initialize();
