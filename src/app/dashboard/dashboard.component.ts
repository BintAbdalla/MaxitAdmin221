import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  template: `
    <div class="dashboard-container animate-fade-in">
      <!-- En-tête avec animation -->
      <div class="header-section mb-8">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div class="mb-4 lg:mb-0">
            <h1 class="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent mb-2">
              Tableau de bord
            </h1>
            <p class="text-gray-600 text-lg">Vue d'ensemble de votre système de transfert d'argent</p>
          </div>
          <div class="flex items-center space-x-4">
            <div class="flex items-center space-x-2 text-sm text-gray-500">
              <i class="fas fa-clock"></i>
              <span>Dernière mise à jour: {{ lastUpdate }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Cards Section avec animations -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="stats-card bg-gradient-to-br from-emerald-500 to-emerald-600 animate-slide-up" 
             style="animation-delay: 0.1s">
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <h3 class="text-white/90 text-sm font-medium mb-1">Solde total</h3>
              <p class="text-white text-3xl font-bold mb-1">{{ soldeTotal | number:'1.0-0' }} <span class="text-xl">FCFA</span></p>
              <div class="flex items-center text-white/80 text-xs">
                <i class="fas fa-arrow-up mr-1"></i>
                <span>+12% ce mois</span>
              </div>
            </div>
            <div class="bg-white/20 p-4 rounded-xl backdrop-blur-sm">
              <i class="fas fa-wallet text-white text-2xl"></i>
            </div>
          </div>
        </div>

        <div class="stats-card bg-gradient-to-br from-amber-500 to-orange-500 animate-slide-up" 
             style="animation-delay: 0.2s">
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <h3 class="text-white/90 text-sm font-medium mb-1">Comptes bloqués</h3>
              <p class="text-white text-3xl font-bold mb-1">{{ comptesBloques }}</p>
              <div class="flex items-center text-white/80 text-xs">
                <i class="fas fa-arrow-down mr-1"></i>
                <span>-5% ce mois</span>
              </div>
            </div>
            <div class="bg-white/20 p-4 rounded-xl backdrop-blur-sm">
              <i class="fas fa-ban text-white text-2xl"></i>
            </div>
          </div>
        </div>

        <div class="stats-card bg-gradient-to-br from-blue-500 to-blue-600 animate-slide-up" 
             style="animation-delay: 0.3s">
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <h3 class="text-white/90 text-sm font-medium mb-1">Transferts effectués</h3>
              <p class="text-white text-3xl font-bold mb-1">{{ transfertsEffectues }}</p>
              <div class="flex items-center text-white/80 text-xs">
                <i class="fas fa-arrow-up mr-1"></i>
                <span>+28% ce mois</span>
              </div>
            </div>
            <div class="bg-white/20 p-4 rounded-xl backdrop-blur-sm">
              <i class="fas fa-exchange-alt text-white text-2xl"></i>
            </div>
          </div>
        </div>

        <div class="stats-card bg-gradient-to-br from-purple-500 to-purple-600 animate-slide-up" 
             style="animation-delay: 0.4s">
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <h3 class="text-white/90 text-sm font-medium mb-1">Revenus du mois</h3>
              <p class="text-white text-3xl font-bold mb-1">{{ revenusMois | number:'1.0-0' }} <span class="text-xl">FCFA</span></p>
              <div class="flex items-center text-white/80 text-xs">
                <i class="fas fa-arrow-up mr-1"></i>
                <span>+15% ce mois</span>
              </div>
            </div>
            <div class="bg-white/20 p-4 rounded-xl backdrop-blur-sm">
              <i class="fas fa-chart-line text-white text-2xl"></i>
            </div>
          </div>
        </div>
      </div>

  
      <!-- Activités récentes avec animations -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200/50 overflow-hidden animate-slide-up backdrop-blur-sm" 
           style="animation-delay: 0.7s">
        <div class="px-6 py-5 border-b border-gray-200/50 bg-gradient-to-r from-gray-50 to-white">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-bold text-gray-800">Activités récentes</h3>
            <button class="text-emerald-600 hover:text-emerald-700 text-sm font-medium flex items-center transition-colors duration-200">
              <span>Voir tout</span>
              <i class="fas fa-arrow-right ml-2"></i>
            </button>
          </div>
        </div>
        
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Description</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Montant</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Statut</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-100">
              <tr *ngFor="let activite of activitesRecentes; let i = index" 
                  class="table-row hover:bg-gradient-to-r hover:from-emerald-50/50 hover:to-transparent transition-all duration-200 cursor-pointer"
                  [style.animation-delay]="(i * 0.1) + 's'">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="w-2 h-2 bg-emerald-500 rounded-full mr-3 animate-pulse"></div>
                    <span class="text-sm font-medium text-gray-900">{{ activite.date }}</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-sm font-medium text-gray-900">{{ activite.description }}</div>
                  <div class="text-xs text-gray-500">ID: #{{ activite.id || (1000 + i) }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="text-sm font-bold text-gray-900" 
                        [class.text-emerald-600]="activite.montant > 0">
                    {{ activite.montant > 0 ? (activite.montant | number:'1.0-0') + ' FCFA' : '-' }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="status-badge px-3 py-1 text-xs font-semibold rounded-full"
                        [ngClass]="{
                          'bg-emerald-100 text-emerald-800 border border-emerald-200': activite.statut === 'Succès',
                          'bg-amber-100 text-amber-800 border border-amber-200': activite.statut === 'En attente',
                          'bg-red-100 text-red-800 border border-red-200': activite.statut === 'Bloqué'
                        }">
                    <i class="fas fa-circle text-xs mr-1" 
                       [ngClass]="{
                         'text-emerald-500': activite.statut === 'Succès',
                         'text-amber-500': activite.statut === 'En attente',
                         'text-red-500': activite.statut === 'Bloqué'
                       }"></i>
                    {{ activite.statut }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button class="text-emerald-600 hover:text-emerald-900 mr-3 transition-colors duration-200">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button class="text-gray-400 hover:text-gray-600 transition-colors duration-200">
                    <i class="fas fa-ellipsis-h"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 90px 1rem 2rem 1rem; /* Ajout de padding-top pour compenser la navbar fixe (70px + 20px de marge) */
      min-height: 100vh; /* Assure une hauteur minimale */
    }
    
    .stats-card {
      padding: 2rem;
      border-radius: 16px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }
    
    .stats-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%);
      pointer-events: none;
    }
    
    .stats-card:hover {
      transform: translateY(-4px) scale(1.02);
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    }
    
    .transaction-type-item {
      animation: slideInRight 0.6s ease-out;
    }
    
    .progress-bar {
      animation: progressFill 1.5s ease-out;
    }
    
    .table-row {
      animation: fadeInUp 0.4s ease-out;
    }
    
    .status-badge {
      animation: pulse 2s infinite;
    }
    
    /* Animations */
    @keyframes animate-fade-in {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
    
    @keyframes animate-slide-up {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    @keyframes slideInRight {
      from {
        opacity: 0;
        transform: translateX(30px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
    
    @keyframes progressFill {
      from {
        width: 0%;
      }
      to {
        width: var(--target-width);
      }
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
    
    .animate-fade-in {
      animation: animate-fade-in 0.6s ease-out;
    }
    
    .animate-slide-up {
      animation: animate-slide-up 0.6s ease-out;
    }
    
    /* Responsive */
    @media (max-width: 640px) {
      .stats-card {
        padding: 1.5rem;
      }
      
      .dashboard-container {
        padding: 90px 0.5rem 2rem 0.5rem; /* Ajustement du padding sur mobile */
      }
      
      .header-section h1 {
        font-size: 2rem;
      }
    }
    
    @media (max-width: 768px) {
      .dashboard-container {
        padding: 85px 1rem 2rem 1rem; /* Légèrement moins de padding sur tablette */
      }
    }
    
    /* Hover effects pour les éléments interactifs */
    .bg-white:hover {
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    }
    
    /* S'assurer que le contenu ne déborde pas */
    body {
      overflow-x: hidden;
    }
  `]
})
export class DashboardComponent implements OnInit {
  soldeTotal = 2450000;
  comptesBloques = 3;
  transfertsEffectues = 128;
  revenusMois = 185000;
  lastUpdate = '';

