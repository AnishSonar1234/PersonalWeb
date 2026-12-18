import { configuredLink } from './profile-links.js';

// Escape values according to vCard text rules.
function escapeVCard(value = '') {
  return String(value).replace(/\\/g, '\\\\').replace(/\r?\n|\r/g, '\\n')
    .replace(/;/g, '\\;').replace(/,/g, '\\,');
}

export function makeVCard(profile) {
  const parts = profile.name.trim().split(/\s+/);
  const family = parts.length > 1 ? parts.pop() : '';
  const given = parts.join(' ');
  const email = configuredLink(profile.links.Email, 'Email')?.replace(/^mailto:/i, '');
  const lines = [
    'BEGIN:VCARD', 'VERSION:3.0',
    `N:${escapeVCard(family)};${escapeVCard(given)};;;`,
    `FN:${escapeVCard(profile.name)}`,
    `TITLE:${escapeVCard(profile.role)}`
  ];
  if (email) lines.push(`EMAIL;TYPE=INTERNET:${escapeVCard(email)}`);
  for (const label of ['GitHub', 'LinkedIn']) {
    const url = configuredLink(profile.links[label], label);
    if (url && /^https:\/\//i.test(url) && !/[\r\n]/.test(url)) lines.push(`URL:${url}`);
  }
  lines.push('END:VCARD');
  return lines.join('\r\n') + '\r\n';
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); return; } catch {}
  }
  // Support browsers where the Clipboard API is unavailable or denied.
  const previous = document.activeElement;
  const field = document.createElement('textarea');
  field.value = text;
  field.className = 'clipboard-field';
  field.setAttribute('readonly', '');
  document.body.append(field);
  field.select();
  try {
    if (!document.execCommand('copy')) throw new Error('Copy failed');
  } finally {
    field.remove();
    previous?.focus();
  }
}

let toastTimer;
function notify(message) {
  const toast = document.getElementById('profile-toast');
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimer = setTimeout(() => {
    toast.classList.remove('visible');
    toast.textContent = '';
  }, 3200);
}

export function setupProfileActions(profile) {
  const copy = document.getElementById('copy-email');
  const download = document.getElementById('download-vcard');
  const email = configuredLink(profile.links.Email, 'Email')?.replace(/^mailto:/i, '');
  copy.disabled = !email;
  if (!email) copy.title = 'Email is not configured';
  download.disabled = false;
  copy.addEventListener('click', async () => {
    try {
      await copyText(email);
      notify('Email copied to clipboard.');
    } catch {
      notify('Could not copy email. Use the email link instead.');
    }
  });
  download.addEventListener('click', () => {
    const blob = new Blob([makeVCard(profile)], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = profile.name.trim().replace(/[^\p{L}\p{N}]+/gu, '-') + '.vcf';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('vCard download started.');
  });
}
