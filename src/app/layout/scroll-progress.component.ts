import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'app-scroll-progress',
  template: `<div class="progress" #bar [class.is-ink]="onSignal()" role="progressbar" aria-label="Page progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>`,
})
export class ScrollProgressComponent {
  readonly onSignal = input(false);
  private readonly bar = viewChild<ElementRef<HTMLElement>>('bar');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const node = this.bar()?.nativeElement;
      if (!node) {
        return;
      }

      const update = () => {
        const root = document.documentElement;
        const max = root.scrollHeight - root.clientHeight;
        const ratio = max <= 0 ? 0 : root.scrollTop / max;
        node.style.transform = `scaleX(${ratio})`;
        node.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
      };

      update();
      document.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      this.destroyRef.onDestroy(() => {
        document.removeEventListener('scroll', update);
        window.removeEventListener('resize', update);
      });
    });
  }
}
