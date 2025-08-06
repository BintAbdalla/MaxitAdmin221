import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

interface Transaction {
  id: string;
  numeroTransaction: string;
  nomExpediteur: string;
  prenomExpediteur: string;
  nomDestinataire: string;
  prenomDestinataire: string;
  numeroCompteExpediteur: string;
  numeroCompteDestinataire: string;
  montant: number;
  frais: number;
  montantTotal: number;
  typeTransaction: 'Dépôt' | 'Retrait' | 'Transfert';
  statut: 'En cours' | 'Complétée' | 'Échouée' | 'Annulée';
  date: string;
  heure: string;
  description?: string;
  reference?: string;
}

interface NouvelleTransaction {
  numeroCompte: string;
  nomClient: string;
  prenomClient: string;
  telephone: string;
  montant: number;
  description: string;
  reference: string;
}

@Component({
  selector: 'app-transaction',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container animate-fade-in">
      <!-- En-tête -->
      <div class="header-section mb-8">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div class="mb-4 lg:mb-0">
            <h1 class="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-2">
              Gestion des Transactions
            </h1>
            <p class="text-gray-600 text-lg">Dépôts, retraits et suivi des transactions</p>
          </div>
          <div class="flex items-center space-x-4">
            <!-- Boutons d'action principaux -->
            <button 
              (click)="ouvrirModalDepot()"
              class="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-all duration-200 shadow-lg hover:shadow-xl">
              <i class="fas fa-plus-circle"></i>
              <span>Nouveau Dépôt</span>
            </button>
            <button 
              (click)="ouvrirModalRetrait()"
              class="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-all duration-200 shadow-lg hover:shadow-xl">
              <i class="fas fa-minus-circle"></i>
              <span>Nouveau Retrait</span>
            </button>
            <div class="flex items-center space-x-2 text-sm text-gray-500">
              <i class="fas fa-clock"></i>
              <span>{{ lastUpdate }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Statistiques -->
     
      <!-- Filtres et recherche -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200/50 p-6 mb-6 animate-slide-up">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div class="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <div class="relative">
              <input 
                type="text" 
                [(ngModel)]="searchTerm"
                (input)="filterTransactions()"
                placeholder="Rechercher une transaction..." 
                class="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 w-full sm:w-80">
              <i class="fas fa-search absolute left-3 top-3 text-gray-400"></i>
            </div>
            <select 
              [(ngModel)]="selectedType"
              (change)="filterTransactions()"
              class="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
              <option value="">Tous les types</option>
              <option value="Dépôt">Dépôt</option>
              <option value="Retrait">Retrait</option>
              <option value="Transfert">Transfert</option>
            </select>
            <select 
              [(ngModel)]="selectedStatut"
              (change)="filterTransactions()"
              class="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
              <option value="">Tous les statuts</option>
              <option value="En cours">En cours</option>
              <option value="Complétée">Complétée</option>
              <option value="Échouée">Échouée</option>
              <option value="Annulée">Annulée</option>
            </select>
          </div>
          <div class="text-sm text-gray-500">
            {{ filteredTransactions.length }} transaction(s) affichée(s) sur {{ transactions.length }}
          </div>
        </div>
      </div>

      <!-- Liste des transactions -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200/50 overflow-hidden animate-slide-up">
        <div class="px-6 py-5 border-b border-gray-200/50 bg-gradient-to-r from-gray-50 to-white">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-bold text-gray-800">Historique des transactions</h3>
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
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Montant</th>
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
                      {{ transaction.prenomExpediteur }} {{ transaction.nomExpediteur }}
                    </div>
                    <div class="text-xs text-gray-500">{{ transaction.numeroCompteExpediteur }}</div>
                    <div *ngIf="transaction.typeTransaction === 'Transfert'" class="text-xs text-gray-500">
                      → {{ transaction.prenomDestinataire }} {{ transaction.nomDestinataire }}
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-3 py-1 text-xs font-medium rounded-full"
                        [ngClass]="{
                          'bg-green-100 text-green-800 border border-green-200': transaction.typeTransaction === 'Dépôt',
                          'bg-red-100 text-red-800 border border-red-200': transaction.typeTransaction === 'Retrait',
                          'bg-blue-100 text-blue-800 border border-blue-200': transaction.typeTransaction === 'Transfert'
                        }">
                    <i class="fas fa-circle text-xs mr-1"
                       [ngClass]="{
                         'text-green-500': transaction.typeTransaction === 'Dépôt',
                         'text-red-500': transaction.typeTransaction === 'Retrait',
                         'text-blue-500': transaction.typeTransaction === 'Transfert'
                       }"></i>
                    {{ transaction.typeTransaction }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-bold text-gray-900">
                    {{ transaction.montant | number:'1.0-0' }} FCFA
                  </div>
                  <div *ngIf="transaction.frais > 0" class="text-xs text-gray-500">
                    Frais: {{ transaction.frais | number:'1.0-0' }} FCFA
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="status-badge inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full"
                        [ngClass]="{
                          'bg-yellow-100 text-yellow-800 border border-yellow-200': transaction.statut === 'En cours',
                          'bg-green-100 text-green-800 border border-green-200': transaction.statut === 'Complétée',
                          'bg-red-100 text-red-800 border border-red-200': transaction.statut === 'Échouée',
                          'bg-gray-100 text-gray-800 border border-gray-200': transaction.statut === 'Annulée'
                        }">
                    <i class="fas fa-circle text-xs mr-1"
                       [ngClass]="{
                         'text-yellow-500': transaction.statut === 'En cours',
                         'text-green-500': transaction.statut === 'Complétée',
                         'text-red-500': transaction.statut === 'Échouée',
                         'text-gray-500': transaction.statut === 'Annulée'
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

    <!-- Modal de Dépôt -->
    <div *ngIf="showDepotModal" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4 animate-scale-up">
        <div class="text-center mb-6">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
            <i class="fas fa-plus-circle text-green-600 text-2xl"></i>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">
            Nouveau Dépôt
          </h3>
          <p class="text-gray-600 text-sm">
            Effectuer un dépôt sur un compte client
          </p>
        </div>
        
        <form (ngSubmit)="confirmerDepot()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Numéro de compte *</label>
            <input 
              type="text" 
              [(ngModel)]="nouvelleTransactionData.numeroCompte"
              name="numeroCompte"
              placeholder="0001-234567-89"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
              <input 
                type="text" 
                [(ngModel)]="nouvelleTransactionData.nomClient"
                name="nomClient"
                placeholder="Nom du client"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Prénom *</label>
              <input 
                type="text" 
                [(ngModel)]="nouvelleTransactionData.prenomClient"
                name="prenomClient"
                placeholder="Prénom du client"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
            <input 
              type="tel" 
              [(ngModel)]="nouvelleTransactionData.telephone"
              name="telephone"
              placeholder="+221 77 123 45 67"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Montant *</label>
            <div class="relative">
              <input 
                type="number" 
                [(ngModel)]="nouvelleTransactionData.montant"
                name="montant"
                min="1"
                placeholder="0"
                class="w-full px-3 py-2.5 pr-16 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
              <span class="absolute right-3 top-2.5 text-gray-500 text-sm">FCFA</span>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <input 
              type="text" 
              [(ngModel)]="nouvelleTransactionData.description"
              name="description"
              placeholder="Description de la transaction"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Référence</label>
            <input 
              type="text" 
              [(ngModel)]="nouvelleTransactionData.reference"
              name="reference"
              placeholder="Référence externe (optionnel)"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
          </div>
          
          <div class="flex space-x-4 pt-4">
            <button 
              type="button"
              (click)="fermerModales()"
              class="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">
              Annuler
            </button>
            <button 
              type="submit"
              class="flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-200">
              Confirmer Dépôt
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal de Retrait -->
    <div *ngIf="showRetraitModal" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4 animate-scale-up">
        <div class="text-center mb-6">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <i class="fas fa-minus-circle text-red-600 text-2xl"></i>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">
            Nouveau Retrait
          </h3>
          <p class="text-gray-600 text-sm">
            Effectuer un retrait sur un compte client
          </p>
        </div>
        
        <form (ngSubmit)="confirmerRetrait()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Numéro de compte *</label>
            <input 
              type="text" 
              [(ngModel)]="nouvelleTransactionData.numeroCompte"
              name="numeroCompte"
              placeholder="0001-234567-89"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500">
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
              <input 
                type="text" 
                [(ngModel)]="nouvelleTransactionData.nomClient"
                name="nomClient"
                placeholder="Nom du client"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Prénom *</label>
              <input 
                type="text" 
                [(ngModel)]="nouvelleTransactionData.prenomClient"
                name="prenomClient"
                placeholder="Prénom du client"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500">
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
            <input 
              type="tel" 
              [(ngModel)]="nouvelleTransactionData.telephone"
              name="telephone"
              placeholder="+221 77 123 45 67"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Montant *</label>
            <div class="relative">
              <input 
                type="number" 
                [(ngModel)]="nouvelleTransactionData.montant"
                name="montant"
                min="1"
                placeholder="0"
                class="w-full px-3 py-2.5 pr-16 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500">
              <span class="absolute right-3 top-2.5 text-gray-500 text-sm">FCFA</span>
            </div>
          </div>
          
          <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div class="flex items-start">
              <i class="fas fa-exclamation-triangle text-yellow-600 mt-0.5 mr-2"></i>
              <div class="text-sm text-yellow-800">
                <p class="font-medium">Vérification requise</p>
                <p class="text-xs mt-1">Assurez-vous que le solde du compte est suffisant avant de confirmer le retrait.</p>
              </div>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <input 
              type="text" 
              [(ngModel)]="nouvelleTransactionData.description"
              name="description"
              placeholder="Description de la transaction"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Référence</label>
            <input 
              type="text" 
              [(ngModel)]="nouvelleTransactionData.reference"
              name="reference"
              placeholder="Référence externe (optionnel)"
              class="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500">
          </div>
          
          <div class="flex space-x-4 pt-4">
            <button 
              type="button"
              (click)="fermerModales()"
              class="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">
              Annuler
            </button>
            <button 
              type="submit"
              class="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200">
              Confirmer Retrait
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
export class TransactionComponent implements OnInit {

  constructor(private toastr: ToastrService) {}

  lastUpdate = '';
  searchTerm = '';
  selectedType = '';
  selectedStatut = '';
  showDepotModal = false;
  showRetraitModal = false;

  // Statistiques
  totalTransactions = 0;
  totalDepots = 0;
  totalRetraits = 0;
  transactionsAujourdhui = 0;

  // Données pour nouvelle transaction
  nouvelleTransactionData: NouvelleTransaction = this.resetNouvelleTransaction();

  transactions: Transaction[] = [
    {
      id: crypto.randomUUID(),
      numeroTransaction: 'TXN-2025-001001',
      nomExpediteur: 'DIALLO',
      prenomExpediteur: 'Mamadou',
      nomDestinataire: '',
      prenomDestinataire: '',
      numeroCompteExpediteur: '0001-234567-89',
      numeroCompteDestinataire: '',
      montant: 50000,
      frais: 0,
      montantTotal: 50000,
      typeTransaction: 'Dépôt',
      statut: 'Complétée',
      date: '06/08/2025',
      heure: '09:15',
      description: 'Dépôt initial',
      reference: 'DEP-001'
    },
    {
      id: crypto.randomUUID(),
      numeroTransaction: 'TXN-2025-001002',
      nomExpediteur: 'FALL',
      prenomExpediteur: 'Awa',
      nomDestinataire: '',
      prenomDestinataire: '',
      numeroCompteExpediteur: '0002-345678-90',
      numeroCompteDestinataire: '',
      montant: 25000,
      frais: 500,
      montantTotal: 25500,
      typeTransaction: 'Retrait',
      statut: 'Complétée',
      date: '06/08/2025',
      heure: '10:30',
      description: 'Retrait espèces',
      reference: 'RET-001'
    },
    {
      id: crypto.randomUUID(),
      numeroTransaction: 'TXN-2025-001003',
      nomExpediteur: 'NDIAYE',
      prenomExpediteur: 'Ousmane',
      nomDestinataire: 'SARR',
      prenomDestinataire: 'Fatou',
      numeroCompteExpediteur: '0003-456789-01',
      numeroCompteDestinataire: '0004-567890-12',
      montant: 100000,
      frais: 2500,
      montantTotal: 102500,
      typeTransaction: 'Transfert',
      statut: 'En cours',
      date: '06/08/2025',
      heure: '11:45',
      description: 'Transfert familial'
    },
    {
      id: crypto.randomUUID(),
      numeroTransaction: 'TXN-2025-001004',
      nomExpediteur: 'KANE',
      prenomExpediteur: 'Moussa',
      nomDestinataire: '',
      prenomDestinataire: '',
      numeroCompteExpediteur: '0005-678901-23',
      numeroCompteDestinataire: '',
      montant: 75000,
      frais: 0,
      montantTotal: 75000,
      typeTransaction: 'Dépôt',
      statut: 'Complétée',
      date: '05/08/2025',
      heure: '14:20',
      description: 'Dépôt salaire'
    }
  ];

  filteredTransactions: Transaction[] = [];

  ngOnInit() {
    this.updateLastUpdateTime();
    this.filteredTransactions = [...this.transactions];
    this.calculerStatistiques();
    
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

  private calculerStatistiques() {
    this.totalTransactions = this.transactions.length;
    
    const today= new Date().toLocaleDateString('fr-FR');
    this.transactionsAujourdhui = this.transactions.filter(t => t.date === today).length;
    
    this.totalDepots = this.transactions
      .filter(t => t.typeTransaction === 'Dépôt' && t.statut === 'Complétée')
      .reduce((sum, t) => sum + t.montant, 0);
    
    this.totalRetraits = this.transactions
      .filter(t => t.typeTransaction === 'Retrait' && t.statut === 'Complétée')
      .reduce((sum, t) => sum + t.montant, 0);
  }

  filterTransactions() {
    this.filteredTransactions = this.transactions.filter(transaction => {
      const matchSearch = !this.searchTerm || 
        transaction.numeroTransaction.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        transaction.nomExpediteur.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        transaction.prenomExpediteur.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        transaction.nomDestinataire.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        transaction.numeroCompteExpediteur.includes(this.searchTerm);
      
      const matchType = !this.selectedType || transaction.typeTransaction === this.selectedType;
      const matchStatut = !this.selectedStatut || transaction.statut === this.selectedStatut;
      
      return matchSearch && matchType && matchStatut;
    });
  }

  rafraichirTransactions() {
    this.calculerStatistiques();
    this.filterTransactions();
    this.toastr.info('Liste des transactions mise à jour', 'Actualisation');
  }

  ouvrirModalDepot() {
    this.nouvelleTransactionData = this.resetNouvelleTransaction();
    this.showDepotModal = true;
  }

  ouvrirModalRetrait() {
    this.nouvelleTransactionData = this.resetNouvelleTransaction();
    this.showRetraitModal = true;
  }

  fermerModales() {
    this.showDepotModal = false;
    this.showRetraitModal = false;
    this.nouvelleTransactionData = this.resetNouvelleTransaction();
  }

  confirmerDepot() {
    if (this.validerFormulaire()) {
      const nouvelleTransaction: Transaction = {
        id: crypto.randomUUID(),
        numeroTransaction: this.genererNumeroTransaction('DEP'),
        nomExpediteur: this.nouvelleTransactionData.nomClient,
        prenomExpediteur: this.nouvelleTransactionData.prenomClient,
        nomDestinataire: '',
        prenomDestinataire: '',
        numeroCompteExpediteur: this.nouvelleTransactionData.numeroCompte,
        numeroCompteDestinataire: '',
        montant: this.nouvelleTransactionData.montant,
        frais: 0,
        montantTotal: this.nouvelleTransactionData.montant,
        typeTransaction: 'Dépôt',
        statut: 'Complétée',
        date: new Date().toLocaleDateString('fr-FR'),
        heure: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        description: this.nouvelleTransactionData.description || 'Dépôt en espèces',
        reference: this.nouvelleTransactionData.reference || this.genererReference('DEP')
      };

      this.transactions.unshift(nouvelleTransaction);
      this.calculerStatistiques();
      this.filterTransactions();
      
      this.toastr.success(
        `Dépôt de ${nouvelleTransaction.montant.toLocaleString()} FCFA effectué avec succès`,
        'Dépôt réalisé'
      );
      
      this.fermerModales();
    }
  }

  confirmerRetrait() {
    if (this.validerFormulaire()) {
      // Simuler la vérification du solde
      const fraisRetrait = this.calculerFraisRetrait(this.nouvelleTransactionData.montant);
      
      const nouvelleTransaction: Transaction = {
        id: crypto.randomUUID(),
        numeroTransaction: this.genererNumeroTransaction('RET'),
        nomExpediteur: this.nouvelleTransactionData.nomClient,
        prenomExpediteur: this.nouvelleTransactionData.prenomClient,
        nomDestinataire: '',
        prenomDestinataire: '',
        numeroCompteExpediteur: this.nouvelleTransactionData.numeroCompte,
        numeroCompteDestinataire: '',
        montant: this.nouvelleTransactionData.montant,
        frais: fraisRetrait,
        montantTotal: this.nouvelleTransactionData.montant + fraisRetrait,
        typeTransaction: 'Retrait',
        statut: 'Complétée',
        date: new Date().toLocaleDateString('fr-FR'),
        heure: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        description: this.nouvelleTransactionData.description || 'Retrait en espèces',
        reference: this.nouvelleTransactionData.reference || this.genererReference('RET')
      };

      this.transactions.unshift(nouvelleTransaction);
      this.calculerStatistiques();
      this.filterTransactions();
      
      this.toastr.success(
        `Retrait de ${nouvelleTransaction.montant.toLocaleString()} FCFA effectué (frais: ${fraisRetrait} FCFA)`,
        'Retrait réalisé'
      );
      
      this.fermerModales();
    }
  }

  private validerFormulaire(): boolean {
    const data = this.nouvelleTransactionData;
    
    if (!data.numeroCompte || !data.nomClient || !data.prenomClient || !data.montant || data.montant <= 0) {
      this.toastr.warning('Veuillez remplir tous les champs obligatoires', 'Formulaire incomplet');
      return false;
    }
    
    if (data.montant > 1000000) {
      this.toastr.warning('Le montant ne peut pas dépasser 1 000 000 FCFA', 'Montant invalide');
      return false;
    }
    
    return true;
  }

  private calculerFraisRetrait(montant: number): number {
    if (montant <= 10000) return 200;
    if (montant <= 50000) return 500;
    if (montant <= 100000) return 1000;
    return Math.floor(montant * 0.015); // 1.5%
  }

  private genererNumeroTransaction(prefix: string): string {
    const date = new Date();
    const year = date.getFullYear();
    const numero = Math.floor(Math.random() * 999999) + 1;
    return `TXN-${year}-${prefix}${numero.toString().padStart(6, '0')}`;
  }

  private genererReference(prefix: string): string {
    const numero = Math.floor(Math.random() * 9999) + 1;
    return `${prefix}-${numero.toString().padStart(4, '0')}`;
  }

  private resetNouvelleTransaction(): NouvelleTransaction {
    return {
      numeroCompte: '',
      nomClient: '',
      prenomClient: '',
      telephone: '',
      montant: 0,
      description: '',
      reference: ''
    };
  }

  voirDetails(transaction: Transaction) {
    console.log('Voir détails:', transaction);
    this.toastr.info(`Détails de la transaction ${transaction.numeroTransaction}`, 'Détails');
  }

  annulerTransaction(transaction: Transaction) {
    if (transaction.statut === 'En cours') {
      transaction.statut = 'Annulée';
      this.calculerStatistiques();
      this.toastr.success(`Transaction ${transaction.numeroTransaction} annulée`, 'Transaction annulée');
    }
  }

  imprimerRecu(transaction: Transaction) {
    console.log('Imprimer reçu:', transaction);
    this.toastr.info(`Impression du reçu pour ${transaction.numeroTransaction}`, 'Impression');
  }
}