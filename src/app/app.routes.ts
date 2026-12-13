import { Routes } from '@angular/router';
import { SiteShellComponent } from './layout/site-shell.component';
import { CaseStudyComponent } from './pages/case-study/case-study.component';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  {
    path: '',
    component: SiteShellComponent,
    children: [
      { path: '', component: HomeComponent },
      { path: 'work/:slug', component: CaseStudyComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];
