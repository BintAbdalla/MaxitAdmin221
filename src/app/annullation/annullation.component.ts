import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

interface DemandeAnnulation {
  id: string;
  numeroTransfert: string;
  expediteur: {
    nom: string;
    prenom: string;
    numeroCompte: string;
    telephone: string;
  };
  recepteur: {
    nom: string;
    prenom: string;
    numeroCompte: string;
    telephone: string;
    soldeDisponible: number;
  };
  montantTransfert: number;
  fraisTransfert: number;
  montantNet: number; // Montant - frais
  dateTransfert: string;
  dateDemande: string;
  motifAnnulation: string;
  statut: 'En attente' | 'Approuvée' | 'Rejetée';
  annulationPossible: boolean;
  commentaireValidation?: string;
}

@Component({
  selector: 'app-annulation-transfert',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container animate-fade-in">
      <!-- En-tête -->
      <div class="header-section mb-8">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div class="mb-4 lg:mb-0">
            <h1 class="text-4xl font-bold bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent mb-2">
             Demande d'Annulation de Transfert
            </h1>
            <p class="text-gray-600 text-lg">Gestion des demandes d'annulation de transfert</p>
          </div>
          <div class="flex items-center space-x-4">
            <div class="bg-white rounded-lg px-4 py-2 shadow-sm border">
              <span class="text-sm text-gray-500">Demandes en attente:</span>
              <span class="font-bold text-red-600 ml-2">{{ demandesEnAttente }}</span>
            </div>
            <div class="flex items-center space-x-2 text-sm text-gray-500">
              <i class="fas fa-clock"></i>
              <span>Dernière mise à jour: {{ lastUpdate }}</span>
            </div>
          </div>
        </div>
      </div>

   
      <!-- Filtres -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200/50 p-6 mb-6 animate-slide-up">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div class="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <div class="relative">
              <input 
                type="text" 
                [(ngModel)]="searchTerm"
                (input)="filterDemandes()"
                placeholder="Rechercher par numéro de transfert..." 
                class="pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 w-full sm:w-80">
              <i class="fas fa-search absolute left-3 top-3 text-gray-400"></i>
            </div>
            <select 
              [(ngModel)]="selectedStatut"
              (change)="filterDemandes()"
              class="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500">
              <option value="">Tous les statuts</option>
              <option value="En attente">En attente</option>
              <option value="Approuvée">Approuvée</option>
              <option value="Rejetée">Rejetée</option>
            </select>
            <select 
              [(ngModel)]="selectedDisponibilite"
              (change)="filterDemandes()"
              class="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500">
              <option value="">Toutes</option>
              <option value="possible">Annulation possible</option>
              <option value="impossible">Annulation impossible</option>
            </select>
          </div>
          <div class="text-sm text-gray-500">
            {{ filteredDemandes.length }} demande(s) affichée(s) sur {{ demandes.length }}
          </div>
        </div>
      </div>

      <!-- Liste des demandes -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200/50 overflow-hidden animate-slide-up">
        <div class="px-6 py-5 border-b border-gray-200/50 bg-gradient-to-r from-gray-50 to-white">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-bold text-gray-800">Demandes d'annulation de transfert</h3>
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
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Transfert</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Expéditeur</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Récepteur</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Montant</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Disponibilité</th>
                <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Statut</th>
                <th class="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-100">
              <tr *ngFor="let demande of filteredDemandes; let i = index" 
                  class="table-row hover:bg-gradient-to-r hover:from-red-50/50 hover:to-transparent transition-all duration-200"
                  [style.animation-delay]="(i * 0.05) + 's'">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div class="text-sm font-medium text-gray-900">{{ demande.numeroTransfert }}</div>
                    <div class="text-xs text-gray-500">{{ demande.dateTransfert }}</div>
                    <div class="text-xs text-gray-500">Demande: {{ demande.dateDemande }}</div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div>
                    <div class="text-sm font-medium text-gray-900">{{ demande.expediteur.prenom }} {{ demande.expediteur.nom }}</div>
                    <div class="text-xs text-gray-500">{{ demande.expediteur.numeroCompte }}</div>
                    <div class="text-xs text-gray-500">{{ demande.expediteur.telephone }}</div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div>
                    <div class="text-sm font-medium text-gray-900">{{ demande.recepteur.prenom }} {{ demande.recepteur.nom }}</div>
                    <div class="text-xs text-gray-500">{{ demande.recepteur.numeroCompte }}</div>
                    <div class="text-xs text-gray-500">Solde: {{ demande.recepteur.soldeDisponible | number:'1.0-0' }} FCFA</div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div class="text-sm font-bold text-gray-900">{{ demande.montantTransfert | number:'1.0-0' }} FCFA</div>
                    <div class="text-xs text-gray-500">Frais: {{ demande.fraisTransfert | number:'1.0-0' }} FCFA</div>
                    <div class="text-xs text-red-600 font-medium">Net: {{ demande.montantNet | number:'1.0-0' }} FCFA</div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full"
                        [ngClass]="{
                          'bg-green-100 text-green-800 border border-green-200': demande.annulationPossible,
                          'bg-red-100 text-red-800 border border-red-200': !demande.annulationPossible
                        }">
                    <i class="fas fa-circle text-xs mr-1" 
                       [ngClass]="{
                         'text-green-500': demande.annulationPossible,
                         'text-red-500': !demande.annulationPossible
                       }"></i>
                    {{ demande.annulationPossible ? 'Possible' : 'Impossible' }}
                  </span>
                  <div *ngIf="!demande.annulationPossible" class="text-xs text-red-600 mt-1">
                    Solde insuffisant
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="status-badge inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full"
                        [ngClass]="{
                          'bg-amber-100 text-amber-800 border border-amber-200': demande.statut === 'En attente',
                          'bg-green-100 text-green-800 border border-green-200': demande.statut === 'Approuvée',
                          'bg-red-100 text-red-800 border border-red-200': demande.statut === 'Rejetée'
                        }">
                    <i class="fas fa-circle text-xs mr-1" 
                       [ngClass]="{
                         'text-amber-500': demande.statut === 'En attente',
                         'text-green-500': demande.statut === 'Approuvée',
                         'text-red-500': demande.statut === 'Rejetée'
                       }"></i>
                    {{ demande.statut }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-center">
                  <div class="flex items-center justify-center space-x-2">
                    <!-- Voir détails -->
                    <button 
                      (click)="voirDetails(demande)"
                      class="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200"
                      title="Voir les détails">
                      <i class="fas fa-eye"></i>
                    </button>
                    
                    <!-- Actions selon le statut -->
                    <div *ngIf="demande.statut === 'En attente'">
                      <!-- Approuver (seulement si possible) -->
                      <button 
                        *ngIf="demande.annulationPossible"
                        (click)="approuverDemande(demande)"
                        class="text-green-600 hover:text-green-900 p-2 rounded-lg hover:bg-green-50 transition-all duration-200"
                        title="Approuver l'annulation">
                        <i class="fas fa-check"></i>
                      </button>
                      
                      <!-- Rejeter -->
                      <button 
                        (click)="rejeterDemande(demande)"
                        class="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-all duration-200"
                        title="Rejeter la demande">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                    
                    <!-- Historique -->
                    <button 
                      (click)="voirHistorique(demande)"
                      class="text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-50 transition-all duration-200"
                      title="Voir l'historique">
                      <i class="fas fa-history"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal de confirmation d'approbation -->
    <div *ngIf="showApprovalModal" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4 animate-scale-up">
        <div class="text-center mb-6">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
            <i class="fas fa-check text-green-600 text-2xl"></i>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">
            Approuver l'annulation
          </h3>
          <p class="text-gray-600 mb-4">
            Confirmer l'annulation du transfert <strong>{{ selectedDemande?.numeroTransfert }}</strong> ?
          </p>
          <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm">
            <p class="text-yellow-800">
              <strong>Montant à retourner:</strong> {{ selectedDemande?.montantNet | number:'1.0-0' }} FCFA<br>
              <span class="text-xs">(Montant initial - frais de transfert)</span>
            </p>
          </div>
        </div>
        
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-2">Commentaire (optionnel)</label>
          <textarea 
            [(ngModel)]="commentaireValidation" 
            rows="3"
            placeholder="Ajouter un commentaire..."
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500">
          </textarea>
        </div>
        
        <div class="flex space-x-4">
          <button 
            (click)="annulerAction()"
            class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            Annuler
          </button>
          <button 
            (click)="confirmerApprobation()"
            class="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-200">
            Approuver
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de rejet -->
    <div *ngIf="showRejectionModal" 
         class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4 animate-scale-up">
        <div class="text-center mb-6">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <i class="fas fa-times text-red-600 text-2xl"></i>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">
            Rejeter la demande
          </h3>
          <p class="text-gray-600">
            Rejeter la demande d'annulation du transfert <strong>{{ selectedDemande?.numeroTransfert }}</strong> ?
          </p>
        </div>
        
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-2">Motif du rejet *</label>
          <select 
            [(ngModel)]="motifRejet" 
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500 mb-3">
            <option value="">Sélectionner un motif</option>
            <option value="Solde insuffisant">Solde insuffisant du récepteur</option>
            <option value="Délai dépassé">Délai de demande dépassé</option>
            <option value="Transfert déjà utilisé">Fonds déjà utilisés par le récepteur</option>
            <option value="Documentation manquante">Documentation insuffisante</option>
            <option value="Autre">Autre</option>
          </select>
          <textarea 
            [(ngModel)]="commentaireValidation" 
            rows="3"
            placeholder="Commentaire détaillé..."
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20 focus:border-red-500">
          </textarea>
        </div>
        
        <div class="flex space-x-4">
          <button 
            (click)="annulerAction()"
            class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            Annuler
          </button>
          <button 
            (click)="confirmerRejet()"
            class="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200">
            Rejeter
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
export class AnnullationComponent implements OnInit {

  constructor(private toastr: ToastrService) {}
  
  lastUpdate = '';
  searchTerm = '';
  selectedStatut = '';
  selectedDisponibilite = '';
  showApprovalModal = false;
  showRejectionModal = false;
  selectedDemande: DemandeAnnulation | null = null;
  commentaireValidation = '';
  motifRejet = '';

  // Statistiques
  totalDemandes = 15;
  demandesEnAttente = 8;
  demandesApprouvees = 5;
  demandesRejetees = 2;

  demandes: DemandeAnnulation[] = [
    {
      id: 'ANN001',
      numeroTransfert: 'TRF-2025-001234',
      expediteur: {
        nom: 'DIALLO',
        prenom: 'Mamadou',
        numeroCompte: '0001-234567-89',
        telephone: '+221 77 123 45 67'
      },
      recepteur: {
        nom: 'FALL',
        prenom: 'Awa',
        numeroCompte: '0002-345678-90',
        telephone: '+221 76 234 56 78',
        soldeDisponible: 850000
      },
      montantTransfert: 100000,
      fraisTransfert: 2500,
      montantNet: 97500,
      dateTransfert: '01/08/2025',
      dateDemande: '05/08/2025',
      motifAnnulation: 'Erreur de bénéficiaire',
      statut: 'En attente',
      annulationPossible: true
    },
    {
      id: 'ANN002',
      numeroTransfert: 'TRF-2025-001235',
      expediteur: {
        nom: 'NDIAYE',
        prenom: 'Ousmane',
        numeroCompte: '0003-456789-01',
        telephone: '+221 78 345 67 89'
      },
      recepteur: {
        nom: 'SARR',
        prenom: 'Fatou',
        numeroCompte: '0004-567890-12',
        telephone: '+221 77 456 78 90',
        soldeDisponible: 50000
      },
      montantTransfert: 200000,
      fraisTransfert: 4000,
      montantNet: 196000,
      dateTransfert: '02/08/2025',
      dateDemande: '05/08/2025',
      motifAnnulation: 'Transaction frauduleuse',
      statut: 'En attente',
      annulationPossible: false // Solde insuffisant
    },
    {
      id: 'ANN003',
      numeroTransfert: 'TRF-2025-001236',
      expediteur: {
        nom: 'KANE',
        prenom: 'Moussa',
        numeroCompte: '0005-678901-23',
        telephone: '+221 76 567 89 01'
      },
      recepteur: {
        nom: 'BA',
        prenom: 'Aminata',
        numeroCompte: '0006-789012-34',
        telephone: '+221 77 678 90 12',
        soldeDisponible: 750000
      },
      montantTransfert: 150000,
      fraisTransfert: 3000,
      montantNet: 147000,
      dateTransfert: '30/07/2025',
      dateDemande: '04/08/2025',
      motifAnnulation: 'Annulation demandée par le client',
      statut: 'Approuvée',
      annulationPossible: true,
      commentaireValidation: 'Annulation approuvée - Fonds retournés avec succès'
    },
    {
      id: 'ANN004',
      numeroTransfert: 'TRF-2025-001237',
      expediteur: {
        nom: 'SECK',
        prenom: 'Ibrahima',
        numeroCompte: '0007-890123-45',
        telephone: '+221 78 789 01 23'
      },
      recepteur: {
        nom: 'DIOUF',
        prenom: 'Mariama',
        numeroCompte: '0008-901234-56',
        telephone: '+221 76 890 12 34',
        soldeDisponible: 25000
      },
      montantTransfert: 300000,
      fraisTransfert: 6000,
      montantNet: 294000,
      dateTransfert: '28/07/2025',
      dateDemande: '03/08/2025',
      motifAnnulation: 'Erreur de montant',
      statut: 'Rejetée',
      annulationPossible: false,
      commentaireValidation: 'Solde insuffisant pour le remboursement'
    },
    {
      id: 'ANN005',
      numeroTransfert: 'TRF-2025-001238',
      expediteur: {
        nom: 'THIAM',
        prenom: 'Abdou',
        numeroCompte: '0009-012345-67',
        telephone: '+221 77 901 23 45'
      },
      recepteur: {
        nom: 'GUEYE',
        prenom: 'Astou',
        numeroCompte: '0010-123456-78',
        telephone: '+221 78 012 34 56',
        soldeDisponible: 420000
      },
      montantTransfert: 80000,
      fraisTransfert: 2000,
      montantNet: 78000,
      dateTransfert: '04/08/2025',
      dateDemande: '06/08/2025',
      motifAnnulation: 'Changement d\'avis du client',
      statut: 'En attente',
      annulationPossible: true
    }
  ];

  filteredDemandes: DemandeAnnulation[] = [];

  ngOnInit() {
    this.updateLastUpdateTime();
    this.filteredDemandes = [...this.demandes];
    this.calculateStats();
    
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

  private calculateStats() {
    this.totalDemandes = this.demandes.length;
    this.demandesEnAttente = this.demandes.filter(d => d.statut === 'En attente').length;
    this.demandesApprouvees = this.demandes.filter(d => d.statut === 'Approuvée').length;
    this.demandesRejetees = this.demandes.filter(d => d.statut === 'Rejetée').length;
  }

  filterDemandes() {
    this.filteredDemandes = this.demandes.filter(demande => {
      const matchSearch = !this.searchTerm || 
        demande.numeroTransfert.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        demande.expediteur.nom.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        demande.expediteur.prenom.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        demande.recepteur.nom.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        demande.recepteur.prenom.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchStatut = !this.selectedStatut || demande.statut === this.selectedStatut;
      
      const matchDisponibilite = !this.selectedDisponibilite || 
        (this.selectedDisponibilite === 'possible' && demande.annulationPossible) ||
        (this.selectedDisponibilite === 'impossible' && !demande.annulationPossible);
      
      return matchSearch && matchStatut && matchDisponibilite;
    });
  }

  voirDetails(demande: DemandeAnnulation) {
    // Logique pour afficher les détails complets de la demande
    console.log('Voir détails:', demande);
    this.toastr.info(`Affichage des détails de la demande ${demande.numeroTransfert}`, 'Détails');
  }

  voirHistorique(demande: DemandeAnnulation) {
    // Logique pour afficher l'historique de la demande
    console.log('Voir historique:', demande);
    this.toastr.info(`Historique de la demande ${demande.numeroTransfert}`, 'Historique');
  }

  approuverDemande(demande: DemandeAnnulation) {
    if (!demande.annulationPossible) {
      this.toastr.warning('Cette annulation n\'est pas possible - solde insuffisant', 'Annulation impossible');
      return;
    }
    
    this.selectedDemande = demande;
    this.commentaireValidation = '';
    this.showApprovalModal = true;
  }

  rejeterDemande(demande: DemandeAnnulation) {
    this.selectedDemande = demande;
    this.commentaireValidation = '';
    this.motifRejet = demande.annulationPossible ? '' : 'Solde insuffisant';
    this.showRejectionModal = true;
  }

  confirmerApprobation() {
    if (!this.selectedDemande) return;

    // Vérifier une dernière fois la disponibilité des fonds
    if (this.selectedDemande.recepteur.soldeDisponible < this.selectedDemande.montantNet) {
      this.toastr.error('Solde insuffisant pour effectuer le remboursement', 'Échec');
      this.annulerAction();
      return;
    }

    // Mettre à jour le statut et traiter l'annulation
    this.selectedDemande.statut = 'Approuvée';
    this.selectedDemande.commentaireValidation = this.commentaireValidation || 'Annulation approuvée';
    
    // Déduire le montant du compte du récepteur
    this.selectedDemande.recepteur.soldeDisponible -= this.selectedDemande.montantNet;

    // Mettre à jour les statistiques
    this.calculateStats();

    this.toastr.success(
      `L'annulation a été approuvée. Montant de ${this.selectedDemande.montantNet.toLocaleString()} FCFA retourné à l'expéditeur (frais déduits).`,
      'Annulation approuvée'
    );

    this.annulerAction();
  }

  confirmerRejet() {
    if (!this.selectedDemande || !this.motifRejet) {
      this.toastr.warning('Veuillez sélectionner un motif de rejet', 'Motif requis');
      return;
    }

    // Mettre à jour le statut
    this.selectedDemande.statut = 'Rejetée';
    this.selectedDemande.commentaireValidation = `${this.motifRejet}${this.commentaireValidation ? ' - ' + this.commentaireValidation : ''}`;

    // Mettre à jour les statistiques
    this.calculateStats();

    this.toastr.success(
      `La demande d'annulation a été rejetée pour le motif: ${this.motifRejet}`,
      'Demande rejetée'
    );

    this.annulerAction();
  }

  annulerAction() {
    this.showApprovalModal = false;
    this.showRejectionModal = false;
    this.selectedDemande = null;
    this.commentaireValidation = '';
    this.motifRejet = '';
  }
}