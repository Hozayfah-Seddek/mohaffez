/** Binary-search font auto-fit that fills the Mushaf viewport cleanly without overflow. */

const MIN_PX = 14;
const MAX_PX = 52;

export function fitMushafFont(viewport: HTMLElement, content: HTMLElement, autoSize: boolean, manualPx: number): void {
  if (!autoSize) {
    content.style.fontSize = `${manualPx}px`;
    viewport.style.overflowY = 'auto';
    return;
  }

  const availH = viewport.clientHeight - 16;
  const availW = viewport.clientWidth - 16;
  if (availH < 60 || availW < 120) return;

  viewport.style.overflowY = 'hidden';

  let low = MIN_PX;
  let high = MAX_PX;
  let best = MIN_PX;

  // 10 iterations converge to <0.1px precision in ~1 ms
  for (let i = 0; i < 10; i++) {
    const mid = (low + high) / 2;
    content.style.fontSize = `${mid}px`;
    if (content.scrollHeight <= availH && content.scrollWidth <= availW + 4) {
      best = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  content.style.fontSize = `${Math.floor(best * 2) / 2}px`;
  // Allow scrolling only if even minimum size overflows on tiny viewports
  if (content.scrollHeight > availH + 4) {
    viewport.style.overflowY = 'auto';
  }
}
