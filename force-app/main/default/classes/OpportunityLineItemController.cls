/**
 * ========================================
 * CLASSE : OpportunityLineItemController
 * ========================================
 * 
 * OBJECTIF : Cette classe sert de contrôleur pour le composant Lightning Web Component (LWC)
 * Elle contient toutes les méthodes Apex qui sont appelées depuis le frontend (JavaScript)
 * 
 * RÔLE : Interface entre l'interface utilisateur (LWC) et la base de données Salesforce
 * 
 * MÉTHODES PRINCIPALES :
 * 1. getOpportunityLineItems() - Récupère les produits d'une opportunité
 * 2. deleteOpportunityLineItem() - Supprime un produit d'une opportunité
 * 3. updateProductStock() - Met à jour le stock d'un produit
 * 4. getUserProfile() - Récupère le profil de l'utilisateur connecté
 * 
 * ANNOTATION @AuraEnabled : Permet aux méthodes d'être appelées depuis un LWC
 * ========================================
 */
public class OpportunityLineItemController {
    
    /**
     * ========================================
     * MÉTHODE : getOpportunityLineItems()
     * ========================================
     * 
     * OBJECTIF : Récupérer tous les produits (OpportunityLineItem) d'une opportunité spécifique
     * 
     * PARAMÈTRE :
     * - opportunityId (String) : L'ID de l'opportunité dont on veut récupérer les produits
     * 
     * RETOUR :
     * - List<OpportunityLineItem> : Liste de tous les produits de l'opportunité avec leurs détails
     * 
     * DONNÉES RÉCUPÉRÉES :
     * - Id : Identifiant unique de la ligne de produit
     * - Product2.Name : Nom du produit (relation vers l'objet Product2)
     * - UnitPrice : Prix unitaire du produit
     * - TotalPrice : Prix total (UnitPrice × Quantity)
     * - Quantity : Quantité commandée
     * - Product2.QuantityInStock__c : Stock disponible du produit
     * 
     * UTILISATION : Appelée par le LWC pour afficher le tableau des produits
     * ========================================
     */
    @AuraEnabled
    public static List<OpportunityLineItem> getOpportunityLineItems(String opportunityId) {
        
        // ========================================
        // REQUÊTE SOQL POUR RÉCUPÉRER LES DONNÉES
        // ========================================
        
        // Requête SOQL (Salesforce Object Query Language) pour récupérer les lignes de produits
        // SELECT : spécifie quels champs on veut récupérer
        // FROM : spécifie l'objet à interroger (OpportunityLineItem)
        // WHERE : condition pour filtrer les résultats (seulement les lignes de cette opportunité)
        List<OpportunityLineItem> lineItems = [
            SELECT Id,                                    // ID unique de la ligne de produit
                   Product2.Name,                         // Nom du produit (via relation Product2)
                   UnitPrice,                             // Prix unitaire
                   TotalPrice,                            // Prix total calculé automatiquement
                   Quantity,                              // Quantité commandée
                   Product2.QuantityInStock__c            // Stock disponible (champ personnalisé)
            FROM OpportunityLineItem                      // Table des lignes de produits d'opportunité
            WHERE OpportunityId = :opportunityId          // Filtrer par ID d'opportunité (variable liée avec :)
        ];
        
        // ========================================
        // RETOUR DES DONNÉES
        // ========================================
        
        // Renvoyer la liste des produits à l'interface utilisateur
        return lineItems;
    }
    
    /**
     * ========================================
     * MÉTHODE : deleteOpportunityLineItem()
     * ========================================
     * 
     * OBJECTIF : Supprimer une ligne de produit d'une opportunité
     * 
     * PARAMÈTRE :
     * - lineItemId (String) : L'ID de la ligne de produit à supprimer
     * 
     * RETOUR :
     * - void : Aucune valeur de retour (méthode d'action)
     * 
     * PROCESSUS :
     * 1. Récupérer la ligne de produit par son ID
     * 2. La supprimer de la base de données
     * 
     * UTILISATION : Appelée quand l'utilisateur clique sur le bouton "Supprimer"
     * ========================================
     */
    @AuraEnabled
    public static void deleteOpportunityLineItem(String lineItemId) {
        
        // ========================================
        // RÉCUPÉRATION DE LA LIGNE À SUPPRIMER
        // ========================================
        
        // Créer une liste avec l'ID à supprimer
        // On fait une requête pour s'assurer que la ligne existe avant de la supprimer
        List<OpportunityLineItem> itemsToDelete = [
            SELECT Id                                    // On récupère seulement l'ID (suffisant pour la suppression)
            FROM OpportunityLineItem                     // Table des lignes de produits
            WHERE Id = :lineItemId                       // Filtrer par ID de la ligne (variable liée)
        ];
        
        // ========================================
        // SUPPRESSION DE LA BASE DE DONNÉES
        // ========================================
        
        // Supprimer la ligne de produit de la base de données
        // La méthode delete() fonctionne sur une liste d'objets
        delete itemsToDelete;
    }
    
