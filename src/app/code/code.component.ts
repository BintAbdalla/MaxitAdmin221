import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

interface Transaction {
  id: string;
  numeroTransaction: string;
  nomClient: string;
  prenomClient: string;
  numeroTelephone: string;
  operateur: 'Orange' | 'Free' | 'Expresso';
  montantCredit: number;
  fraisService: number;
  montantTotal: number;
  typeCredit: 'Standard' | 'Bonus' | 'International';
  statut: 'En cours' | 'Complété' | 'Échoué' | 'Annulé';
  date: string;
  heure: string;
  description?: string;
  reference?: string;
}

interface NouvelAchat {
  numeroTelephone: string;
  nomClient: string;
  prenomClient: string;
  operateur: 'Orange' | 'Free' | 'Expresso' | '';
  montantCredit: number;
  typeCredit: 'Standard' | 'Bonus' | 'International';
  description: string;
  reference: string;
}

@Component({
  selector: 'app-achat-credit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container animate-fade-in">
      <!-- En-tête -->
      <div class="header-section mb-8">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div class="mb-4 lg:mb-0">
            <h1 class="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-2">
              Achat de Crédit Téléphonique
            </h1>
            <p class="text-gray-600 text-lg">Recharge de crédit pour tous opérateurs</p>
          </div>
          <div class="flex items-center space-x-4">
            <!-- Bouton d'action principal -->
            <button 
              (click)="ouvrirModalAchat()"
              class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-all duration-200 shadow-lg hover:shadow-xl">
              <i class="fas fa-mobile-alt"></i>
              <span>Nouvel Achat</span>
            </button>
            <div class="flex items-center space-x-2 text-sm text-gray-500">
              <i class="fas fa-clock"></i>
              <span>{{ lastUpdate }}</span>
            </div>
          </div>
        </div>
      </div>
    
      <!-- Filtres et recherche -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200/50 p-6 mb-6 animate-slide-up">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div class="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <div class="relative">
              <input 
                type="text" 
                [(ngModel)]="searchTerm"
                (input)="filterTransactions()"
                placeholder="Rechercher par numéro ou nom..." 
                class="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-full sm:w-80">
              <i class="fas fa-search absolute left-3 top-3 text-gray-400"></i>
            </div>
            <select 
              [(ngModel)]="selectedOperateur"
              (change)="filterTransactions()"
              class="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
              <option value="">Tous les opérateurs</option>
              <option value="Orange">Orange</option>
              <option value="Free">Free</option>
              <option value="Expresso">Expresso</option>
            </select>
            <select 
              [(ngModel)]="selectedStatut"
              (change)="filterTransactions()"
              class="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
              <option value="">Tous les statuts</option>
              <option value="En cours">En cours</option>
              <option value="Complété">Complété</option>
              <option value="Échoué">Échoué</option>
              <option value="Annulé">Annulé</option>
            </select>
          </div>
          <div class="text-sm text-gray-500">
            {{ filteredTransactions.length }} achat(s) affiché(s) sur {{ transactions.length }}
          </div>
        </div>
      </div>

      <!-- Liste des achats de crédit -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200/50 overflow-hidden animate-slide-up">
        <div class="px-6 py-5 border-b border-gray-200/50 bg-gradient-to-r from-gray-50 to-white">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-bold text-gray-800">Historique des achats de crédit</h3>
            <div class="flex items-center space-x-2">
              <button class="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                <i class="fas fa-download"></i>
              </button>
              <button class="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                <i class="fas fa-print"></i>
              </button>
              <button 
                (click)="rafraichirTransactions()"
                class="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                <i class="fas fa-sync-alt"></i>
              </button>
            </div>
          </div>
        </div>
        
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Transaction</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Client</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Numéro</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Opérateur</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Crédit</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Statut</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date/Heure</th>
                <th class="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-100">
              <tr *ngFor="let transaction of filteredTransactions; let i = index" 
                  class="table-row hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-transparent transition-all duration-200"
                  [style.animation-delay]="(i * 0.05) + 's'">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div class="text-sm font-medium text-gray-900">{{ transaction.numeroTransaction }}</div>
                    <div class="text-xs text-gray-500" *ngIf="transaction.reference">Réf: {{ transaction.reference }}</div>
                    <div class="text-xs text-gray-500" *ngIf="transaction.description">{{ transaction.description }}</div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div>
                    <div class="text-sm font-medium text-gray-900">
                      {{ transaction.prenomClient }} {{ transaction.nomClient }}
                    </div>
                    <div class="text-xs text-gray-500">{{ transaction.typeCredit }}</div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">{{ transaction.numeroTelephone }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-3 py-1 text-xs font-medium rounded-full"
                        [ngClass]="{
                          'bg-orange-100 text-orange-800 border border-orange-200': transaction.operateur === 'Orange',
                          'bg-blue-100 text-blue-800 border border-blue-200': transaction.operateur === 'Free',
                          'bg-purple-100 text-purple-800 border border-purple-200': transaction.operateur === 'Expresso'
                        }">
                    <i class="fas fa-circle text-xs mr-1"
                       [ngClass]="{
                         'text-orange-500': transaction.operateur === 'Orange',
                         'text-blue-500': transaction.operateur === 'Free',
                         'text-purple-500': transaction.operateur === 'Expresso'
                       }"></i>
                    {{ transaction.operateur }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-bold text-gray-900">
                    {{ transaction.montantCredit | number:'1.0-0' }} FCFA
                  </div>
                  <div *ngIf="transaction.fraisService > 0" class="text-xs text-gray-500">
                    Frais: {{ transaction.fraisService | number:'1.0-0' }} FCFA
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="status-badge inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full"
                        [ngClass]="{
                          'bg-yellow-100 text-yellow-800 border border-yellow-200': transaction.statut === 'En cours',
                          'bg-green-100 text-green-800 border border-green-200': transaction.statut === 'Complété',
                          'bg-red-100 text-red-800 border border-red-200': transaction.statut === 'Échoué',
                          'bg-gray-100 text-gray-800 border border-gray-200': transaction.statut === 'Annulé'
                        }">
                    <i class="fas fa-circle text-xs mr-1"
                       [ngClass]="{
                         'text-yellow-500': transaction.statut === 'En cours',
                         'text-green-500': transaction.statut === 'Complété',
                         'text-red-500': transaction.statut === 'Échoué',
                         'text-gray-500': transaction.statut === 'Annulé'
                       }"></i>
                    {{ transaction.statut }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <div>{{ transaction.date }}</div>
                  <div class="text-xs">{{ transaction.heure }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-center">
                  <div class="flex items-center justify-center space-x-2">
                    <button 
                      (click)="voirDetails(transaction)"
                      class="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200"
                      title="Voir les détails">
                      <i class="fas fa-eye"></i>
                    </button>
                    
                    <button 
                      *ngIf="transaction.statut === 'En cours'"
                      (click)="annulerTransaction(transaction)"
                      class="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-all duration-200"
                      title="Annuler la transaction">
                      <i class="fas fa-times"></i>
                    </button>
                    
                    <button 
                      (click)="imprimerRecu(transaction)"
                      class="text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-50 transition-all duration-200"
                      title="Imprimer le reçu">
                      <i class="fas fa-print"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal d'Achat de Crédit -->
    <div *ngIf="showAchatModal" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4 animate-scale-up">
        <div class="text-center mb-6">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
            <i class="fas fa-mobile-alt text-blue-600 text-2xl"></i>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">
            Achat de Crédit
          </h3>
          <p class="text-gray-600 text-sm">
            Effectuer une recharge de crédit téléphonique
          </p>
        </div>
        
        <form (ngSubmit)="confirmerAchat()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Numéro de téléphone *</label>
            <input 
              type="tel" 
              [(ngModel)]="nouvelAchatData.numeroTelephone"
              name="numeroTelephone"
              placeholder="77 123 45 67"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
              <input 
                type="text" 
                [(ngModel)]="nouvelAchatData.nomClient"
                name="nomClient"
                placeholder="Nom du client"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Prénom *</label>
              <input 
                type="text" 
                [(ngModel)]="nouvelAchatData.prenomClient"
                name="prenomClient"
                placeholder="Prénom du client"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Opérateur *</label>
            <select 
              [(ngModel)]="nouvelAchatData.operateur"
              name="operateur"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
              <option value="">Sélectionner un opérateur</option>
              <option value="Orange">Orange</option>
              <option value="Free">Free</option>
              <option value="Expresso">Expresso</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Type de crédit</label>
            <select 
              [(ngModel)]="nouvelAchatData.typeCredit"
              name="typeCredit"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
              <option value="Standard">Standard</option>
              <option value="Bonus">Bonus</option>
              <option value="International">International</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Montant du crédit *</label>
            <div class="relative">
              <select 
                [(ngModel)]="nouvelAchatData.montantCredit"
                name="montantCredit"
                class="w-full px-3 py-2.5 pr-16 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
                <option value="0">Sélectionner un montant</option>
                <option value="500">500 FCFA</option>
                <option value="1000">1 000 FCFA</option>
                <option value="2000">2 000 FCFA</option>
                <option value="5000">5 000 FCFA</option>
                <option value="10000">10 000 FCFA</option>
                <option value="20000">20 000 FCFA</option>
                <option value="50000">50 000 FCFA</option>
              </select>
            </div>
            <div class="mt-2 text-xs text-gray-500" *ngIf="nouvelAchatData.montantCredit > 0">
              Frais de service: {{ calculerFrais(nouvelAchatData.montantCredit) }} FCFA
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <input 
              type="text" 
              [(ngModel)]="nouvelAchatData.description"
              name="description"
              placeholder="Description de l'achat"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Référence</label>
            <input 
              type="text" 
              [(ngModel)]="nouvelAchatData.reference"
              name="reference"
              placeholder="Référence externe (optionnel)"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
          </div>
          
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-3" *ngIf="nouvelAchatData.montantCredit > 0">
            <div class="flex items-start">
              <i class="fas fa-info-circle text-blue-600 mt-0.5 mr-2"></i>
              <div class="text-sm text-blue-800">
                <p class="font-medium">Récapitulatif</p>
                <p class="text-xs mt-1">
                  Crédit: {{ nouvelAchatData.montantCredit | number:'1.0-0' }} FCFA + 
                  Frais: {{ calculerFrais(nouvelAchatData.montantCredit) }} FCFA = 
                  <strong>{{ nouvelAchatData.montantCredit + calculerFrais(nouvelAchatData.montantCredit) | number:'1.0-0' }} FCFA</strong>
                </p>
              </div>
            </div>
          </div>
          
          <div class="flex space-x-4 pt-4">
            <button 
              type="button"
              (click)="fermerModal()"
              class="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">
              Annuler
            </button>
            <button 
              type="submit"
              class="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200">
              Confirmer Achat
            </button>
          </div>
        </form>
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
    
    /* Form styles */
    input:focus, select:focus, textarea:focus {
      outline: none;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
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
export class CodeComponent implements OnInit {

  constructor(private toastr: ToastrService) {}

  lastUpdate = '';
  searchTerm = '';
  selectedOperateur = '';
  selectedStatut = '';
  showAchatModal = false;

  // Statistiques
  totalAchats = 0;
  totalCredit = 0;
  totalCommissions = 0;
  achatsAujourdhui = 0;

  // Données pour nouvel achat
  nouvelAchatData: NouvelAchat = this.resetNouvelAchat();

  transactions: Transaction[] = [
    {
      id: crypto.randomUUID(),
      numeroTransaction: 'CRD-2025-001001',
      nomClient: 'DIALLO',
      prenomClient: 'Mamadou',
      numeroTelephone: '77 123 45 67',
      operateur: 'Orange',
      montantCredit: 5000,
      fraisService: 100,
      montantTotal: 5100,
      typeCredit: 'Standard',
      statut: 'Complété',
      date: '06/08/2025',
      heure: '09:15',
      description: 'Recharge Orange',
      reference: 'ORG-001'
    },
    {
      id: crypto.randomUUID(),
      numeroTransaction: 'CRD-2025-001002',
      nomClient: 'FALL',
      prenomClient: 'Awa',
      numeroTelephone: '70 234 56 78',
      operateur: 'Free',
      montantCredit: 2000,
      fraisService: 50,
      montantTotal: 2050,
      typeCredit: 'Bonus',
      statut: 'Complété',
      date: '06/08/2025',
      heure: '10:30',
      description: 'Recharge Free',
      reference: 'FRE-002'
    },
    {
      id: crypto.randomUUID(),
      numeroTransaction: 'CRD-2025-001003',
      nomClient: 'SOW', 
      prenomClient: 'Fatou',
      numeroTelephone: '77 345 67 89',
      operateur: 'Expresso',
      montantCredit: 10000,
      fraisService: 200,
      montantTotal: 10200,
      typeCredit: 'International',
      statut: 'En cours',
      date: '06/08/2025',
      heure: '11:45',
      description: 'Recharge Expresso',
      reference: 'EXP-003'
    }
  ];
  filteredTransactions: Transaction[] = [];
  ngOnInit() {
    this.lastUpdate = new Date().toLocaleString();
    this.filteredTransactions = [...this.transactions];
    this.updateStats();
  }
  resetNouvelAchat(): NouvelAchat {
    return {
      numeroTelephone: '',
      nomClient: '',
      prenomClient: '',
      operateur: '',
      montantCredit: 0,
      typeCredit: 'Standard',
      description: '',
      reference: ''
    };
  }
  ouvrirModalAchat() {
    this.showAchatModal = true;
    this.nouvelAchatData = this.resetNouvelAchat();
  }
  fermerModal() {
    this.showAchatModal = false;
  }
  calculerFrais(montant: number): number {
    return Math.max(50, Math.floor(montant * 0.02));
  }
  confirmerAchat() {
    if (!this.nouvelAchatData.numeroTelephone || !this.nouvelAchatData.nomClient || !this.nouvelAchatData.prenomClient || !this.nouvelAchatData.operateur || this.nouvelAchatData.montantCredit <= 0) {
      this.toastr.error('Veuillez remplir tous les champs obligatoires.', 'Erreur de validation');
      return;
    }
    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      numeroTransaction: `CRD-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000000)}`,
      nomClient: this.nouvelAchatData.nomClient,
      prenomClient: this.nouvelAchatData.prenomClient,
      numeroTelephone: this.nouvelAchatData.numeroTelephone,
      operateur: this.nouvelAchatData.operateur,
      montantCredit: this.nouvelAchatData.montantCredit,
      fraisService: this.calculerFrais(this.nouvelAchatData.montantCredit),
      montantTotal: this.nouvelAchatData.montantCredit + this.calculerFrais(this.nouvelAchatData.montantCredit),
      typeCredit: this.nouvelAchatData.typeCredit,
      statut: 'En cours',
      date: new Date().toLocaleDateString(),
      heure: new Date().toLocaleTimeString(),
      description: this.nouvelAchatData.description,
      reference: this.nouvelAchatData.reference
    };
    this.transactions.push(newTransaction);
    this.filteredTransactions = [...this.transactions];
    this.updateStats();
    this.toastr.success('Achat de crédit effectué avec succès.', 'Succès');
    this.fermerModal();
  }
  voirDetails(transaction: Transaction) {
    this.toastr.info(`Détails de la transaction ${transaction.numeroTransaction}`, 'Informations');
  }
  annulerTransaction(transaction: Transaction) {
    transaction.statut = 'Annulé';
    this.toastr.warning(`Transaction ${transaction.numeroTransaction} annulée.`, 'Annulation');
    this.updateStats();
  }
  imprimerRecu(transaction: Transaction) {
    this.toastr.info(`Reçu pour la transaction ${transaction.numeroTransaction} prêt à être imprimé.`, 'Impression');
  }
  rafraichirTransactions() {
    this.filteredTransactions = [...this.transactions];
    this.toastr.info('Historique des transactions rafraîchi.', 'Rafraîchissement');
  }
  filterTransactions() {
    this.filteredTransactions = this.transactions.filter(transaction => {
      const matchesSearch = this.searchTerm ? 
        transaction.numeroTransaction.includes(this.searchTerm) || 
        `${transaction.prenomClient} ${transaction.nomClient}`.toLowerCase().includes(this.searchTerm.toLowerCase()) : true;
      const matchesOperateur = this.selectedOperateur ? transaction.operateur === this.selectedOperateur : true;
      const matchesStatut = this.selectedStatut ? transaction.statut === this.selectedStatut : true;
      return matchesSearch && matchesOperateur && matchesStatut;
    });
  }
  updateStats() {
    this.totalAchats = this.transactions.length;
    this.totalCredit = this.transactions.reduce((sum, t) => sum + t.montantCredit, 0);
    this.totalCommissions = this.transactions.reduce((sum, t) => sum + t.fraisService, 0);
    const today = new Date().toLocaleDateString();
    this.achatsAujourdhui = this.transactions.filter(t => t.date === today).length;
  }
}
