import { setSiteDefault } from "./colorScheme";

const defaultTheme = "journal";

const themeModules = import.meta.glob('../assets/themes/*.js', { eager: true });

const themes = new Map();
Object.entries(themeModules).forEach(([path, module]) => {
  const themeName = path.split('/').pop().replace('.js', '');
  themes.set(themeName, module.default);
});

export function loadTheme(config) {
  const themeName = config?.ui?.theme?.preset || defaultTheme;
  const overrides = config?.ui?.theme?.overrides || {};
  const defaultMode = config?.ui?.theme?.defaultMode || null;

  if (!themes.has(themeName)) {
    console.warn(`[theme]: "${themeName}" not found, falling back to "${defaultTheme}"`);
  }

  const baseTheme = themes.get(themeName) || themes.get(defaultTheme);
  
  const mergedTheme = {
    font: { ...baseTheme.font, ...overrides.font },
    colors: {
      light: { ...baseTheme.colors.light, ...overrides.colors?.light },
      dark: { ...baseTheme.colors.dark, ...overrides.colors?.dark }
    }
  };

  const existingLink = document.querySelector('link[data-theme-font]');
  if (existingLink) existingLink.remove();
  
  const existingStyle = document.querySelector('style[data-theme-font]');
  if (existingStyle) existingStyle.remove();
  
  if (mergedTheme.font.url.match(/\.(woff2?|ttf|otf|eot)$/i)) {
    const style = document.createElement('style');
    style.setAttribute('data-theme-font', 'true');
    
    let format = 'woff2';
    if (mergedTheme.font.url.endsWith('.woff')) format = 'woff';
    if (mergedTheme.font.url.endsWith('.ttf')) format = 'truetype';
    if (mergedTheme.font.url.endsWith('.otf')) format = 'opentype';
    
    style.textContent = `
      @font-face {
        font-family: '${mergedTheme.font.family.split(',')[0].trim().replace(/['"]/g, '')}';
        src: url('${mergedTheme.font.url}') format('${format}');
        font-display: swap;
      }
    `;
    document.head.appendChild(style);
  } else {
    const fontUrl = new URL(mergedTheme.font.url, window.location.href);
    if (fontUrl.hostname === 'fonts.googleapis.com') {
      if (!fontUrl.searchParams.has('display')) fontUrl.searchParams.set('display', 'swap');
      if (!document.querySelector('link[rel="preconnect"][href="https://fonts.gstatic.com"]')) {
        const preconnect = document.createElement('link');
        preconnect.rel = 'preconnect';
        preconnect.href = 'https://fonts.gstatic.com';
        preconnect.crossOrigin = '';
        document.head.appendChild(preconnect);
      }
    }

    const fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = fontUrl.href;
    fontLink.setAttribute('data-theme-font', 'true');
    document.head.appendChild(fontLink);
  }

  const root = document.documentElement.style;
  root.setProperty('--font-family', mergedTheme.font.family);
  
  if (mergedTheme.font.scale) {
    root.setProperty('--font-scale', mergedTheme.font.scale);
  } else {
    root.setProperty('--font-scale', '1');
  }

  Object.entries(mergedTheme.colors.light).forEach(([key, value]) => {
    root.setProperty(`--color-${key}-light`, value);
    root.setProperty(`--color-${key}`, `light-dark(var(--color-${key}-light), var(--color-${key}-dark))`);
  });

  Object.entries(mergedTheme.colors.dark).forEach(([key, value]) => {
    root.setProperty(`--color-${key}-dark`, value);
  });

  setSiteDefault(defaultMode);

  return mergedTheme;
}