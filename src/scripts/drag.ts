// Wspólna obsługa myszy i dotyku. Tylko uchwyt przejmuje gest przewijania.
export function draggable(
  handle: HTMLButtonElement,
  row: HTMLElement,
  rows: HTMLElement[],
  drop: (index: number) => void,
) {
  handle.onpointerdown = (start) => {
    if (!start.isPrimary || start.button !== 0) return;
    const rect = row.getBoundingClientRect();
    let y = start.clientY;
    let ghost: HTMLElement | undefined;
    let target = row;
    let frame = 0;
    handle.setPointerCapture(start.pointerId);

    function closestRow(y: number) {
      let nearest = row;
      let best = Infinity;
      for (const entry of rows) {
        const bounds = entry.getBoundingClientRect();
        const distance = Math.abs(y - bounds.top - bounds.height / 2);
        if (distance < best) {
          best = distance;
          nearest = entry;
        }
      }
      return nearest;
    }
    function paint() {
      if (!ghost) return;
      if (!row.isConnected) {
        ghost.remove();
        return;
      }
      const top =
        document.querySelector('#editing:not([hidden])')?.getBoundingClientRect().bottom ?? 0;
      const dy = y < top + 40 ? -10 : y > innerHeight - 42 ? 10 : 0;
      if (dy) window.scrollBy({ top: dy, behavior: 'instant' });
      ghost.style.top = y + rect.top - start.clientY + 'px';
      target.classList.remove('drop-target');
      target = closestRow(y);
      if (target !== row) target.classList.add('drop-target');
      frame = requestAnimationFrame(paint);
    }
    handle.onpointermove = (event) => {
      y = event.clientY;
      if (ghost || Math.abs(y - start.clientY) < 5) return;
      ghost = row.cloneNode(true) as HTMLElement;
      ghost.inert = true;
      ghost.classList.add('ghost');
      ghost.style.left = rect.left + 'px';
      ghost.style.width = rect.width + 'px';
      document.body.append(ghost);
      row.classList.add('lifted');
      paint();
    };
    function finish(event: PointerEvent) {
      handle.onpointerup =
        handle.onpointermove =
        handle.onpointercancel =
        handle.onlostpointercapture =
          null;
      if (!ghost) return;
      cancelAnimationFrame(frame);
      row.classList.remove('lifted');
      target.classList.remove('drop-target');
      ghost.remove();
      // Przeglądarka po upuszczeniu może jeszcze wysłać click.
      handle.addEventListener('click', (e) => e.stopImmediatePropagation(), {
        capture: true,
        once: true,
        signal: AbortSignal.timeout(300),
      });
      if (event.type !== 'pointerup' || !row.isConnected) return;
      // Przy szybkim ruchu ostatnia klatka może jeszcze pokazywać poprzedni wiersz.
      const destination = closestRow(event.clientY);
      if (destination !== row) drop(rows.indexOf(destination));
    }
    handle.onpointerup = handle.onpointercancel = handle.onlostpointercapture = finish;
  };
}
