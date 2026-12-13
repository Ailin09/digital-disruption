import { Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { RECOMMENDATIONS, SITE } from '../core/content';
import { MotionPrefs } from '../core/motion-prefs';

@Component({
  selector: 'app-recommendations',
  template: `
    <section
      id="recommendations"
      class="recommendations"
      data-section="recommendations"
      aria-labelledby="recommendations-title"
      tabindex="0"
      (keydown)="onKey($event)"
    >
      <div class="recommend-board">
        <div class="rec-copy">
          <p class="section-index">06 / Recomendaciones</p>
          <h2 id="recommendations-title">
            El trabajo<br />
            también se<br />
            construye<br />
            con <em>personas.</em>
          </h2>
          <p class="recommend-lead">
            Las experiencias profesionales también se construyen a través de las personas con las que compartimos
            proyectos, desafíos y aprendizajes. Estas son algunas palabras de quienes trabajaron conmigo.
          </p>
          <p class="recommend-more">
            <a [href]="linkedin" target="_blank" rel="noopener noreferrer">Ver perfil y recomendaciones en LinkedIn</a>
          </p>
        </div>

        <div class="rec-stage">
          <div
            class="rec-deck"
            (mouseenter)="holdPointer()"
            (mouseleave)="releasePointer()"
            (pointerdown)="onPointerDown($event)"
            (pointerup)="onPointerUp($event)"
            (pointercancel)="onPointerUp($event)"
          >
            <div class="rec-float">
              @for (item of items; track item.id; let i = $index) {
                <article class="rec-card" [attr.data-place]="place(i)" [attr.aria-hidden]="i === index() ? null : true" (click)="select(i)">
                  <span class="rec-slab" aria-hidden="true"></span>
                  <a class="rec-name" [href]="item.url" target="_blank" rel="noopener noreferrer">{{ item.name }}</a>
                  <blockquote>
                    <p>{{ item.before }}<em>{{ item.emphasis }}</em>{{ item.after }}</p>
                  </blockquote>
                  <footer>
                    <p>
                      <span>{{ item.date }}</span>
                      @if (item.tag) {
                        <span>{{ item.tag }}</span>
                      }
                    </p>
                    <a class="recommend-profile" [href]="item.url" target="_blank" rel="noopener noreferrer">Ver en LinkedIn</a>
                  </footer>
                </article>
              }
            </div>
          </div>

          <div class="rec-controls">
            <button type="button" aria-label="Recomendación anterior" (click)="move(-1)">←</button>
            <button type="button" aria-label="Recomendación siguiente" (click)="move(1)">→</button>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class RecommendationsComponent {
  private readonly motion = inject(MotionPrefs);
  private readonly destroyRef = inject(DestroyRef);
  private pointerStart: number | null = null;
  private auto = 0;
  private pointerInside = false;

  protected readonly items = RECOMMENDATIONS;
  protected readonly linkedin = SITE.linkedin;
  protected readonly index = signal(0);

  constructor() {
    afterNextRender(() => this.arm());
    this.destroyRef.onDestroy(() => window.clearInterval(this.auto));
  }

  protected place(position: number): 'current' | 'prev' | 'next' | 'hidden' {
    const count = this.items.length;
    let delta = position - this.index();
    if (delta > count / 2) {
      delta -= count;
    }
    if (delta < -count / 2) {
      delta += count;
    }
    if (delta === 0) {
      return 'current';
    }
    if (delta === -1) {
      return 'prev';
    }
    if (delta === 1) {
      return 'next';
    }
    return 'hidden';
  }

  protected select(next: number): void {
    const count = this.items.length;
    const wrapped = (next + count) % count;
    if (wrapped === this.index()) {
      return;
    }
    this.index.set(wrapped);
    this.arm();
  }

  protected move(direction: -1 | 1): void {
    this.select(this.index() + direction);
  }

  protected holdPointer(): void {
    this.pointerInside = true;
    window.clearInterval(this.auto);
  }

  protected releasePointer(): void {
    this.pointerInside = false;
    this.arm();
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.move(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.move(-1);
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.target instanceof Element && event.target.closest('a, button')) {
      this.pointerStart = null;
      return;
    }
    this.pointerStart = event.clientX;
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.pointerStart === null) {
      return;
    }
    const delta = event.clientX - this.pointerStart;
    this.pointerStart = null;
    if (Math.abs(delta) < 48) {
      return;
    }
    this.move(delta < 0 ? 1 : -1);
  }

  private arm(): void {
    window.clearInterval(this.auto);
    if (this.motion.reduced() || this.pointerInside) {
      return;
    }
    this.auto = window.setInterval(() => {
      if (this.motion.reduced() || this.pointerInside) {
        window.clearInterval(this.auto);
        return;
      }
      this.index.update((value) => (value + 1) % this.items.length);
    }, 4200);
  }
}
