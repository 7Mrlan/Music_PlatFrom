import type { Intent } from './types.js';

export function classifyIntent(text: string): Intent {
  const t = (text || '').trim();
  if (!t) return { kind: 'noop' };

  if (/^(暂停|停止|继续|播放|下一首|skip|pause|play|next)$/i.test(t)) {
    return { kind: 'command', action: t.toLowerCase() };
  }

  if (/^(搜|搜索|找|来一首|放一首)\s*/.test(t)) {
    const query = t.replace(/^(搜|搜索|找|来一首|放一首)\s*/, '');
    return { kind: 'music', query };
  }

  return { kind: 'chat', text: t };
}
