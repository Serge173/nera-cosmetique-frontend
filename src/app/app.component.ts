import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ResolveEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AppUpdateService } from './core/services/app-update.service';
import { HeaderComponent } from './shared/components/header/header.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { ToastComponent } from './shared/components/toast/toast.component';

/** Masque la navbar et le pied de page du site : admin, espace client, et pages d'auth. */
const hideSiteChrome = (url: string) =>
  /^\/admin(\/|\?|#|$)/.test(url) ||
  /^\/compte(\/|\?|#|$)/.test(url);

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, ToastComponent],
  template: `
    @if (!hideChrome()) {
      <app-header></app-header>
    }
    <main [class.is-shell]="hideChrome()">
      <router-outlet></router-outlet>
    </main>
    @if (!hideChrome()) {
      <app-footer></app-footer>
    }
    <app-toast></app-toast>
  `,
  styles: [`
    main {
      min-height: calc(100vh - 180px);
      min-width: 0;
    }
    main.is-shell {
      min-height: 100vh;
    }
    @media (max-width: 768px) {
      main:not(.is-shell) {
        min-height: calc(100vh - 140px);
      }
    }
  `]
})
export class AppComponent {
  title = 'Nera Cosmétique';
  private router = inject(Router);

  constructor() {
    inject(AppUpdateService).start();
  }

  readonly hideChrome = toSignal(
    this.router.events.pipe(
      filter((e): e is ResolveEnd => e instanceof ResolveEnd),
      map((e) => hideSiteChrome(e.urlAfterRedirects)),
    ),
    { initialValue: hideSiteChrome(location.pathname) },
  );
}
