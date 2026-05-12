import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AuthService } from '../auth/services/auth.service';
import { AuthenticatedUserDto } from '../auth/models/login.model';
import { LogoutModalComponent } from '../shared/components/logout-modal/logout-modal.component';

interface NavItem {
  label: string;
  route: string;
  icon: 'dashboard' | 'contracts' | 'blockchain' | 'audit' | 'users' | 'cloud' | 'settings';
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, LogoutModalComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {

  currentUser: AuthenticatedUserDto | null = null;
  activeRoute  = signal('');
  sidebarCollapsed = signal(false);

  showLogoutModal  = signal(false);
  logoutLoading    = signal(false);

  private routerSub?: Subscription;
  private logoutSub?: Subscription;

  readonly navItems: NavItem[] = [
    { label: 'Dashboard',        route: '/dashboard',                  icon: 'dashboard'  },
    { label: 'Contratos',        route: '/dashboard/contratos',        icon: 'contracts'  },
    { label: 'Blockchain',       route: '/dashboard/blockchain',       icon: 'blockchain' },
    { label: 'Auditoría',        route: '/dashboard/auditoria',        icon: 'audit'      },
    { label: 'Usuarios',         route: '/dashboard/usuarios',         icon: 'users'      },
    { label: 'Proveedores Nube', route: '/dashboard/proveedores-nube', icon: 'cloud'      },
    { label: 'Configuración',    route: '/dashboard/configuracion',    icon: 'settings'   },
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.activeRoute.set(this.router.url);

    this.routerSub = this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e: NavigationEnd) => {
      this.activeRoute.set(e.urlAfterRedirects);
    });
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
    this.logoutSub?.unsubscribe();
  }

  isActive(route: string): boolean {
    const current = this.activeRoute();
    return route === '/dashboard'
      ? current === '/dashboard' || current === '/dashboard/home'
      : current.startsWith(route);
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  openLogoutModal(): void {
    this.showLogoutModal.set(true);
  }

  onLogoutCancelled(): void {
    this.showLogoutModal.set(false);
  }

  onLogoutConfirmed(): void {
    this.logoutLoading.set(true);

    this.logoutSub = this.authService.logout().subscribe({
      next: () => {
        this.logoutLoading.set(false);
        this.showLogoutModal.set(false);
        this.router.navigate(['/login']);
      },
      error: () => {
        this.logoutLoading.set(false);
        this.showLogoutModal.set(false);
        this.authService.clearSession();
        this.router.navigate(['/login']);
      }
    });
  }

  get userInitials(): string {
    if (!this.currentUser?.email) return '?';
    return this.currentUser.email.charAt(0).toUpperCase();
  }

  get userRole(): string {
    const map: Record<string, string> = { Admin: 'Administrador', User: 'Usuario' };
    return map[this.currentUser?.role ?? ''] ?? (this.currentUser?.role ?? '');
  }
}