    /**
     * ========================================
     * MÉTHODE : updateProductStock()
     * ========================================
     * 
     * OBJECTIF : Mettre à jour le stock d'un produit (modification manuelle)
     * 
     * PARAMÈTRES :
     * - productId (String) : L'ID du produit dont on veut modifier le stock
     * - newQuantity (Decimal) : La nouvelle quantité en stock
     * 
     * RETOUR :
     * - void : Aucune valeur de retour (méthode d'action)
     * 
     * PROCESSUS :
     * 1. Récupérer le produit par son ID
     * 2. Modifier sa quantité en stock
     * 3. Sauvegarder les modifications
     * 
     * UTILISATION : Appelée quand l'administrateur modifie manuellement le stock
     * ========================================
     */
    @AuraEnabled
    public static void updateProductStock(String productId, Decimal newQuantity) {
        
        // ========================================
        // RÉCUPÉRATION DU PRODUIT
        // ========================================
        
        // Récupérer le produit dont on veut modifier le stock
        Product2 product = [
            SELECT Id,                      // ID du produit
                   QuantityInStock__c       // Stock actuel (champ personnalisé)
            FROM Product2                   // Table des produits
            WHERE Id = :productId           // Filtrer par ID du produit (variable liée)
        ];
        
        // ========================================
        // MODIFICATION DU STOCK
        // ========================================
        
        // Modifier la quantité en stock avec la nouvelle valeur
        product.QuantityInStock__c = newQuantity;
        
        // ========================================
        // SAUVEGARDE EN BASE DE DONNÉES
        // ========================================
        
        // Sauvegarder les modifications dans la base de données
        update product;
    }
    
    /**
     * ========================================
     * MÉTHODE : getUserProfile()
     * ========================================
     * 
     * OBJECTIF : Récupérer le profil de l'utilisateur actuellement connecté
     * 
     * PARAMÈTRES : Aucun
     * 
     * RETOUR :
     * - String : Le nom du profil de l'utilisateur (ex: "System Administrator", "Commercial")
     * 
     * PROCESSUS :
     * 1. Récupérer l'utilisateur actuel via UserInfo.getUserId()
     * 2. Faire une requête pour récupérer son profil
     * 3. Retourner le nom du profil
     * 
     * UTILISATION : Appelée par le LWC pour déterminer quels boutons afficher selon le profil
     * 
     * PROFILS POSSIBLES :
     * - "System Administrator" : Peut voir le bouton "Voir produit" et modifier les stocks
     * - "Commercial" : Ne peut que supprimer les lignes, pas voir le bouton "Voir produit"
     * ========================================
     */
    @AuraEnabled
    public static String getUserProfile() {
        
        // ========================================
        // RÉCUPÉRATION DE L'UTILISATEUR ACTUEL
        // ========================================
        
        // Récupérer l'utilisateur actuellement connecté
        // UserInfo.getUserId() retourne l'ID de l'utilisateur de la session actuelle
        User currentUser = [
            SELECT Id,              // ID de l'utilisateur
                   Profile.Name     // Nom du profil (via relation Profile)
            FROM User               // Table des utilisateurs
            WHERE Id = :UserInfo.getUserId()  // Filtrer par ID de l'utilisateur actuel
        ];
        
        // ========================================
        // RETOUR DU NOM DU PROFIL
        // ========================================
        
        // Renvoyer le nom du profil à l'interface utilisateur
        // Le LWC utilisera cette information pour afficher ou masquer certains boutons
        return currentUser.Profile.Name;
    }
}

