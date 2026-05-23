// Inline boot script — runs before React hydrates so we never flash the wrong theme.
// Reads localStorage("reel.theme") and applies "dark"/"light" class on <html>.

export function ThemeBoot() {
  const script = `
  (function(){
    try {
      var t = localStorage.getItem('reel.theme') || 'dark';
      var c = document.documentElement.classList;
      c.remove('dark'); c.remove('light');
      c.add(t === 'light' ? 'light' : 'dark');
    } catch(e){}
  })();
  `;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
