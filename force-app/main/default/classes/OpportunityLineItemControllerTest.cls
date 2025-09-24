/**
 * ========================================
 * CLASSE : OpportunityLineItemControllerTest
 * ========================================
 * 
 * OBJECTIF : Cette classe contient tous les tests unitaires pour la classe OpportunityLineItemController
 * 
 * RÔLE : Vérifier que toutes les méthodes de la classe principale fonctionnent correctement
 * 
 * ANNOTATION @isTest : Marque cette classe comme une classe de test
 * 
 * MÉTHODES DE TEST :
 * 1. setupTestData() - Prépare les données de test (exécutée avant chaque test)
 * 2. testGetOpportunityLineItems() - Teste la récupération des produits d'opportunité
 * 3. testDeleteOpportunityLineItem() - Teste la suppression d'un produit
 * 4. testUpdateProductStock() - Teste la mise à jour du stock
 * 5. testGetUserProfile() - Teste la récupération du profil utilisateur
 * 
 * COUVERTURE DE CODE : Ces tests doivent couvrir au moins 75% du code pour pouvoir déployer
 * ========================================
 */
@isTest
public class OpportunityLineItemControllerTest {
    
    /**
     * ========================================
     * MÉTHODE : setupTestData()
     * ========================================
     * 
     * OBJECTIF : Préparer toutes les données nécessaires pour les tests
     * 
     * ANNOTATION @TestSetup : Cette méthode est exécutée automatiquement avant chaque test
     * 
     * DONNÉES CRÉÉES :
     * 1. Un compte de test (Account)
     * 2. Une opportunité de test (Opportunity)
     * 3. Un produit de test (Product2)
     * 4. Une ligne de produit de test (OpportunityLineItem)
     * 
     * POURQUOI CES DONNÉES :
     * - Account : Obligatoire pour créer une Opportunity
     * - Opportunity : Nécessaire pour tester les méthodes liées aux opportunités
     * - Product2 : Nécessaire pour créer des OpportunityLineItem
     * - OpportunityLineItem : Objet principal testé par notre contrôleur
     * 
     * GESTION DES DÉPENDANCES : Les objets Salesforce ont des dépendances strictes
     * ========================================
     */
    @TestSetup
    static void setupTestData() {
        
        // ========================================
        // ÉTAPE 1 : CRÉATION DU COMPTE DE TEST
        // ========================================
        
        // Créer un compte de test
        // Un compte est obligatoire pour créer une opportunité dans Salesforce
        Account testAccount = new Account(Name = 'Test Account');
        insert testAccount; // Insérer le compte dans la base de données de test
        
        // ========================================
        // ÉTAPE 2 : CRÉATION DE L'OPPORTUNITÉ DE TEST
        // ========================================
        
        // Créer une opportunité de test liée au compte
        Opportunity testOpportunity = new Opportunity(
            Name = 'Test Opportunity',                    // Nom de l'opportunité
            AccountId = testAccount.Id,                   // ID du compte (relation obligatoire)
            StageName = 'Prospecting',                    // Étape de l'opportunité
            CloseDate = Date.today().addDays(30)          // Date de clôture (dans 30 jours)
        );
        insert testOpportunity; // Insérer l'opportunité dans la base de données de test
        
        // ========================================
        // ÉTAPE 3 : CRÉATION DU PRODUIT DE TEST
        // ========================================
        
        // Créer un produit de test
        // Ce produit sera utilisé pour créer des lignes de produit d'opportunité
        Product2 testProduct = new Product2(
            Name = 'Test Product',                        // Nom du produit
            ProductCode = 'TEST-001',                     // Code produit unique
            IsActive = true,                              // Le produit est actif
            QuantityInStock__c = 100                      // Stock initial (champ personnalisé)
        );
        insert testProduct; // Insérer le produit dans la base de données de test
        
        // ========================================
        // ÉTAPE 4 : CRÉATION DE LA LIGNE DE PRODUIT DE TEST
        // ========================================
        
        // Créer une ligne de produit d'opportunité de test
        // Cette ligne lie le produit à l'opportunité avec une quantité et un prix
        // NOTE : On simplifie en ne créant pas de PricebookEntry pour les tests
        // En production, une PricebookEntry serait nécessaire
        OpportunityLineItem testLineItem = new OpportunityLineItem(
            OpportunityId = testOpportunity.Id,           // ID de l'opportunité (relation obligatoire)
            Product2Id = testProduct.Id,                  // ID du produit (relation obligatoire)
            Quantity = 5,                                 // Quantité commandée
            UnitPrice = 1000                              // Prix unitaire
        );
        insert testLineItem; // Insérer la ligne de produit dans la base de données de test
        
        // ========================================
        // FIN DE LA PRÉPARATION DES DONNÉES
        // ========================================
        // À ce stade, nous avons toutes les données nécessaires pour tester notre contrôleur :
        // - 1 compte, 1 opportunité, 1 produit, 1 ligne de produit
        // Ces données seront disponibles dans chaque méthode de test
    }
    
