import { Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NAV, SectionId } from '../core/content';

@Component({
  selector: 'app-site-nav',
  imports: [RouterLink],
  template: `
    <nav class="rail" aria-label="Secciones">
      <p class="rail-mark">AR</p>
      <ul>
        @for (item of nav; track item.id) {
          <li>
            <a
              routerLink="/"
              [fragment]="item.id"
              [attr.aria-current]="active() === item.id ? 'true' : null"
            >
              <span>{{ item.index }}</span>
              <span>{{ item.label }}</span>
            </a>
          </li>
        }
      </ul>
      <p class="rail-foot">DD / 2026</p>
    </nav>

    @if (!open()) {
      <button
        id="index-toggle"
        class="index-toggle"
        type="button"
        aria-expanded="false"
        aria-controls="section-index"
        (click)="openMenu()"
      >
        Índice
      </button>
    } @else {
      <div
        id="section-index"
        class="index-panel"
        #panel
        role="dialog"
        aria-modal="true"
        aria-label="Secciones"
        (keydown)="trap($event)"
      >
        <button class="index-close" type="button" (click)="closeMenu()">Cerrar</button>
        <ul>
          @for (item of nav; track item.id) {
            <li>
              <a
                routerLink="/"
                [fragment]="item.id"
                [attr.aria-current]="active() === item.id ? 'true' : null"
                (click)="closeMenu()"
              >
                <span class="index-no">{{ item.index }}</span>
                {{ item.label }}
              </a>
            </li>
          }
        </ul>
      </div>
    }
  `,
})
export class SiteNavComponent {
  readonly active = input.required<SectionId>();
  protected readonly nav = NAV;
  protected readonly open = signal(false);
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  protected openMenu(): void {
    this.open.set(true);
    document.body.style.overflow = 'hidden';
    setTimeout(() => this.panel()?.nativeElement.querySelector('button')?.focus(), 0);
  }

  protected closeMenu(): void {
    this.open.set(false);
    document.body.style.overflow = '';
    setTimeout(() => document.getElementById('index-toggle')?.focus(), 0);
  }

  protected trap(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeMenu();
      return;
    }
    if (event.key !== 'Tab') {
      return;
    }

    const root = this.panel()?.nativeElement;
    if (!root) {
      return;
    }
    const focusable = Array.from(root.querySelectorAll<HTMLElement>('a, button'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) {
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
