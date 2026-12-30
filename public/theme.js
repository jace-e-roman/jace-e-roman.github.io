// Runs before the page paints, so a visitor who chose Underground never sees a flash of the light theme.
try { if (localStorage.getItem('qevora-theme') === 'dark') document.documentElement.dataset.theme = 'dark'; } catch {}
document.documentElement.classList.add('js');
