export const COLORS = ['#00d4ff', '#00ff88', '#ff4444', '#ff8c00', '#a855f7', '#fbbf24'];
export const ATTACK_COLOR = '#ff4444';
export const NORMAL_COLOR = '#00ff88';
export const CYAN = '#00d4ff';

export const TIER_COLORS = {
  Low: '#00ff88',
  Medium: '#fbbf24',
  High: '#ff8c00',
  Critical: '#ff4444',
};

export const baseTooltip = {
  backgroundColor: '#0b1527',
  borderColor: 'rgba(0,212,255,0.25)',
  borderWidth: 1,
  textStyle: { color: '#e2e8f0', fontSize: 12 },
  extraCssText: 'backdrop-filter: blur(8px); box-shadow: 0 8px 32px rgba(0,0,0,0.4);',
};

export const axisStyle = {
  axisLine: { lineStyle: { color: 'rgba(0,212,255,0.12)' } },
  splitLine: { lineStyle: { color: 'rgba(0,212,255,0.06)', type: 'dashed' } },
  axisLabel: { color: '#8098b8', fontSize: 11 },
  axisTick: { lineStyle: { color: 'rgba(0,212,255,0.12)' } },
};

export const base = (extra = {}) => ({
  backgroundColor: 'transparent',
  animation: true,
  animationDuration: 800,
  animationEasing: 'cubicOut',
  tooltip: baseTooltip,
  ...extra,
});
