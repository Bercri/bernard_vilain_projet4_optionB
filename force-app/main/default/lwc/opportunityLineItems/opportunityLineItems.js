/**
 * ========================================
 * COMPOSANT LWC : opportunityLineItems
 * ========================================
 * 
 * OBJECTIF : Afficher et gérer les produits d'une opportunité dans un tableau interactif
 * 
 * FONCTIONNALITÉS PRINCIPALES :
 * 1. Afficher la liste des produits d'une opportunité
 * 2. Permettre la suppression de produits (tous les profils)
 * 3. Permettre la visualisation des détails produit (System Administrator seulement)
 * 4. Détecter et signaler les problèmes de stock
 * 5. Gérer les permissions selon le profil utilisateur
 * 
 * TECHNOLOGIES UTILISÉES :
 * - Lightning Web Component (LWC) : Framework JavaScript de Salesforce
 * - Apex : Appels serveur pour récupérer/modifier les données
 * - Custom Labels : Internationalisation des textes
 * - SLDS : Design System de Salesforce pour le style
 * 
 * ========================================
 */

// ========================================
// IMPORTS DES MODULES LIGHTNING
// ========================================

// Import des classes de base de LWC
import { LightningElement, api, track, wire } from 'lwc';
// LightningElement : classe de base pour tous les composants LWC
// @api : permet d'exposer des propriétés publiques
// @track : permet de suivre les changements de propriétés pour la réactivité
// @wire : permet de connecter des données de manière réactive (non utilisé ici)

// Import du service de notification toast
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
// ShowToastEvent : événement pour afficher des messages de notification à l'utilisateur

// Import du service de navigation
import { NavigationMixin } from 'lightning/navigation';
// NavigationMixin : mixin qui ajoute des capacités de navigation au composant

// ========================================
// IMPORTS DES MÉTHODES APEX
// ========================================

// Import des méthodes du contrôleur Apex
import getOpportunityLineItems from '@salesforce/apex/OpportunityLineItemController.getOpportunityLineItems';
// getOpportunityLineItems : récupère la liste des produits d'une opportunité

import deleteOpportunityLineItem from '@salesforce/apex/OpportunityLineItemController.deleteOpportunityLineItem';
// deleteOpportunityLineItem : supprime une ligne de produit d'opportunité

import updateProductStock from '@salesforce/apex/OpportunityLineItemController.updateProductStock';
// updateProductStock : met à jour le stock d'un produit

import getUserProfile from '@salesforce/apex/OpportunityLineItemController.getUserProfile';
// getUserProfile : récupère le profil de l'utilisateur connecté

// ========================================
// IMPORTS DES LABELS PERSONNALISÉS
// ========================================

// Import des labels pour l'internationalisation
// Ces labels sont définis dans CustomLabels.labels-meta.xml
import PRODUCT_NAME from '@salesforce/label/c.ProductName';
import QUANTITY from '@salesforce/label/c.Quantity';
import UNIT_PRICE from '@salesforce/label/c.UnitPrice';
import TOTAL_PRICE from '@salesforce/label/c.TotalPrice';
import QUANTITY_IN_STOCK from '@salesforce/label/c.QuantityInStock';
import DELETE from '@salesforce/label/c.Delete';
import SEE_PRODUCT from '@salesforce/label/c.SeeProduct';
import UPDATE_STOCK from '@salesforce/label/c.UpdateStock';
import NEW_STOCK_QUANTITY from '@salesforce/label/c.NewStockQuantity';
import STOCK_UPDATED_SUCCESS from '@salesforce/label/c.StockUpdatedSuccess';
import NO_PRODUCTS_MESSAGE from '@salesforce/label/c.NoProductsMessage';
import QUANTITY_ERROR from '@salesforce/label/c.QuantityError';
import OPPORTUNITY_PRODUCTS from '@salesforce/label/c.OpportunityProducts';

// ========================================
// DÉFINITION DE LA CLASSE PRINCIPALE
// ========================================

/**
 * Classe principale du composant LWC
 * 
 * Hérite de NavigationMixin(LightningElement) pour avoir accès aux capacités de navigation
 * NavigationMixin : permet de naviguer vers d'autres pages Salesforce
 * LightningElement : classe de base pour tous les composants LWC
 */
