import { describe, expect, it } from 'vitest';
import { applyTheme, bootstrapTheme } from '../src/theme';

describe('白天主题', () => {
  it('始终使用白天主题', () => {
    expect(applyTheme()).toBe('day');
    expect(document.documentElement.dataset.theme).toBe('day');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('启动时不再注册夜间切换', () => {
    bootstrapTheme();
    expect(document.documentElement.dataset.theme).toBe('day');
  });
});
