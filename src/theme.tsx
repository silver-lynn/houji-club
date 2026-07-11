export type ThemeName = 'day';

export function applyTheme(): ThemeName {
  document.documentElement.dataset.theme = 'day';
  document.documentElement.style.colorScheme = 'light';
  return 'day';
}

export function bootstrapTheme(): void {
  applyTheme();
}
