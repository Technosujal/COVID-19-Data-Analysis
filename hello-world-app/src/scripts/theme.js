class Theme {
  static init() {
    const saved = localStorage.getItem('covid-theme') || 'dark';
    this.set(saved);
    
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        this.set(current === 'dark' ? 'light' : 'dark');
      });
    }
  }

  static set(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('covid-theme', theme);
    
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
    }
  }
}