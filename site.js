(() => {
  'use strict';
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const names = {sunny:'晴间黄', blue:'雾蓝', violet:'柔紫', teal:'青碧', rose:'玫瑰', peach:'桃橙'};
  const colors = {dark:{sunny:'#FCC538',blue:'#9CBEFA',violet:'#C7AEF6',teal:'#88D3C5',rose:'#F0A9C1',peach:'#F2AD94'},light:{sunny:'#795000',blue:'#315FA4',violet:'#7451A6',teal:'#216D61',rose:'#A23D65',peach:'#A34832'}};
  let preference = null;
  try { preference = localStorage.getItem('todo-md-site-appearance'); } catch (_) {}
  let view = 'tasks', accent = 'sunny';
  const theme = () => preference === 'light' || preference === 'dark' ? preference : systemTheme.matches ? 'dark' : 'light';
  let imageRequest = 0;
  function changeImage(id, url, description) {
    url += "?v=1120";
    const img = document.getElementById(id);
    // Remove the static no-JS fallback only once the live image is available.
    const request = ++imageRequest;
    img.dataset.request = String(request);
    if (img.getAttribute('src') === url && !img.closest('picture').querySelector('source')) {img.alt = description; return;}
    const preload = new Image();
    preload.onload = () => {
      if (img.dataset.request !== String(request)) return;
      img.closest('picture').querySelectorAll('source').forEach(source => source.remove());
      img.src = url; img.alt = description;
      img.classList.remove('image-updated');
      requestAnimationFrame(() => img.classList.add('image-updated'));
    };
    preload.onerror = () => {
      if (img.dataset.request === String(request)) img.alt = '预览暂时无法加载，请稍后重试。';
    };
    preload.src = url;
  }
  function render() {
    const mode = theme();
    root.dataset.theme = mode;
    const ink = colors[mode][accent];
    const sunny = accent === 'sunny';
    root.style.setProperty('--accent', ink);
    root.style.setProperty('--accent-fill', sunny ? '#FCC538' : ink);
    root.style.setProperty('--accent-ink', sunny ? '#0D0B0E' : mode === 'dark' ? '#171B23' : '#FFF');
    root.style.setProperty('--headline', sunny && mode === 'light' ? 'var(--text)' : ink);
    root.style.setProperty('--mark', sunny && mode === 'light' ? '#FCC538' : 'transparent');
    document.querySelectorAll('[data-accent]').forEach(button => {
      const key = button.dataset.accent;
      button.querySelector('span').style.setProperty('--swatch', key === 'sunny' ? '#FCC538' : colors[mode][key]);
      button.setAttribute('aria-pressed', String(key === accent));
    });
    const appearance = document.getElementById('appearance-toggle');
    appearance.hidden = false;
    appearance.setAttribute('aria-pressed', String(mode === 'dark'));
    appearance.setAttribute('aria-label', mode === 'dark' ? '切换为浅色外观' : '切换为深色外观');
    document.getElementById('appearance-label').textContent = mode === 'dark' ? '深色' : '浅色';
    document.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
    const heroURL = view === 'tasks' ? `assets/tasks-${mode}-${accent}.png` : `assets/${view}-${mode}.png`;
    changeImage('hero-screenshot', heroURL, `晴间 ${mode === 'dark' ? '深色' : '浅色'}${view === 'tasks' ? '待办与子步骤进度' : ({markdown:'Markdown',pdf:'PDF',epub:'EPUB'}[view] + ' 阅读')}实际界面，使用演示数据。`);
    changeImage('theme-screenshot', `assets/tasks-${mode}-${accent}.png`, `${names[accent]}主题的 晴间 ${mode === 'dark' ? '深色' : '浅色'}实际界面，使用演示数据。`);
    document.getElementById('theme-name').textContent = names[accent];
  }
  document.getElementById('appearance-toggle').addEventListener('click', () => {
    preference = theme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('todo-md-site-appearance', preference); } catch (_) {}
    render();
  });
  systemTheme.addEventListener('change', () => {if (!preference) render();});
  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {view = button.dataset.view; render();}));
  document.querySelectorAll('[data-accent]').forEach(button => button.addEventListener('click', () => {accent = button.dataset.accent; render();}));
  render();

  const film = document.getElementById('film');
  const sound = document.querySelector('.film-sound');
  function syncSound() {
    const audible = !film.muted && film.volume > 0;
    sound.classList.toggle('audible', audible);
    sound.querySelector('span').textContent = audible ? '关闭原声' : '开启原声';
  }
  sound.hidden = false;
  sound.addEventListener('click', () => {
    film.muted = !film.muted && film.volume > 0;
    if (film.volume === 0) film.volume = 1;
    if (!film.muted && film.paused) film.play().catch(() => {});
  });
  film.addEventListener('volumechange', syncSound);
  syncSound();
})();
