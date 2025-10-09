/**
 * ========================================
 * CLASSE : TestDataGenerator
 * ========================================
 * 
 * OBJECTIF : Générer des données de test pour tester l'affichage en rouge
 * des quantités problématiques dans le tableau des produits
 * 
 * UTILISATION : Exécuter depuis Developer Console ou VS Code
 * 
 * ========================================
 */
public class TestDataGenerator {
    
    /**
     * Méthode pour créer des données de test avec problème de stock
     * 
     * Cette méthode crée :
     * 1. Un compte de test
     * 2. Une opportunité de test
     * 3. Des produits avec des stocks insuffisants
     * 4. Des lignes de produits qui dépassent le stock disponible
     */
    public static void createTestDataWithStockIssues() {
        
        try {
            // ========================================
            // ÉTAPE 1 : CRÉER UN COMPTE DE TEST
            // ========================================
            
            Account testAccount = new Account(
                Name = 'Test Account - Stock Issues',
                Type = 'Customer'
            );
            insert testAccount;
            System.debug('Compte créé: ' + testAccount.Id);
            
            // ========================================
            // ÉTAPE 2 : CRÉER UNE OPPORTUNITÉ DE TEST
            // ========================================
            
            // Récupérer le pricebook standard
            Pricebook2 standardPricebook = [
                SELECT Id 
                FROM Pricebook2 
                WHERE IsStandard = true 
                LIMIT 1
            ];
            
            Opportunity testOpportunity = new Opportunity(
                Name = 'Test Opportunity - Stock Issues',
                AccountId = testAccount.Id,
                StageName = 'Prospecting',
                CloseDate = Date.today().addDays(30),
                Amount = 10000,
                Pricebook2Id = standardPricebook.Id  // Ajouter le pricebook
            );
            insert testOpportunity;
            System.debug('Opportunité créée: ' + testOpportunity.Id);
            
            // ========================================
            // ÉTAPE 3 : CRÉER DES PRODUITS AVEC STOCK INSUFFISANT
            // ========================================
            
            List<Product2> products = new List<Product2>();
            
            // Produit 1 : Stock très faible
            Product2 product1 = new Product2(
                Name = 'Produit Test 1 - Stock Faible',
                IsActive = true,
                QuantityInStock__c = 2  // Stock très faible
            );
            products.add(product1);
            
            // Produit 2 : Stock normal mais quantité commandée élevée
            Product2 product2 = new Product2(
                Name = 'Produit Test 2 - Quantité Élevée',
                IsActive = true,
                QuantityInStock__c = 5  // Stock normal
            );
            products.add(product2);
            
            // Produit 3 : Stock suffisant (pour comparaison)
            Product2 product3 = new Product2(
                Name = 'Produit Test 3 - Stock Suffisant',
                IsActive = true,
                QuantityInStock__c = 100  // Stock suffisant
            );
            products.add(product3);
            
            insert products;
            System.debug('Produits créés: ' + products.size());
            
            // ========================================
            // ÉTAPE 4 : CRÉER DES ENTREES DE PRICEBOOK
            // ========================================
            
            List<PricebookEntry> pricebookEntries = new List<PricebookEntry>();
            
            for (Product2 product : products) {
                PricebookEntry entry = new PricebookEntry(
                    Pricebook2Id = standardPricebook.Id,
                    Product2Id = product.Id,
                    UnitPrice = 1000,
                    IsActive = true
                );
                pricebookEntries.add(entry);
            }
            
            insert pricebookEntries;
            System.debug('Pricebook entries créées: ' + pricebookEntries.size());
            
            // ========================================
            // ÉTAPE 5 : CRÉER DES LIGNES DE PRODUITS PROBLÉMATIQUES
            // ========================================
            
            List<OpportunityLineItem> lineItems = new List<OpportunityLineItem>();
            
            // Ligne 1 : Quantité (5) > Stock (2) = PROBLÈME
            OpportunityLineItem lineItem1 = new OpportunityLineItem(
                OpportunityId = testOpportunity.Id,
                Product2Id = products[0].Id,
                Quantity = 5,  // Quantité supérieure au stock
                UnitPrice = 1000
            );
            lineItems.add(lineItem1);
            
            // Ligne 2 : Quantité (10) > Stock (5) = PROBLÈME
            OpportunityLineItem lineItem2 = new OpportunityLineItem(
                OpportunityId = testOpportunity.Id,
                Product2Id = products[1].Id,
                Quantity = 10,  // Quantité supérieure au stock
                UnitPrice = 1000
            );
            lineItems.add(lineItem2);
            
            // Ligne 3 : Quantité (2) < Stock (100) = PAS DE PROBLÈME
            OpportunityLineItem lineItem3 = new OpportunityLineItem(
                OpportunityId = testOpportunity.Id,
                Product2Id = products[2].Id,
                Quantity = 2,  // Quantité inférieure au stock
                UnitPrice = 1000
            );
            lineItems.add(lineItem3);
            
            insert lineItems;
            System.debug('Lignes de produits créées: ' + lineItems.size());
            
            // ========================================
            // ÉTAPE 6 : AFFICHER LES RÉSULTATS
            // ========================================
            
            System.debug('=== DONNÉES DE TEST CRÉÉES ===');
            System.debug('Compte: ' + testAccount.Name + ' (' + testAccount.Id + ')');
            System.debug('Opportunité: ' + testOpportunity.Name + ' (' + testOpportunity.Id + ')');
            System.debug('Produits créés:');
            for (Product2 product : products) {
                System.debug('- ' + product.Name + ' (Stock: ' + product.QuantityInStock__c + ')');
            }
            System.debug('Lignes de produits créées:');
            for (OpportunityLineItem item : lineItems) {
                System.debug('- Quantité: ' + item.Quantity + ' pour ' + item.Product2Id);
            }
            
            System.debug('=== INSTRUCTIONS DE TEST ===');
            System.debug('1. Allez sur l\'opportunité: ' + testOpportunity.Id);
            System.debug('2. Vérifiez que le composant opportunityLineItems est affiché');
            System.debug('3. Les 2 premières lignes devraient avoir des quantités en rouge');
            System.debug('4. La 3ème ligne devrait être normale');
            
        } catch (Exception e) {
            System.debug('Erreur lors de la création des données de test: ' + e.getMessage());
            System.debug('Stack trace: ' + e.getStackTraceString());
        }
    }
    
