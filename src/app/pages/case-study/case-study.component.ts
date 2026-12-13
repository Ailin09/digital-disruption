import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { PROJECTS, projectBySlug } from '../../core/content';
import { SeoService } from '../../core/seo';

@Component({
  selector: 'app-case-study',
  imports: [RouterLink],
  template: `
    @if (project(); as current) {
      <article class="case">
        <a class="case-back" routerLink="/" fragment="work">03 / Proyectos</a>
        <p class="case-kicker">{{ current.category }}</p>
        <h1>{{ current.title }}</h1>
        <p class="case-summary">{{ current.summary }}</p>
        <dl class="case-facts">
          @for (fact of current.facts; track fact.label) {
            <div>
              <dt>{{ fact.label }}</dt>
              <dd>{{ fact.value }}</dd>
            </div>
          }
        </dl>
        <ul class="case-tech">
          @for (tech of current.technologies; track tech) {
            <li>{{ tech }}</li>
          }
        </ul>

        @if (current.shots.length) {
          <div class="marks">
            @for (shot of current.shots; track shot.src) {
              <figure>
                <img [src]="shot.src" [alt]="shot.alt" />
              </figure>
            }
          </div>
        }

        @if (neighbors(); as links) {
          <nav class="neighbors" aria-label="Otros proyectos">
            @if (links.prev) {
              <a [routerLink]="['/work', links.prev.slug]">← {{ links.prev.title }}</a>
            } @else {
              <span></span>
            }
            @if (links.next) {
              <a class="next" [routerLink]="['/work', links.next.slug]">{{ links.next.title }} →</a>
            }
          </nav>
        }
      </article>
    } @else {
      <article class="case">
        <h1>Sin caso</h1>
        <p class="case-summary">No hay un caso de estudio en esta dirección.</p>
        <a class="case-back" routerLink="/" fragment="work">03 / Proyectos</a>
      </article>
    }
  `,
})
export class CaseStudyComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly slug = toSignal(this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')), {
    initialValue: this.route.snapshot.paramMap.get('slug') ?? '',
  });

  protected readonly project = computed(() => projectBySlug(this.slug()));
  protected readonly neighbors = computed(() => {
    const current = this.project();
    if (!current) {
      return null;
    }
    const index = PROJECTS.findIndex((item) => item.slug === current.slug);
    return {
      prev: PROJECTS[index - 1] ?? null,
      next: PROJECTS[index + 1] ?? null,
    };
  });

  constructor() {
    effect(() => {
      const current = this.project();
      const slug = this.slug();
      if (current) {
        this.seo.apply({
          title: `${current.title} — Ailín Rutchle`,
          description: current.summary,
          path: `/work/${current.slug}`,
        });
      } else {
        this.seo.apply({
          title: 'Sin caso — Ailín Rutchle',
          description: 'No hay un caso de estudio en esta dirección.',
          path: `/work/${slug}`,
        });
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0 });
      }
    });
  }
}
