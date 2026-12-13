import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';

@Component({
  selector: 'app-pointer-mark',
  template: `<div class="pointer-mark" #mark aria-hidden="true"></div>`,
})
export class PointerMarkComponent {
  private readonly mark = viewChild<ElementRef<HTMLElement>>('mark');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const node = this.mark()?.nativeElement;
      if (!node || !window.matchMedia('(pointer: fine)').matches) {
        return;
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      let x = 0;
      let y = 0;
      let queued = false;

      const paint = () => {
        queued = false;
        node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        node.classList.add('is-on');
      };

      const move = (event: PointerEvent) => {
        x = event.clientX;
        y = event.clientY;
        if (queued) {
          return;
        }
        queued = true;
        requestAnimationFrame(paint);
      };

      const hide = () => node.classList.remove('is-on');
      document.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerleave', hide);
      this.destroyRef.onDestroy(() => {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerleave', hide);
      });
    });
  }
}
