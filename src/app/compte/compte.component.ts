import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';


interface Compte {
  id: string;
  numeroCompte: string;
  nomTitulaire: string;
  prenomTitulaire: string;
  typeCompte: string;
  solde: number;
  statut: 'Actif' | 'Bloqué' | 'Suspendu';
  dateCreation: string;
  dernierTransaction: string;
  telephone: string;
  email: string;
  motifBlocage?: string;
}

@Component({
  selector: 'app-comptes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container animate-fade-in">
      <!-- En-tête avec animation -->
      <div class="header-section mb-8">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div class="mb-4 lg:mb-0">
            <h1 class="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent mb-2">
              Comptes Principaux
            </h1>
            <p class="text-gray-600 text-lg">Gestion et supervision des comptes clients</p>
          </div>
          <div class="flex items-center space-x-4">
            <button class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors duration-200">
              <i class="fas fa-plus"></i>
              <span>Nouveau compte</span>
            </button>
            <div class="flex items-center space-x-2 text-sm text-gray-500">
              <i class="fas fa-clock"></i>
              <span>Dernière mise à jour: {{ lastUpdate }}</span>
            </div>
          </div>
        </div>
      </div>

    
      <!-- Filtres et recherche -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200/50 p-6 mb-6 animate-slide-up" 
           style="animation-delay: 0.5s">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div class="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <div class="relative">
              <input 
                type="text" 
                [(ngModel)]="searchTerm"
                (input)="filterComptes()"
                placeholder="Rechercher un compte..." 
                class="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 w-full sm:w-64">
              <i class="fas fa-search absolute left-3 top-3 text-gray-400"></i>
            </div>
            <select 
              [(ngModel)]="selectedStatut"
              (change)="filterComptes()"
              class="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500">
              <option value="">Tous les statuts</option>
              <option value="Actif">Actif</option>
              <option value="Bloqué">Bloqué</option>
              <option value="Suspendu">Suspendu</option>
            </select>
            <select 
              [(ngModel)]="selectedType"
              (change)="filterComptes()"
              class="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500">
              <option value="">Tous les types</option>
              <option value="Epargne">Épargne</option>
              <option value="Courant">Courant</option>
              <option value="Professionnel">Professionnel</option>
            </select>
          </div>
          <div class="text-sm text-gray-500">
            {{ filteredComptes.length }} compte(s) affiché(s) sur {{ comptes.length }}
          </div>
        </div>
      </div>

      <!-- Liste des comptes -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200/50 overflow-hidden animate-slide-up backdrop-blur-sm" 
           style="animation-delay: 0.6s">
        <div class="px-6 py-5 border-b border-gray-200/50 bg-gradient-to-r from-gray-50 to-white">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-bold text-gray-800">Liste des comptes principaux</h3>
            <div class="flex items-center space-x-2">
              <button class="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                <i class="fas fa-download"></i>
              </button>
              <button class="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                <i class="fas fa-print"></i>
              </button>
            </div>
          </div>
        </div>
        
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Compte</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Titulaire</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Solde</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Statut</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Dernière activité</th>
                <th class="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-100">
              <tr *ngFor="let compte of filteredComptes; let i = index" 
                  class="table-row hover:bg-gradient-to-r hover:from-emerald-50/50 hover:to-transparent transition-all duration-200"
                  [style.animation-delay]="(i * 0.05) + 's'">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div class="flex items-center">
                      <div class="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 flex items-center justify-center text-white font-semibold mr-3">
                        {{ compte.nomTitulaire.charAt(0) }}{{ compte.prenomTitulaire.charAt(0) }}
                      </div>
                      <div>
                        <div class="text-sm font-medium text-gray-900">{{ compte.numeroCompte }}</div>
                        <div class="text-xs text-gray-500">ID: {{ compte.id }}</div>
                      </div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div>
                    <div class="text-sm font-medium text-gray-900">{{ compte.prenomTitulaire }} {{ compte.nomTitulaire }}</div>
                    <div class="text-xs text-gray-500">{{ compte.telephone }}</div>
                    <div class="text-xs text-gray-500">{{ compte.email }}</div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        [ngClass]="{
                          'bg-blue-100 text-blue-800': compte.typeCompte === 'Courant',
                          'bg-green-100 text-green-800': compte.typeCompte === 'Epargne',
                          'bg-purple-100 text-purple-800': compte.typeCompte === 'Professionnel'
                        }">
                    {{ compte.typeCompte }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-bold text-gray-900">
                    {{ compte.solde | number:'1.0-0' }} FCFA
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="status-badge inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full"
                        [ngClass]="{
                          'bg-emerald-100 text-emerald-800 border border-emerald-200': compte.statut === 'Actif',
                          'bg-red-100 text-red-800 border border-red-200': compte.statut === 'Bloqué',
                          'bg-amber-100 text-amber-800 border border-amber-200': compte.statut === 'Suspendu'
                        }">
                    <i class="fas fa-circle text-xs mr-1" 
                       [ngClass]="{
                         'text-emerald-500': compte.statut === 'Actif',
                         'text-red-500': compte.statut === 'Bloqué',
                         'text-amber-500': compte.statut === 'Suspendu'
                       }"></i>
                    {{ compte.statut }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ compte.dernierTransaction }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-center">
                  <div class="flex items-center justify-center space-x-2">
                    <!-- Bouton Voir détails -->
                    <button 
                      (click)="voirDetails(compte)"
                      class="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200"
                      title="Voir les détails">
                      <i class="fas fa-eye"></i>
                    </button>
                    
                    <!-- Bouton Bloquer/Débloquer -->
                    <button 
                      (click)="toggleBlocageCompte(compte)"
                      [class]="compte.statut === 'Bloqué' ? 
                        'text-green-600 hover:text-green-900 hover:bg-green-50' : 
                        'text-red-600 hover:text-red-900 hover:bg-red-50'"
                      class="p-2 rounded-lg transition-all duration-200"
                      [title]="compte.statut === 'Bloqué' ? 'Débloquer le compte' : 'Bloquer le compte'">
                      <i [class]="compte.statut === 'Bloqué' ? 'fas fa-unlock' : 'fas fa-ban'"></i>
                    </button>
                    
                    <!-- Bouton Modifier -->
                    <button 
                      (click)="modifierCompte(compte)"
                      class="text-amber-600 hover:text-amber-900 p-2 rounded-lg hover:bg-amber-50 transition-all duration-200"
                      title="Modifier le compte">
                      <i class="fas fa-edit"></i>
                    </button>
                    
                    <!-- Menu plus d'actions -->
                    <div class="relative">
                      <button 
                        (click)="toggleActionMenu(compte.id)"
                        class="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-50 transition-all duration-200">
                        <i class="fas fa-ellipsis-v"></i>
                      </button>
                      
                      <!-- Menu dropdown -->
                      <div *ngIf="showActionMenu === compte.id" 
                           class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                        <button 
                          (click)="voirHistoriqueTransactions(compte); showActionMenu = null"
                          class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                          <i class="fas fa-history mr-2"></i>
                          Historique des transactions
                        </button>
                        <button 
                          (click)="telechargerReleve(compte); showActionMenu = null"
                          class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                          <i class="fas fa-file-pdf mr-2"></i>
                          Télécharger le relevé
                        </button>
                        <hr class="my-1">
                        <button 
                          (click)="ouvrirModalSuppression(compte); showActionMenu = null"
                          class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                          <i class="fas fa-trash mr-2"></i>
                          Supprimer le compte
                        </button>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal de confirmation pour blocage/déblocage -->
    <div *ngIf="showConfirmModal" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4 animate-scale-up">
        <div class="text-center mb-6">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
               [class]="selectedCompte?.statut === 'Bloqué' ? 'bg-green-100' : 'bg-red-100'">
            <i [class]="selectedCompte?.statut === 'Bloqué' ? 'fas fa-unlock text-green-600 text-2xl' : 'fas fa-ban text-red-600 text-2xl'"></i>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">
            {{ selectedCompte?.statut === 'Bloqué' ? 'Débloquer le compte' : 'Bloquer le compte' }}
          </h3>
          <p class="text-gray-600">
            {{ selectedCompte?.statut === 'Bloqué' 
              ? 'Êtes-vous sûr de vouloir débloquer ce compte ? Le titulaire pourra à nouveau effectuer des transactions.' 
              : 'Êtes-vous sûr de vouloir bloquer ce compte ? Aucune transaction ne sera possible.' }}
          </p>
        </div>
        
        <!-- Motif de blocage -->
        <div *ngIf="selectedCompte?.statut !== 'Bloqué'" class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-2">Motif du blocage</label>
          <select 
            [(ngModel)]="motifBlocage" 
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500">
            <option value="">Sélectionner un motif</option>
            <option value="Activité suspecte">Activité suspecte</option>
            <option value="Demande du client">Demande du client</option>
            <option value="Non-conformité KYC">Non-conformité KYC</option>
            <option value="Autre">Autre</option>
          </select>
        </div>
        
        <div class="flex space-x-4">
          <button 
            (click)="annulerAction()"
            class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            Annuler
          </button>
          <button 
            (click)="confirmerAction()"
            [class]="selectedCompte?.statut === 'Bloqué' 
              ? 'flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-200'
              : 'flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200'">
            {{ selectedCompte?.statut === 'Bloqué' ? 'Débloquer' : 'Bloquer' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de confirmation pour suppression -->
    <div *ngIf="showDeleteModal" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4 animate-scale-up">
        <div class="text-center mb-6">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <i class="fas fa-trash text-red-600 text-2xl"></i>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">
            Supprimer le compte
          </h3>
          <p class="text-gray-600">
            Êtes-vous sûr de vouloir supprimer définitivement le compte 
            <strong>{{ selectedCompte?.numeroCompte }}</strong> ? 
            Cette action est irréversible.
          </p>
        </div>
        
        <div class="flex space-x-4">
          <button 
            (click)="annulerSuppression()"
            class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            Annuler
          </button>
          <button 
            (click)="confirmerSuppression()"
            class="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200">
            Supprimer
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 90px 1rem 2rem 1rem;
      min-height: 100vh;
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
    
    .table-row {
      animation: fadeInUp 0.4s ease-out;
    }
    
    .status-badge {
      animation: pulse 2s infinite;
    }
    
    /* Animations */
    @keyframes animate-fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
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
    
    @keyframes animate-scale-up {
      from {
        opacity: 0;
        transform: scale(0.95);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
    
    .animate-fade-in {
      animation: animate-fade-in 0.6s ease-out;
    }
    
    .animate-slide-up {
      animation: animate-slide-up 0.6s ease-out;
    }
    
    .animate-scale-up {
      animation: animate-scale-up 0.2s ease-out;
    }
    
    /* Responsive */
    @media (max-width: 640px) {
      .stats-card {
        padding: 1.5rem;
      }
      
      .dashboard-container {
        padding: 90px 0.5rem 2rem 0.5rem;
      }
    }
    
    /* Hover effects */
    .bg-white:hover {
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    }
  `]
})
export class ComptesComponent implements OnInit {
confirmerSuppression() {
throw new Error('Method not implemented.');
}
annulerSuppression() {
throw new Error('Method not implemented.');
}
ouvrirModalSuppression(_t79: Compte) {
throw new Error('Method not implemented.');
}
telechargerReleve(_t79: Compte) {
throw new Error('Method not implemented.');
}
voirHistoriqueTransactions(_t79: Compte) {
throw new Error('Method not implemented.');
}
modifierCompte(_t79: Compte) {
throw new Error('Method not implemented.');
}
voirDetails(_t79: Compte) {
throw new Error('Method not implemented.');
}

  constructor(private toastr: ToastrService) {}
  
  lastUpdate = '';
  searchTerm = '';
  selectedStatut = '';
  selectedType = '';
  showActionMenu: string | null = null;
  showConfirmModal = false;
  showDeleteModal = false;
  selectedCompte: Compte | null = null;
  motifBlocage = '';

  // Statistiques
  totalComptes = 156;
  comptesActifs = 142;
  comptesBloques = 8;
  soldeTotal = 15420000;

  comptes: Compte[] = [
    {
      id: 'CPT001',
      numeroCompte: '0001-234567-89',
      nomTitulaire: 'DIALLO',
      prenomTitulaire: 'Mamadou',
      typeCompte: 'Courant',
      solde: 250000,
      statut: 'Actif',
      dateCreation: '15/01/2024',
      dernierTransaction: '04/08/2025',
      telephone: '+221 77 123 45 67',
      email: 'mamadou.diallo@email.com'
    },
    {
      id: 'CPT002',
      numeroCompte: '0002-345678-90',
      nomTitulaire: 'FALL',
      prenomTitulaire: 'Awa',
      typeCompte: 'Epargne',
      solde: 850000,
      statut: 'Actif',
      dateCreation: '22/02/2024',
      dernierTransaction: '03/08/2025',
      telephone: '+221 76 234 56 78',
      email: 'awa.fall@email.com'
    },
    {
      id: 'CPT003',
      numeroCompte: '0003-456789-01',
      nomTitulaire: 'NDIAYE',
      prenomTitulaire: 'Ousmane',
      typeCompte: 'Professionnel',
      solde: 1200000,
      statut: 'Bloqué',
      dateCreation: '08/03/2024',
      dernierTransaction: '25/07/2025',
      telephone: '+221 78 345 67 89',
      email: 'ousmane.ndiaye@email.com',
      motifBlocage: 'Activité suspecte'
    },
    {
      id: 'CPT004',
      numeroCompte: '0004-567890-12',
      nomTitulaire: 'SARR',
      prenomTitulaire: 'Fatou',
      typeCompte: 'Courant',
      solde: 320000,
      statut: 'Actif',
      dateCreation: '12/04/2024',
      dernierTransaction: '05/08/2025',
      telephone: '+221 77 456 78 90',
      email: 'fatou.sarr@email.com'
    },
    {
      id: 'CPT005',
      numeroCompte: '0005-678901-23',
      nomTitulaire: 'KANE',
      prenomTitulaire: 'Moussa',
      typeCompte: 'Epargne',
      solde: 150000,
      statut: 'Suspendu',
      dateCreation: '18/05/2024',
      dernierTransaction: '20/07/2025',
      telephone: '+221 76 567 89 01',
      email: 'moussa.kane@email.com'
    }
  ];

  filteredComptes: Compte[] = [];

  ngOnInit() {
    this.updateLastUpdateTime();
    this.filteredComptes = [...this.comptes];
    
    // Mettre à jour l'heure toutes les minutes
    setInterval(() => {
      this.updateLastUpdateTime();
    }, 60000);

    // Fermer le menu d'actions si on clique ailleurs
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.relative')) {
        this.showActionMenu = null;
      }
    });
  }

  private updateLastUpdateTime() {
    const now = new Date();
    this.lastUpdate = now.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  }

  filterComptes() {
    this.filteredComptes = this.comptes.filter(compte => {
      const matchSearch = !this.searchTerm || 
        compte.nomTitulaire.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        compte.prenomTitulaire.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        compte.numeroCompte.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        compte.telephone.includes(this.searchTerm) ||
        compte.email.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchStatut = !this.selectedStatut || compte.statut === this.selectedStatut;
      const matchType = !this.selectedType || compte.typeCompte === this.selectedType;
      
      return matchSearch && matchStatut && matchType;
    });
  }

  toggleActionMenu(compteId: string) {
    this.showActionMenu = this.showActionMenu === compteId ? null : compteId;
  }

  toggleBlocageCompte(compte: Compte) {
    this.selectedCompte = compte;
    this.motifBlocage = '';
    this.showConfirmModal = true;
  }

  annulerAction() {
    this.showConfirmModal = false;
    this.selectedCompte = null;
    this.motifBlocage = '';
  }

  confirmerAction() {
    if (!this.selectedCompte) return;

    if (this.selectedCompte.statut === 'Bloqué') {
      // Débloquer le compte
      this.selectedCompte.statut = 'Actif';
      this.selectedCompte.motifBlocage = undefined;
      
      // Mettre à jour les statistiques
      this.comptesBloques--;
      this.comptesActifs++;
      
      this.toastr.success(
        `Le compte ${this.selectedCompte.numeroCompte} a été débloqué avec succès.`,
        'Compte débloqué'
      );
    } else {
      // Bloquer le compte
      if (!this.motifBlocage) {
        this.toastr.warning('Veuillez sélectionner un motif de blocage.', 'Motif requis');
        return;
      }
      
      this.selectedCompte.statut = 'Bloqué';
      this.selectedCompte.motifBlocage = this.motifBlocage;
      
      // Mettre à jour les statistiques
      this.comptesBloques++;
      this.comptesActifs--;
      
      this.toastr.success(
        `Le compte ${this.selectedCompte.numeroCompte} a été bloqué avec succès.`,
        'Compte bloqué'
      );
    }
    this.showConfirmModal = false;
    this.selectedCompte = null;
    this.motifBlocage = '';     
  }
  // ouvrirModalSuppression(compte: Compte) {
  //   this.selectedCompte = compte;
  //   this.showDeleteModal = true;
  // }

  // ouvrirModalSuppression(compte: Compte) {
  //   this.selectedCompte = compte;
  //   this.showDeleteModal = true;
  // }
  // annulerSuppression() {
  //   this.showDeleteModal = false;
  //   this.selectedCompte = null;
  // } 
}