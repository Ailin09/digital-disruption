import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NAV, SectionId } from '../core/content';
import { PointerMarkComponent } from './pointer-mark.component';
import { ScrollProgressComponent } from './scroll-progress.component';
import { SiteNavComponent } from './site-nav.component';

@Component({
  selector: 'app-site-shell',
  imports: [RouterOutlet, SiteNavComponent, ScrollProgressComponent, PointerMarkComponent],
  template: `
    <a class="skip" href="#content">Saltar al contenido</a>
    <app-scroll-progress [onSignal]="active() === 'contact'" />
    <app-pointer-mark />
    <app-site-nav [active]="active()" />
    <main id="content" class="site-main">
      <router-outlet />
    </main>
  `,
})
export class SiteShellComponent {
  readonly active = signal<SectionId>('entry');
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private observer: IntersectionObserver | null = null;

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.syncFromUrl();
        queueMicrotask(() => this.observe());
      });

    afterNextRender(() => {
      this.syncFromUrl();
      this.observe();
    });

    this.destroyRef.onDestroy(() => this.observer?.disconnect());
  }

  private syncFromUrl(): void {
    const path = this.router.url.split('?')[0]?.split('#')[0] ?? '/';
    if (path.startsWith('/work')) {
      this.active.set('work');
      return;
    }
    const hash = this.router.url.split('#')[1] as SectionId | undefined;
    if (hash && NAV.some((item) => item.id === hash)) {
      this.active.set(hash);
    }
  }

  private observe(): void {
    this.observer?.disconnect();
    const nodes = document.querySelectorAll<HTMLElement>('[data-section]');
    if (!nodes.length) {
      return;
    }
    this.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const id = visible?.target instanceof HTMLElement ? visible.target.dataset['section'] : undefined;
        if (id && NAV.some((item) => item.id === id)) {
          this.active.set(id as SectionId);
        }
      },
      { threshold: [0.35, 0.6], rootMargin: '-10% 0px -35% 0px' },
    );
    nodes.forEach((node) => this.observer?.observe(node));
  }
}
