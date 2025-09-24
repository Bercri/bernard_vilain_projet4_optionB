/**
 * ========================================
 * CLASSE : DataCreationScript
 * ========================================
 * 
 * OBJECTIF : Cette classe sert à créer des données de test pour l'organisation Salesforce
 * Elle crée automatiquement des produits, des catalogues de prix et des entrées de prix
 * 
 * UTILISATION : Cette classe est appelée manuellement pour peupler l'organisation avec des données de démonstration
 * 
 * DONNÉES CRÉÉES :
 * - 1 Catalogue de prix personnalisé "Liste des prix - FRANCE"
 * - 5 Produits automobiles (Tesla, Ford, Audi, Toyota, Honda)
 * - Des entrées de prix pour chaque produit dans les deux catalogues
 * 
 * GESTION DES DOUBLONS : La classe vérifie si les données existent déjà avant de les créer
 * ========================================
 */
public class DataCreationScript {
    
    /**
     * ========================================
     * MÉTHODE : createData()
     * ========================================
     * 
     * OBJECTIF : Méthode principale qui orchestre la création de toutes les données de test
     * 
     * ÉTAPES :
     * 1. Créer ou récupérer le catalogue de prix personnalisé
     * 2. Créer les produits automobiles (en évitant les doublons)
     * 3. Créer les entrées de prix pour chaque produit dans les deux catalogues
     * 
     * VISIBILITÉ : public static (peut être appelée depuis n'importe où)
     * ========================================
     */
    public static void createData() {
        
        // ========================================
        // ÉTAPE 1 : GESTION DU CATALOGUE DE PRIX PERSONNALISÉ
        // ========================================
        
        // Vérifier si le catalogue "Liste des prix - FRANCE" existe déjà dans l'organisation
        // On fait une requête SOQL pour chercher un Pricebook2 avec ce nom exact
        List<Pricebook2> existingPbs = [SELECT Id FROM Pricebook2 WHERE Name='Liste des prix - FRANCE'];
        
        // Variable pour stocker la référence du catalogue (qu'il soit nouveau ou existant)
        Pricebook2 pb;
        
        // Si aucun catalogue avec ce nom n'existe (la liste est vide)
        if (existingPbs.isEmpty()) {
            // Créer un nouveau catalogue de prix
            // Name : nom affiché dans l'interface utilisateur
            // IsActive : true = le catalogue est actif et peut être utilisé
            pb = new Pricebook2(Name='Liste des prix - FRANCE', IsActive=true);
            insert pb; // Insérer le nouveau catalogue dans la base de données
        } else {
            // Si le catalogue existe déjà, récupérer sa référence
            // existingPbs[0] = premier (et seul) élément de la liste
            pb = existingPbs[0];
        }

        // ========================================
        // ÉTAPE 2 : CRÉATION DES PRODUITS AUTOMOBILES
        // ========================================
        
        // Liste qui contiendra tous les nouveaux produits à créer
        List<Product2> products = new List<Product2>();
        
        // Liste des codes SKU (Stock Keeping Unit) des produits qu'on veut créer
        // SKU = identifiant unique du produit (comme un code-barres)
        List<String> skus = new List<String>{'TES-MS-2022', 'FORD-MM-2022', 'AUDI-ET-2022', 'TOY-CH-2022', 'HON-CIV-2022'};
        
        // Vérifier quels produits existent déjà dans l'organisation
        // On récupère tous les produits qui ont un SKU dans notre liste
        List<Product2> existingProducts = [SELECT Id, StockKeepingUnit FROM Product2 WHERE StockKeepingUnit IN :skus];
        
        // Créer un Set (collection sans doublons) des SKU existants
        // Set est plus rapide pour les recherches que List
        Set<String> existingSKUs = new Set<String>();
        
        // Parcourir tous les produits existants et ajouter leurs SKU au Set
        for (Product2 p : existingProducts) {
            existingSKUs.add(p.StockKeepingUnit);
        }
        
        // ========================================
        // CRÉATION DU PRODUIT TESLA MODEL S
        // ========================================
        
        // Vérifier si le Tesla n'existe pas déjà (en vérifiant son SKU)
        if (!existingSKUs.contains('TES-MS-2022')) {
            // Créer un nouvel objet Product2 avec toutes les propriétés
            products.add(new Product2(
                Name='Tesla Model S',                    // Nom affiché du produit
                ProductCode='TES-MS',                    // Code produit (différent du SKU)
                Description='Voiture électrique haut de gamme avec une autonomie de 652 km et une accélération de 0 à 100 km/h en 2,5 secondes', // Description détaillée
                Family='Voitures électriques',           // Famille de produits (pour catégoriser)
                StockKeepingUnit='TES-MS-2022',         // SKU unique
                QuantityInStock__c=50                    // Quantité en stock (champ personnalisé)
            ));
        }
        
        // ========================================
        // CRÉATION DU PRODUIT FORD MUSTANG MACH-E
        // ========================================
        
        if (!existingSKUs.contains('FORD-MM-2022')) {
            products.add(new Product2(
                Name='Ford Mustang Mach-E', 
                ProductCode='FORD-MM', 
                Description='SUV électrique avec une autonomie de 491 km et une accélération de 0 à 100 km/h en 3,7 secondes', 
                Family='Voitures électriques', 
                StockKeepingUnit='FORD-MM-2022', 
                QuantityInStock__c=75
            ));
        }
        
        // ========================================
        // CRÉATION DU PRODUIT AUDI E-TRON
        // ========================================
        
        if (!existingSKUs.contains('AUDI-ET-2022')) {
            products.add(new Product2(
                Name='Audi e-Tron', 
                ProductCode='AUDI-ET', 
                Description='SUV électrique avec une autonomie de 436 km et une accélération de 0 à 100 km/h en 5,7 secondes', 
                Family='Voitures électriques', 
                StockKeepingUnit='AUDI-ET-2022', 
                QuantityInStock__c=100
            ));
        }
        
        // ========================================
        // CRÉATION DU PRODUIT TOYOTA COROLLA HYBRIDE
        // ========================================
        
        if (!existingSKUs.contains('TOY-CH-2022')) {
            products.add(new Product2(
                Name='Toyota Corolla Hybride', 
                ProductCode='TOY-CH', 
                Description='Voiture hybride compacte avec une consommation de carburant de 4,2 L/100 km et une puissance de 122 ch', 
                Family='Voitures hybrides', 
                StockKeepingUnit='TOY-CH-2022', 
                QuantityInStock__c=150
            ));
        }
        
        // ========================================
        // CRÉATION DU PRODUIT HONDA CIVIC
        // ========================================
        
        if (!existingSKUs.contains('HON-CIV-2022')) {
            products.add(new Product2(
                Name='Honda Civic', 
                ProductCode='HON-CIV', 
                Description='Voiture compacte avec une consommation de carburant de 6,2 L/100 km et une puissance de 158 ch', 
                Family='Voitures à essence', 
                StockKeepingUnit='HON-CIV-2022', 
                QuantityInStock__c=200
            ));
        }
        
        // ========================================
        // INSERTION DES NOUVEAUX PRODUITS
        // ========================================
        
        // Si on a créé au moins un nouveau produit
        if (!products.isEmpty()) {
            insert products; // Insérer tous les nouveaux produits en une seule opération (plus efficace)
        }

        // ========================================
        // ÉTAPE 3 : RÉCUPÉRATION DE TOUS LES PRODUITS
        // ========================================
        
        // Récupérer TOUS les produits (nouveaux + existants) pour créer les entrées de prix
        // On a besoin de leurs ID pour créer les PricebookEntry
        List<Product2> allProducts = [SELECT Id, StockKeepingUnit FROM Product2 WHERE StockKeepingUnit IN :skus];
        
        // ========================================
        // ÉTAPE 4 : RÉCUPÉRATION DU CATALOGUE STANDARD
        // ========================================
        
        // Récupérer le catalogue de prix standard de Salesforce
        // Chaque organisation a automatiquement un catalogue standard (IsStandard=true)
        // Ce catalogue est obligatoire pour créer des OpportunityLineItem
        Pricebook2 standardPb = [SELECT Id FROM Pricebook2 WHERE IsStandard=true];
        
        // ========================================
        // ÉTAPE 5 : GESTION DES ENTRÉES DE PRIX EXISTANTES
        // ========================================
        
        // Vérifier quelles entrées de prix existent déjà
        // Une PricebookEntry lie un produit à un catalogue avec un prix spécifique
        List<PricebookEntry> existingPbes = [SELECT Id, Pricebook2Id, Product2Id FROM PricebookEntry WHERE Pricebook2Id IN (:standardPb.Id, :pb.Id)];
        
        // Créer un Set des clés existantes pour éviter les doublons
        // Clé = "ID_Catalogue_ID_Produit" (ex: "01p123456789_01q123456789")
        Set<String> existingPbeKeys = new Set<String>();
        
        // Parcourir toutes les entrées existantes et créer leurs clés
        for (PricebookEntry pbe : existingPbes) {
            existingPbeKeys.add(pbe.Pricebook2Id + '_' + pbe.Product2Id);
        }
        
        // Liste qui contiendra toutes les nouvelles entrées de prix à créer
        List<PricebookEntry> pbeList = new List<PricebookEntry>();
        
        // ========================================
        // ÉTAPE 6 : CRÉATION DES ENTRÉES DE PRIX POUR LE CATALOGUE STANDARD
        // ========================================
        
        // Pour chaque produit, créer une entrée de prix dans le catalogue standard
        for (Product2 prod : allProducts) {
            // Créer la clé unique pour cette combinaison catalogue-produit
            String key = standardPb.Id + '_' + prod.Id;
            
            // Si cette entrée n'existe pas déjà
            if (!existingPbeKeys.contains(key)) {
                // Créer une nouvelle entrée de prix
                pbeList.add(new PricebookEntry(
                    Pricebook2Id=standardPb.Id,  // ID du catalogue standard
                    Product2Id=prod.Id,          // ID du produit
                    UnitPrice=25000,             // Prix unitaire (25 000€)
                    IsActive=true                // L'entrée est active
                ));
            }
        }

        // ========================================
        // ÉTAPE 7 : CRÉATION DES ENTRÉES DE PRIX POUR LE CATALOGUE PERSONNALISÉ
        // ========================================
        
        // Pour chaque produit, créer une entrée de prix dans notre catalogue personnalisé
        for (Product2 prod : allProducts) {
            // Créer la clé unique pour cette combinaison catalogue-produit
            String key = pb.Id + '_' + prod.Id;
            
            // Si cette entrée n'existe pas déjà
            if (!existingPbeKeys.contains(key)) {
                // Créer une nouvelle entrée de prix
                pbeList.add(new PricebookEntry(
                    Pricebook2Id=pb.Id,          // ID de notre catalogue personnalisé
                    Product2Id=prod.Id,          // ID du produit
                    UnitPrice=99990,             // Prix unitaire (99 990€) - prix différent pour tester
                    IsActive=true                // L'entrée est active
                ));
            }
        }

        // ========================================
        // ÉTAPE 8 : INSERTION FINALE DES ENTRÉES DE PRIX
        // ========================================
        
        // Si on a créé au moins une nouvelle entrée de prix
        if (!pbeList.isEmpty()) {
            insert pbeList; // Insérer toutes les entrées en une seule opération
        }
        
        // ========================================
        // FIN DE LA MÉTHODE
        // ========================================
        // À ce stade, l'organisation contient :
        // - 1 catalogue personnalisé "Liste des prix - FRANCE"
        // - 5 produits automobiles avec des stocks
        // - 10 entrées de prix (5 pour le catalogue standard + 5 pour le catalogue personnalisé)
    }
}
