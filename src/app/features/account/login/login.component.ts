import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { SiteService } from '../../../core/services/site.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="login" [class.has-photo]="!!bg()">
      @if (bg(); as url) {
        <img class="login-photo" [src]="url" alt="" aria-hidden="true" />
      }
      <div class="login-veil" aria-hidden="true"></div>
      <div class="container">
        <div class="login-panel">
          <div class="brand">
            <img src="assets/logo.png" [alt]="site.settings().storeName" />
          </div>
          <h1>Connexion</h1>
          <p class="lead">Accédez à votre espace client</p>
          <form (ngSubmit)="login()">
            <div class="form-group">
              <label for="login-email">Email</label>
              <input id="login-email" type="email" [(ngModel)]="email" name="email" autocomplete="email" required />
            </div>
            <div class="form-group">
              <label for="login-password">Mot de passe</label>
              <input id="login-password" type="password" [(ngModel)]="password" name="password" autocomplete="current-password" required />
            </div>
            <button type="submit" class="btn btn-primary" [disabled]="loading">
              {{ loading ? 'Connexion...' : 'Se connecter' }}
            </button>
            <a routerLink="/compte/inscription">Créer un compte</a>
            <a routerLink="/compte/mot-de-passe-oublie">Mot de passe oublié ?</a>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login {
      position: relative;
      isolation: isolate;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px 16px;
      overflow: hidden;
      background: linear-gradient(155deg, #1a120e 0%, #3d2418 48%, #6b3414 100%);
    }
    .login-photo {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      z-index: 0;
    }
    .login-veil {
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      background:
        linear-gradient(105deg, rgba(14, 8, 5, .82) 0%, rgba(14, 8, 5, .55) 42%, rgba(14, 8, 5, .28) 100%),
        linear-gradient(0deg, rgba(14, 8, 5, .35), transparent 40%);
    }
    .has-photo .login-veil {
      background:
        linear-gradient(105deg, rgba(14, 8, 5, .78) 0%, rgba(14, 8, 5, .48) 46%, rgba(14, 8, 5, .22) 100%),
        linear-gradient(0deg, rgba(14, 8, 5, .4), transparent 42%);
    }
    .container {
      position: relative;
      z-index: 2;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .login-panel {
      width: 100%;
      max-width: 420px;
      margin: 0 auto;
      padding: 36px 34px;
      border-radius: 18px;
      background: rgba(255, 252, 249, .94);
      border: 1px solid rgba(255, 255, 255, .55);
      box-shadow: 0 24px 60px rgba(0, 0, 0, .28);
      backdrop-filter: blur(10px);
      animation: panel-in .55s ease both;
    }
    @keyframes panel-in {
      from { opacity: 0; transform: translateY(14px); }
      to { opacity: 1; transform: none; }
    }
    .brand {
      display: flex;
      justify-content: center;
      margin: 0 0 18px;
    }
    .brand img {
      display: block;
      width: auto;
      height: 72px;
      max-width: 220px;
      object-fit: contain;
    }
    h1 {
      margin: 0 0 6px;
      font-size: 1.35rem;
      color: #1f1510;
      text-align: center;
    }
    .lead {
      margin: 0 0 24px;
      color: #6b5b52;
      font-size: .92rem;
      text-align: center;
    }
    .form-group {
      margin-bottom: 18px;
    }
    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
      color: #2a1d16;
      font-size: .88rem;
    }
    .form-group input {
      width: 100%;
      padding: 12px 14px;
      border: 1px solid #e4d8d0;
      border-radius: 10px;
      background: #fff;
      transition: border-color .15s ease, box-shadow .15s ease;
    }
    .form-group input:focus {
      outline: none;
      border-color: var(--primary-color, #ff6600);
      box-shadow: 0 0 0 3px rgba(255, 102, 0, .15);
    }
    .btn {
      width: 100%;
      margin-bottom: 14px;
      min-height: 46px;
    }
    a {
      display: block;
      text-align: center;
      color: var(--primary-color, #ff6600);
      margin-top: 8px;
      font-size: .9rem;
    }
    @media (max-width: 720px) {
      .login {
        padding: 24px 14px;
      }
      .login-panel {
        padding: 28px 22px;
      }
      .brand img {
        height: 64px;
        max-width: 180px;
      }
      .login-veil {
        background:
          linear-gradient(180deg, rgba(14, 8, 5, .35) 0%, rgba(14, 8, 5, .62) 45%, rgba(14, 8, 5, .78) 100%);
      }
    }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  readonly site = inject(SiteService);

  email = '';
  password = '';
  loading = false;

  readonly bg = computed(() => {
    const url = (this.site.settings().loginBackgroundUrl ?? '').trim();
    if (!url) return '';
    if (/^https:\/\/\S+$/i.test(url)) return url;
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/\S+$/i.test(url)) return url;
    if (/^\/(assets|uploads)\/[\w./-]+$/i.test(url)) return url;
    return '';
  });

  login() {
    const email = this.email.trim();
    const password = this.password.trim();
    if (!email || !password) {
      this.toast.error('Renseignez l\'email et le mot de passe');
      return;
    }
    this.loading = true;
    const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/compte';
    this.authService.login(email, password).subscribe({
      next: () => {
        this.loading = false;
        this.toast.success('Connexion réussie.');
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        const raw = err?.error?.message || err?.message || 'Email ou mot de passe incorrect';
        if (raw.includes('Compte désactivé')) {
          this.toast.error('Votre compte est suspendu pour des raisons de sécurité. Contactez le support.');
        } else if (raw.toLowerCase().includes('introuvable') || raw.toLowerCase().includes('supprim')) {
          this.toast.error('Ce compte n\'existe plus. Veuillez contacter le support ou créer un nouveau compte.');
        } else {
          this.toast.error(raw);
        }
        this.loading = false;
      }
    });
  }
}
