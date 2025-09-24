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
     * - Vérifie que lineItems existe (n'est pas null/undefined)
     * - Vérifie que lineItems a une longueur > 0
     * - Utilise l'opérateur && pour éviter les erreurs si lineItems est null
     */
    get hasLineItems() {
        return this.lineItems && this.lineItems.length > 0;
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
        this.loadData();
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
            // ÉTAPE 4 : CALCUL DES PROPRIÉTÉS D'AFFICHAGE
            // ========================================
            
            // Transformer chaque produit pour ajouter des propriétés calculées
            // map() : crée un nouveau tableau avec les éléments transformés
            this.lineItems = this.lineItems.map(item => ({
                ...item, // Spread operator : copie toutes les propriétés existantes
                
                // Calculer s'il y a une erreur de quantité
                // Stock disponible - Quantité commandée < 0 = problème
                hasQuantityError: (item.Product2.QuantityInStock__c - item.Quantity) < 0,
                
                // Déterminer la classe CSS pour la ligne du tableau
                // Si erreur : classe d'erreur, sinon : classe normale
                rowClass: (item.Product2.QuantityInStock__c - item.Quantity) < 0 ? 'error-row' : 'slds-hint-parent',
                
                // Déterminer la classe CSS pour la colonne quantité
                // Si erreur : classe d'erreur, sinon : classe normale
                quantityClass: (item.Product2.QuantityInStock__c - item.Quantity) < 0 ? 'slds-truncate error-quantity' : 'slds-truncate'
            }));
            
            // ========================================
            // ÉTAPE 5 : VÉRIFICATION DES ERREURS GLOBALES
            // ========================================
            
            // Vérifier s'il y a au moins une erreur de quantité dans la liste
            // some() : retourne true si au moins un élément satisfait la condition
            this.hasQuantityError = this.lineItems.some(item => item.hasQuantityError);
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
     * Gère la suppression d'une ligne de produit
     * 
     * Cette méthode est appelée quand l'utilisateur clique sur le bouton "Supprimer"
     * Elle est asynchrone car elle fait un appel à l'API Salesforce
     * 
     * @param {Event} event - L'événement de clic sur le bouton
     * 
     * PROCESSUS :
     * 1. Récupérer l'ID de la ligne à supprimer depuis l'événement
     * 2. Appeler la méthode Apex de suppression
     * 3. Recharger les données pour mettre à jour l'affichage
     * 4. Afficher un message de succès
     * 
     * GESTION D'ERREURS : try/catch pour capturer et afficher les erreurs
     */
    async handleDelete(event) {
        // ========================================
        // RÉCUPÉRATION DE L'ID DEPUIS L'ÉVÉNEMENT
        // ========================================
        
        // Récupérer le bouton qui a déclenché l'événement
        // closest('button') : remonte dans le DOM pour trouver le bouton parent
        // Cela fonctionne même si on clique sur l'icône à l'intérieur du bouton
        const button = event.target.closest('button');
        
        // Récupérer l'ID de la ligne depuis l'attribut data-id du bouton
        // dataset.id : accède à l'attribut data-id du bouton
        const lineItemId = button.dataset.id;
        
        // Logger l'action pour le débogage
        console.log('Suppression de la ligne:', lineItemId);
        
        try {
            // ========================================
            // APPEL DE LA MÉTHODE APEX
            // ========================================
            
            // Appel asynchrone à la méthode Apex deleteOpportunityLineItem()
            // { lineItemId: lineItemId } : passage de l'ID de la ligne en paramètre
            await deleteOpportunityLineItem({ lineItemId: lineItemId });
            
            // ========================================
            // MISE À JOUR DE L'AFFICHAGE
            // ========================================
            
            // Recharger les données pour mettre à jour le tableau
            // await : attend que le rechargement soit terminé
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
     * Cette méthode est appelée quand l'utilisateur clique sur le bouton "Voir produit"
     * Elle utilise le NavigationMixin pour naviguer vers la page Salesforce du produit
     * 
     * @param {Event} event - L'événement de clic sur le bouton
     * 
     * PROCESSUS :
     * 1. Récupérer l'ID du produit depuis l'événement
     * 2. Utiliser NavigationMixin pour naviguer vers la page du produit
     * 
     * PERMISSIONS : Cette méthode n'est accessible qu'aux System Administrator
     */
    handleViewProduct(event) {
        // ========================================
        // RÉCUPÉRATION DE L'ID DEPUIS L'ÉVÉNEMENT
        // ========================================
        
        // Récupérer le bouton qui a déclenché l'événement
        const button = event.target.closest('button');
        
        // Récupérer l'ID du produit depuis l'attribut data-product-id du bouton
        const productId = button.dataset.productId;
        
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
