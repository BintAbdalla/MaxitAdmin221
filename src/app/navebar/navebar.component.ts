import {
  Component,
  Input,
  Output,
  EventEmitter,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav
      class="navbar bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-200/80 px-4 py-3 transition-all duration-300"
    >
      <div class="flex items-center justify-between w-full">
        <!-- Left side - Toggle button & Breadcrumb -->
        <div class="flex items-center space-x-4">
          <button
            (click)="onToggleSidebar()"
            class="toggle-btn p-2 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all duration-200"
          >
            <i
              class="fas fa-bars text-lg transition-transform duration-200 hover:scale-110"
            ></i>
          </button>

          <!-- Breadcrumb -->
          <div class="breadcrumb flex items-center text-gray-800 font-medium">
            <span class="text-sm text-gray-500 flex items-center">
              <i class="fas fa-home mr-1"></i>
              Admin
            </span>
            <i class="fas fa-chevron-right text-xs text-gray-400 mx-2"></i>
            <span class="text-emerald-600 font-semibold">{{
              currentPage
            }}</span>
          </div>
        </div>

        <!-- Right side - Search, Notifications, User menu -->
        <div class="flex items-center space-x-3">
          <!-- Search -->
          <div class="hidden md:block">
            <div class="relative search-container">
              <input
                type="text"
                placeholder="Rechercher..."
                class="search-input bg-gray-100/80 border-0 rounded-xl px-4 py-2.5 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:bg-white transition-all duration-200 w-64"
              />
              <i
                class="fas fa-search absolute left-3 top-3 text-gray-400 text-sm transition-colors duration-200"
              ></i>
            </div>
          </div>

          <!-- Mobile search toggle -->
          <button
            class="md:hidden p-2 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all duration-200"
          >
            <i class="fas fa-search text-lg"></i>
          </button>

          <!-- Notifications -->
          <div class="relative notification-container">
            <button
              (click)="toggleNotifications()"
              class="notification-btn p-2 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all duration-200 relative"
            >
              <i
                class="fas fa-bell text-lg transition-transform duration-200 hover:animate-pulse"
              ></i>
              <span
                *ngIf="notificationCount > 0"
                class="notification-badge absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold animate-pulse shadow-lg"
              >
                {{ notificationCount > 9 ? '9+' : notificationCount }}
              </span>
            </button>

            <!-- Notifications dropdown -->
            <div
              *ngIf="showNotifications"
              class="notifications-dropdown absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl py-2 z-50 border border-gray-200/50 backdrop-blur-sm"
            >
              <div class="px-4 py-2 border-b border-gray-100">
                <h3 class="text-sm font-semibold text-gray-800">
                  Notifications
                </h3>
              </div>
              <div class="max-h-64 overflow-y-auto">
                <div
                  class="px-4 py-3 hover:bg-gray-50 transition-colors duration-150 cursor-pointer border-l-4 border-emerald-500"
                >
                  <p class="text-sm text-gray-800 font-medium">
                    Nouveau transfert
                  </p>
                  <p class="text-xs text-gray-500 mt-1">Il y a 5 minutes</p>
                </div>
                <div
                  class="px-4 py-3 hover:bg-gray-50 transition-colors duration-150 cursor-pointer border-l-4 border-amber-500"
                >
                  <p class="text-sm text-gray-800 font-medium">Compte bloqué</p>
                  <p class="text-xs text-gray-500 mt-1">Il y a 1 heure</p>
                </div>
              </div>
            </div>
          </div>

          <!-- User Menu -->
          <div class="relative user-menu-container">
            <button
              (click)="toggleUserMenu()"
              class="user-menu-btn flex items-center space-x-2 p-2 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all duration-200"
            >
              <div
                class="user-avatar w-8 h-8 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-md"
              >
                <i class="fas fa-user text-white text-sm"></i>
              </div>
              <div class="hidden lg:block text-left">
                <span class="text-sm font-medium block">Admin</span>
                <span class="text-xs text-gray-500">Administrateur</span>
              </div>
              <i
                class="fas fa-chevron-down text-xs transition-transform duration-200"
                [class.rotate-180]="showUserMenu"
              ></i>
            </button>

            <!-- User dropdown menu -->
            <div
              *ngIf="showUserMenu"
              class="user-dropdown absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl py-2 z-50 border border-gray-200/50 backdrop-blur-sm"
            >
              <div class="px-4 py-3 border-b border-gray-100">
                <div class="flex items-center space-x-3">
                  <div
                    class="w-10 h-10 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center"
                  >
                    <i class="fas fa-user text-white"></i>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-gray-800">Admin</p>
                    <p class="text-xs text-gray-500">adminm</p>
                  </div>
                </div>
              </div>

              <a
                href="#"
                class="dropdown-item flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-all duration-150"
              >
                <i class="fas fa-user-cog mr-3 w-4"></i>
                <span>Mon profil</span>
              </a>
              <a
                href="#"
                class="dropdown-item flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-all duration-150"
              >
                <i class="fas fa-cog mr-3 w-4"></i>
                <span>Paramètres</span>
              </a>
              <a
                href="#"
                class="dropdown-item flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-all duration-150"
              >
                <i class="fas fa-bell mr-3 w-4"></i>
                <span>Notifications</span>
              </a>

              <div class="border-t border-gray-200 my-2"></div>

              <a
                href="#"
                class="dropdown-item flex items-center px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-all duration-150"
              >
                <i class="fas fa-sign-out-alt mr-3 w-4"></i>
                <span>Déconnexion</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [
    `
     .navbar {
  height: 70px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
}

      .search-input:focus + i {
        color: #10b981;
      }

      .notification-badge {
        animation: pulse 2s infinite;
      }

      .notifications-dropdown,
      .user-dropdown {
        animation: slideDown 0.2s ease;
        transform-origin: top;
      }

      @keyframes slideDown {
        from {
          opacity: 0;
          transform: translateY(-10px) scale(0.95);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      .dropdown-item {
        position: relative;
        overflow: hidden;
      }

      .dropdown-item::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        width: 0;
        background: linear-gradient(90deg, #10b981, #059669);
        transition: width 0.3s ease;
        z-index: -1;
      }

      .dropdown-item:hover::before {
        width: 4px;
      }

      .user-avatar {
        transition: all 0.3s ease;
      }

        .user-menu-btn:hover .user-avatar {
        transform: scale(1.1);
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
      }

      .rotate-180 {
        transform: rotate(180deg);
      }

      /* Responsive */
      @media (max-width: 768px) {
        .navbar {
          padding: 0.75rem 1rem;
        }

        .breadcrumb {
          font-size: 0.875rem;
        }
      }
    `,
  ],
})
export class NavbarComponent {
  @Input() notificationCount: number = 0;
  @Output() toggleSidebar = new EventEmitter<void>();

  showUserMenu = false;
  showNotifications = false;
  // i want to use this variable to show the current page in the navbar
  // @Input() current


  currentPage = 'Dashboard';
  searchQuery = '';

  onToggleSidebar() {
    this.toggleSidebar.emit();
  }

  toggleUserMenu() {
    this.showUserMenu = !this.showUserMenu;
    this.showNotifications = false; // Fermer les notifications
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
    this.showUserMenu = false; // Fermer le menu utilisateur
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    const target = event.target as HTMLElement;

    // Fermer les dropdowns si on clique en dehors
    if (!target.closest('.user-menu-container')) {
      this.showUserMenu = false;
    }

    if (!target.closest('.notification-container')) {
      this.showNotifications = false;
    }
  }
}