export default class OpportunityLineItems extends NavigationMixin(LightningElement) {
    
    // ========================================
    // PROPRIÉTÉS PUBLIQUES (@api)
    // ========================================
    
    /**
     * ID de l'opportunité courante
     * 
     * @api : Cette propriété est publique et peut être définie depuis l'extérieur du composant
     * Elle est automatiquement remplie par Salesforce quand le composant est placé sur une page d'opportunité
     * 
     * Type : String
     * Exemple : "0061234567890ABC"
     */
    @api recordId; // ID de l'opportunité
    
    // ========================================
    // PROPRIÉTÉS RÉACTIVES (@track)
    // ========================================
    
    /**
     * Liste des produits de l'opportunité
     * 
     * @track : Les changements de cette propriété déclenchent automatiquement la mise à jour de l'interface
     * 
     * Type : Array d'objets OpportunityLineItem
     * Structure : [
     *   {
     *     Id: "00k1234567890ABC",
     *     Product2: { Name: "Tesla Model S", QuantityInStock__c: 50 },
     *     UnitPrice: 25000,
     *     TotalPrice: 125000,
     *     Quantity: 5,
     *     hasQuantityError: false,
     *     rowClass: "slds-hint-parent",
     *     quantityClass: "slds-truncate"
     *   }
     * ]
     */
    @track lineItems = [];
    
    /**
     * Profil de l'utilisateur connecté
     * 
     * @track : Les changements déclenchent la mise à jour des boutons affichés
     * 
     * Type : String
     * Valeurs possibles : "System Administrator", "Commercial", etc.
     */
    @track userProfile = '';
    
    /**
     * Indicateur de chargement
     * 
     * @track : Contrôle l'affichage du spinner de chargement
     * 
     * Type : Boolean
     * true = affiche le spinner, false = masque le spinner
     */
    @track isLoading = true;
    
    /**
     * Indicateur d'erreur
     * 
     * @track : Contrôle l'affichage des messages d'erreur
     * 
     * Type : Boolean
     * true = affiche l'erreur, false = masque l'erreur
     */
    @track hasError = false;
    
    /**
     * Message d'erreur à afficher
     * 
     * @track : Le message d'erreur est affiché quand hasError = true
     * 
     * Type : String
     * Exemple : "Erreur lors du chargement des données"
     */
    @track errorMessage = '';
    
    /**
     * Indicateur d'erreur de quantité globale
     * 
     * @track : Contrôle l'affichage du message d'erreur de quantité en haut du tableau
     * 
     * Type : Boolean
     * true = au moins un produit a un problème de stock, false = tous les stocks sont OK
     */
    @track hasQuantityError = false;
    
    /**
     * Indicateur d'affichage de la modal de modification de stock
     * 
     * @track : Contrôle l'affichage de la modal pour modifier le stock
     * 
     * Type : Boolean
     * true = affiche la modal, false = masque la modal
     */
    @track showStockModal = false;
    
    /**
     * ID du produit dont on modifie le stock
     * 
     * @track : Stocke l'ID du produit sélectionné pour la modification
     * 
     * Type : String
     * Exemple : "01t1234567890ABC"
     */
    @track selectedProductId = '';
    
    /**
     * Nouvelle quantité de stock à définir
     * 
     * @track : Stocke la nouvelle quantité saisie par l'utilisateur
     * 
     * Type : Number
     * Exemple : 150
     */
    @track newStockQuantity = 0;
    
    /**
     * Configuration des colonnes du datatable
     * 
     * @track : Définit les colonnes affichées dans le lightning-datatable
     * 
     * Type : Array d'objets de configuration
     * Structure : [
     *   { label: 'Nom', fieldName: 'productName', type: 'text' },
     *   { label: 'Quantité', fieldName: 'quantity', type: 'number' },
     *   // etc.
     * ]
     */
    @track columns = [];
    
