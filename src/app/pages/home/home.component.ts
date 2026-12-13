import { afterNextRender, Component, DestroyRef, ElementRef, inject } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE } from '../../core/content';
import { MotionPrefs } from '../../core/motion-prefs';
import { SeoService } from '../../core/seo';
import { ContactComponent } from '../../sections/contact.component';
import { DnaComponent } from '../../sections/dna.component';
import { EducationComponent } from '../../sections/education.component';
import { EntryComponent } from '../../sections/entry.component';
import { ProfileComponent } from '../../sections/profile.component';
import { RecommendationsComponent } from '../../sections/recommendations.component';
import { TimelineComponent } from '../../sections/timeline.component';
import { WorkComponent } from '../../sections/work.component';

@Component({
  selector: 'app-home',
  imports: [
    EntryComponent,
    ProfileComponent,
    WorkComponent,
    TimelineComponent,
    DnaComponent,
    RecommendationsComponent,
    EducationComponent,
    ContactComponent,
  ],
  template: `
    <div class="home">
      <app-entry />
      <app-profile />
      <app-work />
      <app-timeline />
      <app-dna />
      <app-recommendations />
      <app-education />
      <app-contact />
    </div>
  `,
})
export class HomeComponent {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly motion = inject(MotionPrefs);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.seo.apply({ title: SITE.title, description: SITE.description, path: '/' });

    afterNextRender(() => {
      if (this.motion.reduced() || window.matchMedia('(max-width: 800px)').matches) {
        return;
      }
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('.year-figure').forEach((year) => {
          gsap.fromTo(
            year,
            { y: 20 },
            {
              y: -28,
              ease: 'none',
              scrollTrigger: {
                trigger: year,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        });
      }, this.host.nativeElement);

      void document.fonts?.ready.then(() => ScrollTrigger.refresh());
      this.destroyRef.onDestroy(() => context.revert());
    });
  }
}
