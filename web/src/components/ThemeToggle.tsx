import { useTheme } from '../useTheme';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? '切换到亮色主题' : '切换到暗色主题'}
      className="pixel-btn !min-h-[36px] !py-1 !px-2 text-xs"
    >
      <span aria-hidden="true">{isDark ? '◐' : '◑'}</span>
      <span>{isDark ? 'DARK' : 'LIGHT'}</span>
    </button>
  );
}