    /**
     * Données formatées pour le datatable
     * 
     * @track : Liste des produits formatés pour lightning-datatable
     * 
     * Type : Array d'objets
     * Structure : [
     *   {
     *     id: '00k1234567890ABC',
     *     productName: 'Tesla Model S',
     *     quantity: 5,
     *     unitPrice: 25000,
     *     totalPrice: 125000,
     *     stockAvailable: 50,
     *     hasQuantityError: false,
     *     actions: [
     *       { label: 'Supprimer', name: 'delete', iconName: 'utility:delete' },
     *       { label: 'Voir produit', name: 'view', iconName: 'utility:preview' },
     *       { label: 'Modifier stock', name: 'updateStock', iconName: 'utility:edit' }
     *     ]
     *   }
     * ]
     */
    @track datatableData = [];
    
    // ========================================
    // CONFIGURATION DES LABELS
    // ========================================
    
    /**
     * Objet contenant tous les labels pour l'internationalisation
     * 
     * Cette approche permet de :
     * 1. Centraliser tous les textes dans un seul objet
     * 2. Faciliter la traduction (les labels sont définis dans CustomLabels)
     * 3. Éviter les textes codés en dur dans le HTML
     * 
     * Structure : Clé-valeur où la clé est le nom du label et la valeur est le texte traduit
     */
    labels = {
        productName: PRODUCT_NAME,           // "Nom du produit" / "Product Name"
        quantity: QUANTITY,                  // "Quantité" / "Quantity"
        unitPrice: UNIT_PRICE,               // "Prix unitaire" / "Unit Price"
        totalPrice: TOTAL_PRICE,             // "Prix total" / "Total Price"
        quantityInStock: QUANTITY_IN_STOCK,  // "Stock disponible" / "Quantity in Stock"
        delete: DELETE,                      // "Supprimer" / "Delete"
        seeProduct: SEE_PRODUCT,             // "Voir produit" / "See Product"
        updateStock: UPDATE_STOCK,           // "Modifier stock" / "Update stock"
        newStockQuantity: NEW_STOCK_QUANTITY, // "Nouvelle quantité en stock" / "New stock quantity"
        stockUpdatedSuccess: STOCK_UPDATED_SUCCESS, // "Stock mis à jour avec succès" / "Stock updated successfully"
        noProductsMessage: NO_PRODUCTS_MESSAGE, // Message quand aucun produit
        quantityError: QUANTITY_ERROR,       // Message d'erreur de quantité
        opportunityProducts: OPPORTUNITY_PRODUCTS // "Produits d'opportunité" / "Opportunity Products"
    };
    
    // ========================================
    // PROPRIÉTÉS CALCULÉES (GETTERS)
    // ========================================
    
    /**
     * Vérifie s'il y a des produits à afficher
     * 
     * Cette propriété calculée est utilisée dans le template HTML pour décider
     * s'il faut afficher le tableau ou le message "aucun produit"
     * 
     * @returns {Boolean} true si il y a au moins un produit, false sinon
     * 
     * Logique :
     * - Vérifie que datatableData existe (n'est pas null/undefined)
     * - Vérifie que datatableData a une longueur > 0
     * - Utilise l'opérateur && pour éviter les erreurs si datatableData est null
     */
    get hasLineItems() {
        return this.datatableData && this.datatableData.length > 0;
    }
    
    /**
     * Vérifie si l'utilisateur est un administrateur système
     * 
     * Cette propriété calculée détermine quels boutons afficher selon le profil
     * Les administrateurs système peuvent voir le bouton "Voir produit"
     * 
     * @returns {Boolean} true si l'utilisateur est System Administrator, false sinon
     * 
     * Logique :
     * - Compare le profil utilisateur avec "System Administrator"
     * - Utilise === pour une comparaison stricte (type et valeur)
     * - Ajoute des logs pour le débogage
     */
    get isSystemAdmin() {
        const result = this.userProfile === 'System Administrator';
        console.log('isSystemAdmin:', result, 'userProfile:', this.userProfile);
        return result;
    }
    
    /**
     * Vérifie si l'utilisateur est un commercial
     * 
     * Cette propriété calculée peut être utilisée pour des fonctionnalités spécifiques aux commerciaux
     * Actuellement, les commerciaux ont les mêmes droits que les autres profils (sauf System Admin)
     * 
     * @returns {Boolean} true si l'utilisateur est Commercial, false sinon
     * 
     * Logique :
     * - Compare le profil utilisateur avec "Commercial"
     * - Utilise === pour une comparaison stricte
     * - Ajoute des logs pour le débogage
     */
    get isCommercial() {
        const result = this.userProfile === 'Commercial';
        console.log('isCommercial:', result, 'userProfile:', this.userProfile);
        return result;
    }
    
