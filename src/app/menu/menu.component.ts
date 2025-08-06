import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

interface MenuItem {
  name: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside
      class="sidebar bg-gradient-to-b from-emerald-800 to-emerald-900 text-white h-full transition-all duration-300 ease-in-out shadow-xl"
      [class.w-64]="!isClosed"
      [class.w-16]="isClosed"
    >
      <!-- Logo -->
      <div class="logo p-4 border-b border-emerald-700/50 backdrop-blur-sm">
        <div
          class="flex items-center space-x-3 transition-all duration-300"
          *ngIf="!isClosed"
        >
          <div
            class="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center shadow-lg"
          >
            <i class="fas fa-money-check-alt text-xl text-white"></i>
          </div>
          <div>
            <h1 class="text-lg font-bold text-white">Maxit-221</h1>
            <p class="text-xs text-emerald-200">Admin Panel</p>
          </div>
        </div>
        <div
          class="flex justify-center transition-all duration-300"
          *ngIf="isClosed"
        >
          <div
            class="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center shadow-lg"
          >
            <i class="fas fa-money-check-alt text-xl text-white"></i>
          </div>
        </div>
      </div>

      <!-- Menu Items -->
      <nav class="mt-6 px-2">
        <ul class="space-y-1">
          <li *ngFor="let item of menuItems; trackBy: trackByFn">
            <a
              [routerLink]="item.route"
              routerLinkActive="active-menu-item"
              [routerLinkActiveOptions]="{ exact: item.route === '/' }"
              (click)="onMenuClick(item.name)"
              [attr.data-tooltip]="item.name"
              class="menu-item flex items-center px-3 py-3 text-emerald-100 hover:text-white hover:bg-emerald-700/70 rounded-lg transition-all duration-200 cursor-pointer group relative"
            >
              <div
                class="icon-container flex items-center justify-center w-6 h-6 transition-all duration-200"
              >
                <i
                  [class]="
                    item.icon +
                    ' text-lg group-hover:scale-110 transition-transform duration-200'
                  "
                ></i>
              </div>
              <span
                *ngIf="!isClosed"
                class="ml-3 font-medium transition-all duration-200"
                >{{ item.name }}</span
              >

              <!-- Tooltip pour mode fermé -->
              <div
                *ngIf="isClosed"
                class="tooltip absolute left-full ml-3 px-3 py-1 bg-gray-900 text-white text-sm rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50"
              >
                {{ item.name }}
                <div
                  class="tooltip-arrow absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 border-r-4 border-r-gray-900 border-t-4 border-b-4 border-t-transparent border-b-transparent"
                ></div>
              </div>
            </a>
          </li>
        </ul>
      </nav>

      <!-- User Info (mode étendu) -->
      <div class="absolute bottom-16 left-0 right-0 px-4" *ngIf="!isClosed">
        <div class="bg-emerald-700/50 rounded-lg p-3 backdrop-blur-sm">
          <div class="flex items-center space-x-3">
            <div
              class="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center"
            >
              <i class="fas fa-user text-white text-sm"></i>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-white truncate">Admin</p>
              <p class="text-xs text-emerald-200 truncate">Administrateur</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="absolute bottom-4 left-0 right-0 px-4">
        <div class="text-xs text-emerald-300 text-center" *ngIf="!isClosed">
          © 2025 MoneyTransfer
        </div>
        <div class="flex justify-center" *ngIf="isClosed">
          <div class="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
        </div>
      </div>
    </aside>
  `,
  styles: [
    `
      .sidebar {
        min-height: calc(100vh - 70px);
        position: fixed;
        top: 70px;
        left: 0;
        box-shadow: 4px 0 20px rgba(0, 0, 0, 0.1);
        z-index: 90;
      }

      .active-menu-item {
        background: linear-gradient(
          135deg,
          #10b981 0%,
          #059669 100%
        ) !important;
        color: white !important;
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        transform: translateX(4px);
      }

      .active-menu-item .icon-container {
        transform: scale(1.1);
      }

      .menu-item {
        position: relative;
        overflow: visible;
      }

      .menu-item:hover {
        transform: translateX(2px);
        box-shadow: 0 2px 8px rgba(16, 185, 129, 0.2);
      }

      .tooltip {
        z-index: 1000;
      }

      /* Animation d'entrée */
      @keyframes slideIn {
        from {
          opacity: 0;
          transform: translateX(-20px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }

      .menu-item {
        animation: slideIn 0.3s ease-out;
      }

      /* Responsive */
    @media (max-width: 768px) {
  .sidebar {
    position: fixed;
    top: 70px;
    left: 0;
    z-index: 90;
    height: calc(100vh - 70px);
  }

  .sidebar.w-64 {
    transform: translateX(0);
  }

  .sidebar.w-16 {
    transform: translateX(-100%);
  }
}
    `,
  ],
})
export class MenuComponent {
  @Input() menuItems: MenuItem[] = [];
  @Input() activeTab: string = '';
  @Input() isClosed: boolean = false;
  @Output() activeTabChange = new EventEmitter<string>();

  constructor(private router: Router) {}

  onMenuClick(itemName: string) {
    this.activeTabChange.emit(itemName);
  }

  trackByFn(index: number, item: MenuItem) {
    return item.route;
  }
}
