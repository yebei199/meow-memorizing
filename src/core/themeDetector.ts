import { isWebsiteDarkMode } from './storageManager';

/**
 * 检测网页是否处于暗黑模式
 * @returns boolean - true表示暗黑模式，false表示白天模式
 */
export function isDarkMode(): boolean {
  // 检查系统级别的暗黑模式设置
  if (typeof window !== 'undefined' && window.matchMedia) {
    const darkModeMediaQuery = window.matchMedia(
      '(prefers-color-scheme: dark)',
    );
    if (darkModeMediaQuery.matches) {
      return true;
    }
  }

  // 检查网页是否有暗黑模式相关的CSS类
  const darkModeClasses = [
    'dark',
    'dark-mode',
    'darkmode',
    'night',
    'night-mode',
  ];

  // 检查body或html元素是否有暗黑模式类
  const body = document.body;
  const html = document.documentElement;

  for (const className of darkModeClasses) {
    if (
      body.classList.contains(className) ||
      html.classList.contains(className)
    ) {
      return true;
    }
  }

  // 检查是否有明显的暗色背景
  const bodyBgColor =
    window.getComputedStyle(body).backgroundColor;
  const htmlBgColor =
    window.getComputedStyle(html).backgroundColor;

  // 简单的颜色亮度检测
  const isBodyDark = isColorDark(bodyBgColor);
  const isHtmlDark = isColorDark(htmlBgColor);

  if (isBodyDark || isHtmlDark) {
    return true;
  }

  return false;
}

/**
 * 更新网站主题模式到存储
 */
export async function updateWebsiteDarkMode(): Promise<void> {
  const isDark = isDarkMode();
  await isWebsiteDarkMode.setValue(isDark);
}

/**
 * 获取当前存储的网站主题模式
 */
export async function getCurrentWebsiteDarkMode(): Promise<boolean> {
  return await isWebsiteDarkMode.getValue();
}

/**
 * 初始化网站主题模式监听器
 */
export function initThemeObserver(): void {
  // 监听系统主题变化
  if (typeof window !== 'undefined' && window.matchMedia) {
    const darkModeMediaQuery = window.matchMedia(
      '(prefers-color-scheme: dark)',
    );
    darkModeMediaQuery.addEventListener('change', () => {
      updateWebsiteDarkMode().catch(console.error);
    });
  }

  // 监听DOM类名变化
  const observer = new MutationObserver(() => {
    updateWebsiteDarkMode().catch(console.error);
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });

  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ['class'],
  });

  // 初始化时更新一次
  updateWebsiteDarkMode().catch(console.error);
}

type Rgb = [number, number, number];

/**
 * 解析 CSS 颜色为 RGB 通道
 * @param color - rgb()/rgba()/#rgb/#rrggbb 格式的颜色值
 * @returns [r, g, b]，无法识别时为 null
 */
function parseRgb(color: string): Rgb | null {
  const rgb = color.match(
    /^rgba?\((\d+),\s*(\d+),\s*(\d+)/,
  );
  // 正则恰有 3 个捕获组，匹配成功即 3 个通道
  if (rgb) return rgb.slice(1, 4).map(Number) as Rgb;

  const hex = color.match(
    /^#([0-9a-f]{3}|[0-9a-f]{6})$/i,
  )?.[1];
  if (!hex) return null;
  const pairs =
    hex.length === 3
      ? [...hex].map((c) => c + c)
      : (hex.match(/../g) ?? []);
  return pairs.map((p) => parseInt(p, 16)) as Rgb;
}

/**
 * 判断颜色是否为暗色
 * @param color - CSS颜色值
 * @returns boolean - true表示暗色，false表示亮色
 */
function isColorDark(color: string): boolean {
  const rgb = parseRgb(color);
  if (!rgb) return false;
  const [r, g, b] = rgb;
  // 使用亮度公式计算亮度: (0.299*R + 0.587*G + 0.114*B)
  const brightness =
    (r * 0.299 + g * 0.587 + b * 0.114) / 255;
  return brightness < 0.5;
}
