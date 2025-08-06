import { Component, OnInit } from '@angular/core';
import { MenuComponent } from './menu/menu.component';
import { NavbarComponent } from './navebar/navebar.component'; // ✅ Chemin corrigé
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    MenuComponent,
    NavbarComponent,
    RouterOutlet
  ],
  template: `
    <div class="layout flex h-screen overflow-hidden bg-gray-50">
      <!-- Overlay pour mobile -->
      <div 
        *ngIf="isSidebarOpen && isMobile" 
        class="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
        (click)="closeSidebar()">
      </div>

      <!-- Sidebar -->
      <div class="sidebar-container transition-all duration-300 ease-in-out"
           [class.translate-x-0]="isSidebarOpen"
           [class.-translate-x-full]="!isSidebarOpen && isMobile"
           [class.lg:translate-x-0]="true">
        <app-menu
          [menuItems]="menuItems"
          [activeTab]="activeTab"
          [isClosed]="!isSidebarOpen"
          (activeTabChange)="setActiveTab($event)">
        </app-menu>
      </div>

      <!-- Main content -->
      <div class="main-content flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out"
           [class.ml-0]="!isSidebarOpen || isMobile"
           [class.ml-16]="isSidebarOpen && !isMobile">
        
        <!-- Navbar -->
        <app-navbar
          (toggleSidebar)="toggleSidebar()"
          [notificationCount]="notificationCount">
        </app-navbar>

        <!-- Router outlet (Dashboard, Comptes, etc.) -->
        <main class="content flex-1 overflow-auto p-6 bg-gradient-to-br from-gray-50 to-gray-100">
          <div class="max-w-7xl mx-auto">
            <router-outlet></router-outlet>
          </div>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .layout {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    
    .sidebar-container {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 50;
      height: 100vh;
    }
    
    .main-content {
      position: relative;
      z-index: 10;
    }
    
    .content {
      scroll-behavior: smooth;
    }
    
    .content::-webkit-scrollbar {
      width: 6px;
    }
    
    .content::-webkit-scrollbar-track {
      background: #f1f5f9;
    }
    
    .content::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 3px;
    }
    
    .content::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }
    
    /* Animations de transition */
    @media (max-width: 1024px) {
      .sidebar-container {
        transform: translateX(-100%);
        transition: transform 0.3s ease-in-out;
      }
      
      .sidebar-container.translate-x-0 {
        transform: translateX(0);
      }
      
      .main-content {
        margin-left: 0 !important;
      }
    }
    
    /* Animation d'entrée pour le contenu */
    .content > * {
      animation: fadeInUp 0.4s ease-out;
    }
    
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    /* Responsive breakpoints */
    @media (max-width: 768px) {
      .content {
        padding: 1rem;
      }
    }
    
    @media (max-width: 640px) {
      .content {
        padding: 0.75rem;
      }
    }
  `]
})
export class AppComponent implements OnInit {
  isSidebarOpen = true;
  isMobile = false;
  notificationCount = 5;
  activeTab: string = 'Dashboard';

  menuItems = [
    {
      name: 'Dashboard',
      icon: 'fas fa-chart-line',
      route: '/',
    },
    {
      name: 'Comptes',
      icon: 'fas fa-university',
      route: '/comptes',
    },
    {
      name: 'Transactions',
      icon: 'fas fa-exchange-alt',
      route: '/transactions',
    },
    {
      name: 'Demandes',
      icon: 'fas fa-envelope-open-text',
      route: '/demandes',
    },
    {
      name: 'Achat De Code',
      icon: 'fas fa-key',
      route: '/codes',
    },
    {
      name: 'Rapports',
      icon: 'fas fa-chart-bar',
      route: '/rapports',
    },
    {
      name: 'Paramètres',
      icon: 'fas fa-cog',
      route: '/parametres',
    },
  ];

  constructor(private router: Router) {
    this.checkMobile();
  }

  ngOnInit() {
    // Écouter les changements de route
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.updateActiveTabFromRoute(event.url);
      
      // Fermer la sidebar sur mobile après navigation
      if (this.isMobile) {
        this.isSidebarOpen = false;
      }
    });

    // Écouter les changements de taille d'écran
    window.addEventListener('resize', () => {
      this.checkMobile();
    });

    // Initialiser l'onglet actif selon la route actuelle
    this.updateActiveTabFromRoute(this.router.url);
  }

  checkMobile() {
    this.isMobile = window.innerWidth < 1024;
    if (!this.isMobile) {
      this.isSidebarOpen = true;
    } else {
      this.isSidebarOpen = false;
    }
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar() {
    if (this.isMobile) {
      this.isSidebarOpen = false;
    }
  }

  setActiveTab(tabName: string) {
    this.activeTab = tabName;
    const menuItem = this.menuItems.find(item => item.name === tabName);
    if (menuItem) {
      this.router.navigate([menuItem.route]);
    }
  }

  private updateActiveTabFromRoute(url: string) {
    const menuItem = this.menuItems.find(item => {
      if (item.route === '/' && url === '/') {
        return true;
      }
      return item.route !== '/' && url.startsWith(item.route);
    });
    
    if (menuItem) {
      this.activeTab = menuItem.name;
    }
  }
}