    // ========================================
    // MÉTHODES DE CYCLE DE VIE
    // ========================================
    
    /**
     * Méthode appelée automatiquement quand le composant est chargé
     * 
     * connectedCallback() est une méthode du cycle de vie des composants LWC
     * Elle est exécutée quand le composant est inséré dans le DOM
     * 
     * UTILISATION : Charger les données initiales du composant
     */
    connectedCallback() {
        this.setupColumns();
        this.loadData();
    }
    
    /**
     * Configure les colonnes du lightning-datatable
     * 
     * Cette méthode définit la structure des colonnes du tableau
     * Elle est appelée une seule fois au chargement du composant
     * 
     * COLONNES CONFIGURÉES :
     * 1. Nom du produit (texte)
     * 2. Quantité (nombre)
     * 3. Prix unitaire (devise)
     * 4. Prix total (devise)
     * 5. Stock disponible (nombre avec indicateur d'erreur)
     * 6. Actions (boutons d'action)
     */
    setupColumns() {
        this.columns = [
            {
                label: this.labels.productName,
                fieldName: 'productName',
                type: 'text',
                sortable: true
            },
            {
                label: this.labels.quantity,
                fieldName: 'quantity',
                type: 'number',
                sortable: true,
                cellAttributes: { 
                    alignment: 'right',
                    class: { fieldName: 'quantityClass' }
                }
            },
            {
                label: this.labels.unitPrice,
                fieldName: 'unitPrice',
                type: 'currency',
                typeAttributes: { currencyCode: 'EUR' },
                sortable: true,
                cellAttributes: { alignment: 'right' }
            },
            {
                label: this.labels.totalPrice,
                fieldName: 'totalPrice',
                type: 'currency',
                typeAttributes: { currencyCode: 'EUR' },
                sortable: true,
                cellAttributes: { alignment: 'right' }
            },
            {
                label: this.labels.quantityInStock,
                fieldName: 'stockAvailable',
                type: 'number',
                sortable: true,
                cellAttributes: { 
                    alignment: 'right',
                    class: { fieldName: 'stockClass' }
                }
            },
            {
                type: 'action',
                typeAttributes: {
                    rowActions: { fieldName: 'actions' },
                    menuAlignment: 'right'
                }
            }
        ];
    }
    
    // ========================================
    // MÉTHODES DE GESTION DES DONNÉES
    // ========================================
    