    /**
     * ========================================
     * MÉTHODE : testGetOpportunityLineItems()
     * ========================================
     * 
     * OBJECTIF : Tester la méthode getOpportunityLineItems() du contrôleur
     * 
     * ANNOTATION @isTest : Marque cette méthode comme un test unitaire
     * 
     * PROCESSUS :
     * 1. Récupérer l'opportunité de test créée dans setupTestData()
     * 2. Appeler la méthode getOpportunityLineItems() avec l'ID de l'opportunité
     * 3. Vérifier que la méthode retourne les bonnes données
     * 
     * VÉRIFICATIONS :
     * - Le nombre de produits retournés
     * - Le nom du produit
     * - La quantité du produit
     * ========================================
     */
    @isTest
    static void testGetOpportunityLineItems() {
        
        // ========================================
        // RÉCUPÉRATION DE L'OPPORTUNITÉ DE TEST
        // ========================================
        
        // Récupérer l'opportunité de test créée dans setupTestData()
        // LIMIT 1 : on prend la première (et seule) opportunité de test
        Opportunity testOpp = [SELECT Id FROM Opportunity LIMIT 1];
        
        // ========================================
        // APPEL DE LA MÉTHODE À TESTER
        // ========================================
        
        // Appeler notre méthode getOpportunityLineItems() avec l'ID de l'opportunité
        // Cette méthode devrait retourner la ligne de produit créée dans setupTestData()
        List<OpportunityLineItem> result = OpportunityLineItemController.getOpportunityLineItems(testOpp.Id);
        
        // ========================================
        // VÉRIFICATIONS DES RÉSULTATS
        // ========================================
        
        // Vérifier qu'on a bien récupéré 1 produit (celui créé dans setupTestData())
        System.assertEquals(1, result.size(), 'Il devrait y avoir 1 produit');
        
        // Vérifier que le nom du produit est correct
        System.assertEquals('Test Product', result[0].Product2.Name, 'Le nom du produit devrait être Test Product');
        
        // Vérifier que la quantité est correcte
        System.assertEquals(5, result[0].Quantity, 'La quantité devrait être 5');
    }
    
    /**
     * ========================================
     * MÉTHODE : testDeleteOpportunityLineItem()
     * ========================================
     * 
     * OBJECTIF : Tester la méthode deleteOpportunityLineItem() du contrôleur
     * 
     * PROCESSUS :
     * 1. Récupérer la ligne de produit de test créée dans setupTestData()
     * 2. Appeler la méthode deleteOpportunityLineItem() avec l'ID de la ligne
     * 3. Vérifier que la ligne a bien été supprimée de la base de données
     * 
     * VÉRIFICATIONS :
     * - Aucune ligne de produit ne doit rester dans la base de données
     * ========================================
     */
    @isTest
    static void testDeleteOpportunityLineItem() {
        
        // ========================================
        // RÉCUPÉRATION DE LA LIGNE DE PRODUIT DE TEST
        // ========================================
        
        // Récupérer la ligne de produit de test créée dans setupTestData()
        OpportunityLineItem testItem = [SELECT Id FROM OpportunityLineItem LIMIT 1];
        
        // ========================================
        // APPEL DE LA MÉTHODE À TESTER
        // ========================================
        
        // Appeler notre méthode deleteOpportunityLineItem() avec l'ID de la ligne
        // Cette méthode devrait supprimer la ligne de produit de la base de données
        OpportunityLineItemController.deleteOpportunityLineItem(testItem.Id);
        
        // ========================================
        // VÉRIFICATION DE LA SUPPRESSION
        // ========================================
        
        // Vérifier que la ligne de produit a bien été supprimée
        // On fait une requête pour compter les lignes restantes
        List<OpportunityLineItem> remainingItems = [SELECT Id FROM OpportunityLineItem];
        
        // Il ne devrait plus y avoir aucune ligne de produit
        System.assertEquals(0, remainingItems.size(), 'Le produit devrait être supprimé');
    }
    
