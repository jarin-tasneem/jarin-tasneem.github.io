{
  // Copy buttons (BibTeX)
  for (const btn of document.querySelectorAll('[data-copy]')) {
    btn.addEventListener('click', async () => {
      const el = document.getElementById(btn.dataset.copy);
      if (!el) return;
      let ok = false;
      try {
        await navigator.clipboard.writeText(el.textContent);
        ok = true;
      } catch (e) {
        try {
          const range = document.createRange();
          range.selectNodeContents(el);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          ok = document.execCommand('copy');
        } catch (e2) { /* leave the text selected for manual copy */ }
      }
      const label = btn.textContent;
      btn.textContent = ok ? 'Copied' : 'Press Ctrl+C';
      setTimeout(() => { btn.textContent = label; }, 1800);
    });
  }
  // Print button (CV)
  for (const btn of document.querySelectorAll('[data-print]')) {
    btn.addEventListener('click', () => { try { window.print(); } catch (e) { /* printing unavailable */ } });
  }
}