    /**
     * Charge toutes les données nécessaires au composant
     * 
     * Cette méthode est asynchrone car elle fait des appels à l'API Salesforce
     * Elle est appelée au chargement du composant et après chaque suppression
     * 
     * PROCESSUS :
     * 1. Afficher le spinner de chargement
     * 2. Récupérer le profil utilisateur
     * 3. Récupérer les produits de l'opportunité
     * 4. Calculer les propriétés d'affichage pour chaque produit
     * 5. Vérifier s'il y a des erreurs de quantité
     * 6. Masquer le spinner
     * 
     * GESTION D'ERREURS : try/catch pour capturer et afficher les erreurs
     */
    async loadData() {
        try {
            // ========================================
            // ÉTAPE 1 : PRÉPARATION DE L'INTERFACE
            // ========================================
            
            // Afficher le spinner de chargement
            this.isLoading = true;
            
            // Masquer les erreurs précédentes
            this.hasError = false;
            
            // ========================================
            // ÉTAPE 2 : RÉCUPÉRATION DU PROFIL UTILISATEUR
            // ========================================
            
            // Appel asynchrone à la méthode Apex getUserProfile()
            // await : attend que la promesse soit résolue avant de continuer
            this.userProfile = await getUserProfile();
            console.log('Profil utilisateur détecté:', this.userProfile);
            
            // ========================================
            // ÉTAPE 3 : RÉCUPÉRATION DES PRODUITS
            // ========================================
            
            // Appel asynchrone à la méthode Apex getOpportunityLineItems()
            // { opportunityId: this.recordId } : passage de l'ID d'opportunité en paramètre
            this.lineItems = await getOpportunityLineItems({ opportunityId: this.recordId });
            
            // ========================================
            // ÉTAPE 4 : FORMATAGE DES DONNÉES POUR LE DATATABLE
            // ========================================
            
            // Transformer chaque produit pour le format lightning-datatable
            this.datatableData = this.lineItems.map(item => {
                const hasQuantityError = (item.Product2.QuantityInStock__c - item.Quantity) < 0;
                
                // Log de débogage pour chaque produit
                console.log('Produit:', item.Product2.Name, 
                           'Stock:', item.Product2.QuantityInStock__c, 
                           'Quantité:', item.Quantity, 
                           'Erreur:', hasQuantityError);
                
                // Définir les actions disponibles selon le profil
                const actions = [
                    {
                        label: this.labels.delete,
                        name: 'delete',
                        iconName: 'utility:delete'
                    }
                ];
                
                // Ajouter les actions spécifiques aux System Administrator
                if (this.isSystemAdmin) {
                    actions.push(
                        {
                            label: this.labels.seeProduct,
                            name: 'view',
                            iconName: 'utility:preview'
                        },
                        {
                            label: this.labels.updateStock,
                            name: 'updateStock',
                            iconName: 'utility:edit'
                        }
                    );
                }
                
                return {
                    id: item.Id,
                    productId: item.Product2Id,
                    productName: item.Product2.Name,
                    quantity: item.Quantity,
                    unitPrice: item.UnitPrice,
                    totalPrice: item.TotalPrice,
                    stockAvailable: item.Product2.QuantityInStock__c,
                    hasQuantityError: hasQuantityError,
                    quantityClass: hasQuantityError ? 'error-quantity' : '',
                    stockClass: hasQuantityError ? 'error-quantity' : '',
                    actions: actions
                };
            });
            
            // Log des données finales pour débogage
            console.log('Données du datatable:', this.datatableData);
            
            // ========================================
            // ÉTAPE 5 : VÉRIFICATION DES ERREURS GLOBALES
            // ========================================
            
            // Vérifier s'il y a au moins une erreur de quantité dans la liste
            // some() : retourne true si au moins un élément satisfait la condition
            this.hasQuantityError = this.datatableData.some(item => item.hasQuantityError);
            console.log('hasQuantityError:', this.hasQuantityError);
            
            
        } catch (error) {
            // ========================================
            // GESTION DES ERREURS
            // ========================================
            
            // Marquer qu'il y a une erreur
            this.hasError = true;
            
            // Récupérer le message d'erreur
            // error.body?.message : message d'erreur Apex (si disponible)
            // error.message : message d'erreur JavaScript (fallback)
            this.errorMessage = error.body?.message || error.message;
            
            // Logger l'erreur pour le débogage
            console.error('Erreur lors du chargement des données:', error);
            
        } finally {
            // ========================================
            // NETTOYAGE FINAL
            // ========================================
            
            // Masquer le spinner de chargement (même en cas d'erreur)
            this.isLoading = false;
        }
    }
    
    // ========================================
    // MÉTHODES DE GESTION DES ÉVÉNEMENTS
    // ========================================
    
    /**
     * Gère les actions du datatable (suppression, vue, modification de stock)
     * 
     * Cette méthode est appelée quand l'utilisateur clique sur une action dans le datatable
     * Elle route vers la méthode appropriée selon l'action sélectionnée
     * 
     * @param {Event} event - L'événement d'action du datatable
     * 
     * ACTIONS SUPPORTÉES :
     * - delete : Suppression d'une ligne de produit
     * - view : Navigation vers la page détail du produit
     * - updateStock : Ouverture de la modal de modification de stock
     */
    async handleRowAction(event) {
        const actionName = event.detail.action.name;
        const row = event.detail.row;
        
        console.log('Action sélectionnée:', actionName, 'pour la ligne:', row.id);
        
        switch (actionName) {
            case 'delete':
                await this.handleDelete(row.id);
                break;
            case 'view':
                this.handleViewProduct(row.productId);
                break;
            case 'updateStock':
                this.handleUpdateStock(row.productId);
                break;
            default:
                console.warn('Action non reconnue:', actionName);
        }
    }
    
