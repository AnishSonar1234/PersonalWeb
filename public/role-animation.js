// Animate once while keeping the full role available to assistive technology.
export function animateRole(element, role) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const accessible = document.createElement('span');
  accessible.className = 'sr-only';
  accessible.textContent = role;
  const reserve = document.createElement('span');
  reserve.className = 'role-reserve';
  reserve.setAttribute('aria-hidden', 'true');
  reserve.textContent = role;
  const typed = document.createElement('span');
  typed.className = 'role-typed';
  typed.setAttribute('aria-hidden', 'true');
  element.classList.add('role-animated');
  element.replaceChildren(accessible, reserve, typed);

  let timer;
  let index = 0;
  const finish = () => {
    clearTimeout(timer);
    typed.textContent = role;
    element.classList.remove('is-typing');
  };
  const step = () => {
    typed.textContent = role.slice(0, ++index);
    if (index < role.length) timer = setTimeout(step, 35);
    else finish();
  };
  if (reducedMotion.matches || !role) finish();
  else {
    element.classList.add('is-typing');
    timer = setTimeout(step, 180);
  }
  reducedMotion.addEventListener('change', event => { if (event.matches) finish(); }, { once: true });
}
