import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PORTRAIT } from '../core/content';

@Component({
  selector: 'app-entry',
  imports: [RouterLink],
  template: `
    <section id="entry" class="entry" data-section="entry" aria-label="Entrada" [class.has-portrait]="portrait">
      <div class="signal-bar" aria-hidden="true"></div>
      <header class="entry-top">
        <span>01 / Entrada</span>
        <span class="entry-edition">Digital Disruption — 2026</span>
      </header>

      <div class="entry-stage">
        <p class="signature">
          <span>Ailín</span>
          <span>Rutchle</span>
        </p>
        @if (portrait) {
          <figure class="portrait">
            <img [src]="portrait.src" [alt]="portrait.alt" />
          </figure>
        }
        <h1>
          <span class="line"><span class="line-inner">Desarrollo</span></span>
          <span class="line"><span class="line-inner">experiencias</span></span>
          <span class="line"><span class="line-inner">digitales<span class="period">.</span></span></span>
        </h1>
      </div>

      <footer class="entry-foot">
        <p>
          <span class="meta-k">Base</span>
          <span class="meta-v">Argentina · Remoto</span>
        </p>
        <p>
          <span class="meta-k">Estado</span>
          <span class="meta-v available"><span class="status-dot" aria-hidden="true"></span>Disponible para nuevas oportunidades</span>
        </p>
        <a class="cta" routerLink="/" fragment="work">Explorar proyectos</a>
      </footer>
    </section>
  `,
})
export class EntryComponent {
  protected readonly portrait = PORTRAIT;
}