    /**
     * Gère la suppression d'une ligne de produit
     * 
     * Cette méthode est appelée depuis handleRowAction pour la suppression
     * Elle est asynchrone car elle fait un appel à l'API Salesforce
     * 
     * @param {String} lineItemId - L'ID de la ligne à supprimer
     * 
     * PROCESSUS :
     * 1. Appeler la méthode Apex de suppression
     * 2. Recharger les données pour mettre à jour l'affichage
     * 3. Afficher un message de succès
     * 
     * GESTION D'ERREURS : try/catch pour capturer et afficher les erreurs
     */
    async handleDelete(lineItemId) {
        try {
            // ========================================
            // APPEL DE LA MÉTHODE APEX
            // ========================================
            
            // Appel asynchrone à la méthode Apex deleteOpportunityLineItem()
            await deleteOpportunityLineItem({ lineItemId: lineItemId });
            
            // ========================================
            // MISE À JOUR DE L'AFFICHAGE
            // ========================================
            
            // Recharger les données pour mettre à jour le tableau
            await this.loadData();
            
            // ========================================
            // NOTIFICATION DE SUCCÈS
            // ========================================
            
            // Afficher un message de succès à l'utilisateur
            this.showToast('Success', 'Produit supprimé avec succès', 'success');
            
        } catch (error) {
            // ========================================
            // GESTION DES ERREURS
            // ========================================
            
            // Afficher un message d'erreur à l'utilisateur
            this.showToast('Error', 'Erreur lors de la suppression', 'error');
            
            // Logger l'erreur pour le débogage
            console.error('Erreur lors de la suppression:', error);
        }
    }
    
