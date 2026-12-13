import { Injectable, inject, signal, DestroyRef, afterNextRender } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MotionPrefs {
  readonly reduced = signal(false);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.reduced.set(true);
    }

    afterNextRender(() => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      const apply = () => this.reduced.set(query.matches);
      apply();
      query.addEventListener('change', apply);
      this.destroyRef.onDestroy(() => query.removeEventListener('change', apply));
    });
  }
}