  transactionTypes = [
    {
      name: 'Transferts bancaires',
      percentage: 65,
      color: '#10b981'
    },
    {
      name: 'Mobile Money',
      percentage: 25,
      color: '#3b82f6'
    },
    {
      name: 'Espèces',
      percentage: 10,
      color: '#f59e0b'
    }
  ];

  activitesRecentes = [
    { 
      id: 'TXN001',
      date: '05/08/2025', 
      description: 'Transfert vers Compte A - Client Premium', 
      montant: 50000,
      statut: 'Succès' 
    },
    { 
      id: 'ACC002',
      date: '04/08/2025', 
      description: 'Blocage Compte B - Activité suspecte', 
      montant: 0,
      statut: 'Bloqué' 
    },
    { 
      id: 'REG003',
      date: '03/08/2025', 
      description: 'Nouveau compte créé - Validation KYC', 
      montant: 100000,
      statut: 'En attente' 
    },
    { 
      id: 'INT004',
      date: '02/08/2025', 
      description: 'Transfert international - France', 
      montant: 250000,
      statut: 'Succès' 
    },
    { 
      id: 'KYC005',
      date: '01/08/2025', 
      description: 'Validation KYC Client - Documents approuvés', 
      montant: 0,
      statut: 'Succès' 
    },
  ];

  ngOnInit() {
    this.updateLastUpdateTime();
    // Mettre à jour l'heure toutes les minutes
    setInterval(() => {
      this.updateLastUpdateTime();
    }, 60000);
  }

  private updateLastUpdateTime() {
    const now = new Date();
    this.lastUpdate = now.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  }
}