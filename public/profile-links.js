// Placeholder links stay inactive until real contact details are supplied.
export function configuredLink(value, label) {
  if (typeof value !== 'string' || /todo|[\r\n]/i.test(value)) return null;
  if (label === 'Email') {
    return /^mailto:[^\s@?]+@[^\s@?]+\.[^\s@?]+$/i.test(value) ? value : null;
  }
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : null;
  } catch { return null; }
}