    /**
     * Gère la navigation vers la page détail d'un produit
     * 
     * Cette méthode est appelée depuis handleRowAction pour la navigation
     * Elle utilise le NavigationMixin pour naviguer vers la page Salesforce du produit
     * 
     * @param {String} productId - L'ID du produit à afficher
     * 
     * PROCESSUS :
     * 1. Utiliser NavigationMixin pour naviguer vers la page du produit
     * 
     * PERMISSIONS : Cette méthode n'est accessible qu'aux System Administrator
     */
    handleViewProduct(productId) {
        // Logger l'action pour le débogage
        console.log('Redirection vers le produit:', productId);
        
        // ========================================
        // NAVIGATION VERS LA PAGE DU PRODUIT
        // ========================================
        
        // Utiliser NavigationMixin pour naviguer vers la page détail du produit
        // this[NavigationMixin.Navigate] : syntaxe pour appeler la méthode du mixin
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',    // Type de page : page détail d'un enregistrement
            attributes: {
                recordId: productId,         // ID du produit à afficher
                actionName: 'view'           // Action : afficher en mode lecture
            }
        });
    }
    
    /**
     * Ouvre la modal de modification de stock
     * 
     * Cette méthode est appelée depuis handleRowAction pour ouvrir la modal
     * Elle ouvre une modal pour permettre la saisie de la nouvelle quantité
     * 
     * @param {String} productId - L'ID du produit dont on veut modifier le stock
     * 
     * PROCESSUS :
     * 1. Récupérer le stock actuel du produit
     * 2. Ouvrir la modal avec les données pré-remplies
     * 
     * PERMISSIONS : Cette méthode n'est accessible qu'aux System Administrator
     */
    handleUpdateStock(productId) {
        // Logger l'action pour le débogage
        console.log('Ouverture de la modal de modification de stock pour le produit:', productId);
        
        // ========================================
        // PRÉPARATION DE LA MODAL
        // ========================================
        
        // Stocker l'ID du produit sélectionné
        this.selectedProductId = productId;
        
        // Trouver le produit dans la liste pour récupérer le stock actuel
        const product = this.datatableData.find(item => item.productId === productId);
        if (product) {
            // Pré-remplir avec le stock actuel
            this.newStockQuantity = product.stockAvailable;
        } else {
            // Valeur par défaut si le produit n'est pas trouvé
            this.newStockQuantity = 0;
        }
        
        // Ouvrir la modal
        this.showStockModal = true;
    }
    
    /**
     * Ferme la modal de modification de stock
     * 
     * Cette méthode est appelée quand l'utilisateur clique sur "Annuler" ou ferme la modal
     * Elle remet à zéro les valeurs et ferme la modal
     */
    handleCloseStockModal() {
        // Fermer la modal
        this.showStockModal = false;
        
        // Remettre à zéro les valeurs
        this.selectedProductId = '';
        this.newStockQuantity = 0;
    }
    
    /**
     * Gère le changement de valeur dans le champ de saisie du stock
     * 
     * Cette méthode est appelée quand l'utilisateur tape dans le champ de saisie
     * Elle met à jour la propriété newStockQuantity en temps réel
     * 
     * @param {Event} event - L'événement de changement de valeur
     */
    handleStockQuantityChange(event) {
        // Récupérer la nouvelle valeur depuis l'événement
        this.newStockQuantity = parseInt(event.target.value) || 0;
    }
    
    /**
     * Gère la mise à jour du stock
     * 
     * Cette méthode est appelée quand l'utilisateur clique sur "Confirmer" dans la modal
     * Elle appelle la méthode Apex pour mettre à jour le stock
     * 
     * PROCESSUS :
     * 1. Valider la saisie utilisateur
     * 2. Appeler la méthode Apex updateProductStock
     * 3. Recharger les données pour mettre à jour l'affichage
     * 4. Fermer la modal et afficher un message de succès
     * 
     * GESTION D'ERREURS : try/catch pour capturer et afficher les erreurs
     */
    async handleConfirmStockUpdate() {
        try {
            // ========================================
            // VALIDATION DE LA SAISIE
            // ========================================
            
            // Vérifier que la quantité est valide
            if (this.newStockQuantity < 0) {
                this.showToast('Error', 'La quantité ne peut pas être négative', 'error');
                return;
            }
            
            // ========================================
            // APPEL DE LA MÉTHODE APEX
            // ========================================
            
            // Appel asynchrone à la méthode Apex updateProductStock()
            await updateProductStock({ 
                productId: this.selectedProductId, 
                newQuantity: this.newStockQuantity 
            });
            
            // ========================================
            // MISE À JOUR DE L'AFFICHAGE
            // ========================================
            
            // Recharger les données pour mettre à jour le tableau
            await this.loadData();
            
            // ========================================
            // FERMETURE DE LA MODAL ET NOTIFICATION
            // ========================================
            
            // Fermer la modal
            this.handleCloseStockModal();
            
            // Afficher un message de succès
            this.showToast('Success', this.labels.stockUpdatedSuccess, 'success');
            
        } catch (error) {
            // ========================================
            // GESTION DES ERREURS
            // ========================================
            
            // Afficher un message d'erreur
            this.showToast('Error', 'Erreur lors de la mise à jour du stock', 'error');
            
            // Logger l'erreur pour le débogage
            console.error('Erreur lors de la mise à jour du stock:', error);
        }
    }
    
    // ========================================
    // MÉTHODES UTILITAIRES
    // ========================================
    
    /**
     * Affiche un message de notification toast
     * 
     * Cette méthode est utilisée pour informer l'utilisateur du succès ou de l'échec d'une action
     * 
     * @param {String} title - Titre du message
     * @param {String} message - Contenu du message
     * @param {String} variant - Type de message ('success', 'error', 'warning', 'info')
     * 
     * PROCESSUS :
     * 1. Créer un événement ShowToastEvent avec les paramètres
     * 2. Dispatcher l'événement pour l'afficher
     * 
     * TYPES DE MESSAGES :
     * - 'success' : Message de succès (vert)
     * - 'error' : Message d'erreur (rouge)
     * - 'warning' : Message d'avertissement (orange)
     * - 'info' : Message d'information (bleu)
     */
    showToast(title, message, variant) {
        // Créer un événement de notification toast
        const event = new ShowToastEvent({
            title: title,        // Titre affiché en gras
            message: message,    // Message détaillé
            variant: variant     // Type de message (détermine la couleur)
        });
        
        // Dispatcher l'événement pour l'afficher
        // dispatchEvent() : envoie l'événement au système Lightning
        this.dispatchEvent(event);
    }
}