    /**
     * Méthode pour nettoyer les données de test
     */
    public static void cleanupTestData() {
        try {
            // Supprimer les opportunités de test
            List<Opportunity> testOpportunities = [
                SELECT Id 
                FROM Opportunity 
                WHERE Name LIKE 'Test Opportunity%'
            ];
            
            if (!testOpportunities.isEmpty()) {
                delete testOpportunities;
                System.debug('Opportunités de test supprimées: ' + testOpportunities.size());
            }
            
            // Supprimer les comptes de test
            List<Account> testAccounts = [
                SELECT Id 
                FROM Account 
                WHERE Name LIKE 'Test Account%'
            ];
            
            if (!testAccounts.isEmpty()) {
                delete testAccounts;
                System.debug('Comptes de test supprimés: ' + testAccounts.size());
            }
            
            // Supprimer les produits de test
            List<Product2> testProducts = [
                SELECT Id 
                FROM Product2 
                WHERE Name LIKE 'Produit Test%'
            ];
            
            if (!testProducts.isEmpty()) {
                delete testProducts;
                System.debug('Produits de test supprimés: ' + testProducts.size());
            }
            
            System.debug('Nettoyage terminé');
            
        } catch (Exception e) {
            System.debug('Erreur lors du nettoyage: ' + e.getMessage());
        }
    }
}
