// Spotlight hover: track the pointer over `.spotlight` cards and feed
// --mx / --my to the radial halo defined in global.css (.spotlight::before).
// Fine-pointer devices only; touch users simply don't get the halo.
// The listener is delegated on document with rAF throttling per move.

const FINE_POINTER = '(pointer: fine)';

if (window.matchMedia(FINE_POINTER).matches) {
  let rafId: number | null = null;
  let pending: { el: HTMLElement; x: number; y: number } | null = null;

  const apply = () => {
    rafId = null;
    if (!pending) return;
    const { el, x, y } = pending;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    pending = null;
  };

  document.addEventListener(
    'pointermove',
    (event) => {
      const card = (event.target as HTMLElement | null)?.closest<HTMLElement>('.spotlight');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      pending = {
        el: card,
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
      if (rafId === null) {
        rafId = requestAnimationFrame(apply);
      }
    },
    { passive: true },
  );
}