    /**
     * ========================================
     * MÉTHODE : testUpdateProductStock()
     * ========================================
     * 
     * OBJECTIF : Tester la méthode updateProductStock() du contrôleur
     * 
     * PROCESSUS :
     * 1. Récupérer le produit de test créé dans setupTestData()
     * 2. Appeler la méthode updateProductStock() avec l'ID du produit et une nouvelle quantité
     * 3. Vérifier que le stock du produit a bien été mis à jour
     * 
     * VÉRIFICATIONS :
     * - Le stock du produit doit être égal à la nouvelle valeur (200)
     * ========================================
     */
    @isTest
    static void testUpdateProductStock() {
        
        // ========================================
        // RÉCUPÉRATION DU PRODUIT DE TEST
        // ========================================
        
        // Récupérer le produit de test créé dans setupTestData()
        Product2 testProduct = [SELECT Id FROM Product2 LIMIT 1];
        
        // ========================================
        // APPEL DE LA MÉTHODE À TESTER
        // ========================================
        
        // Appeler notre méthode updateProductStock() avec l'ID du produit et une nouvelle quantité
        // Le stock initial était de 100, on le change à 200
        OpportunityLineItemController.updateProductStock(testProduct.Id, 200);
        
        // ========================================
        // VÉRIFICATION DE LA MISE À JOUR
        // ========================================
        
        // Récupérer le produit mis à jour pour vérifier que le stock a changé
        Product2 updatedProduct = [SELECT QuantityInStock__c FROM Product2 WHERE Id = :testProduct.Id];
        
        // Vérifier que le stock est maintenant égal à 200
        System.assertEquals(200, updatedProduct.QuantityInStock__c, 'Le stock devrait être 200');
    }
    
    /**
     * ========================================
     * MÉTHODE : testGetUserProfile()
     * ========================================
     * 
     * OBJECTIF : Tester la méthode getUserProfile() du contrôleur
     * 
     * PROCESSUS :
     * 1. Appeler la méthode getUserProfile() (pas besoin de données de test)
     * 2. Vérifier que la méthode retourne un profil utilisateur valide
     * 
     * VÉRIFICATIONS :
     * - Le profil ne doit pas être null
     * - Le profil ne doit pas être une chaîne vide
     * 
     * NOTE : Cette méthode utilise l'utilisateur de test par défaut de Salesforce
     * ========================================
     */
    @isTest
    static void testGetUserProfile() {
        
        // ========================================
        // APPEL DE LA MÉTHODE À TESTER
        // ========================================
        
        // Appeler notre méthode getUserProfile()
        // Cette méthode récupère le profil de l'utilisateur actuellement connecté
        String userProfile = OpportunityLineItemController.getUserProfile();
        
        // ========================================
        // VÉRIFICATIONS DES RÉSULTATS
        // ========================================
        
        // Vérifier que le profil utilisateur n'est pas null
        System.assertNotEquals(null, userProfile, 'Le profil utilisateur ne devrait pas être null');
        
        // Vérifier que le profil utilisateur n'est pas une chaîne vide
        System.assert(userProfile.length() > 0, 'Le profil utilisateur ne devrait pas être vide');
    }
}
