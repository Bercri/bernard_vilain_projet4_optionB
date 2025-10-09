# PROJET SALESFORCE - OPTION B
## Création d'une organisation Salesforce pour votre entreprise

**Nom :** Bernard Vilain  
**Option :** B (Cas fictif)  
**Date de démarrage :** Janvier 2025  
**Livrable :** Repository GitHub  

---

## 🔗 LIEN VERS LE REPOSITORY GITHUB

**Repository complet :** https://github.com/Bercri/bernard_vilain_projet4_optionB.git

---

## 📊 CONTENU DU PROJET

### **Fonctionnalités implémentées :**

#### 1. **Profils utilisateur**
- ✅ **System Administrator** : Accès complet au champ QuantityInStock__c
- ✅ **Commercial** : Accès en lecture seule au champ QuantityInStock__c

#### 2. **Composant Lightning Web Component (LWC)**
- ✅ Affichage des produits d'opportunité avec colonnes :
  - Nom du produit (Product2.Name)
  - Prix unitaire (UnitPrice)
  - Prix total (TotalPrice)
  - Quantité (Quantity)
  - Quantité en stock (QuantityInStock__c)
- ✅ Boutons d'action conditionnels selon le profil :
  - **Supprimer** : Visible pour tous les profils
  - **Voir produit** : Visible uniquement pour System Administrator
- ✅ Gestion des états :
  - Message par défaut quand aucun produit
  - Indicateurs visuels d'erreur (rouge) pour les problèmes de quantité
  - Bannière d'alerte orange pour les erreurs de stock

#### 3. **Classes Apex**
- ✅ **OpportunityLineItemController** : Méthodes @AuraEnabled
  - `getOpportunityLineItems()` : Récupération des lignes de produit
  - `deleteOpportunityLineItem()` : Suppression d'une ligne
  - `updateProductStock()` : Mise à jour du stock
  - `getUserProfile()` : Récupération du profil utilisateur
- ✅ **OpportunityLineItemControllerTest** : Tests unitaires complets
- ✅ **DataCreationScript** : Script de création de données de test

#### 4. **Internationalisation**
- ✅ Labels personnalisés en français et anglais
- ✅ Support multilingue pour tous les textes de l'interface

#### 5. **Documentation**
- ✅ **Plus de 2000 lignes de commentaires détaillés**
- ✅ Explication de chaque ligne de code
- ✅ Contexte métier et technique
- ✅ Bonnes pratiques Salesforce

---

## 🛠️ TECHNOLOGIES UTILISÉES

- **Salesforce CLI (SFDX)**
- **Lightning Web Components (LWC)**
- **Apex** avec annotations @AuraEnabled
- **SOQL** pour les requêtes de données
- **SLDS** (Salesforce Lightning Design System)
- **Custom Labels** pour l'internationalisation
- **Git** pour le versioning

---

## 📁 STRUCTURE DU PROJET

```
force-app/main/default/
├── classes/                    # Classes Apex
│   ├── DataCreationScript.cls
│   ├── OpportunityLineItemController.cls
│   └── OpportunityLineItemControllerTest.cls
├── lwc/                       # Composants Lightning Web Component
│   └── opportunityLineItems/
│       ├── opportunityLineItems.js
│       ├── opportunityLineItems.html
│       ├── opportunityLineItems.css
│       └── opportunityLineItems.js-meta.xml
├── profiles/                  # Profils utilisateur
│   ├── System_Administrator.profile-meta.xml
│   └── Commercial.profile-meta.xml
├── labels/                    # Labels personnalisés
│   └── CustomLabels.labels-meta.xml
└── objects/                   # Objets personnalisés
    └── Product2/
        ├── fields/
        └── listViews/
```

---

## 🚀 DÉPLOIEMENT

Le projet est prêt pour le déploiement dans un environnement Salesforce via :

```bash
sf project deploy start -d force-app/main/default
```

---

## ✅ CONFORMITÉ AU CAHIER DES CHARGES

- ✅ Profils avec permissions granulaires
- ✅ Composant LWC fonctionnel avec gestion d'erreurs
- ✅ Classes Apex avec tests unitaires
- ✅ Internationalisation complète
- ✅ Documentation exhaustive
- ✅ Architecture respectant les bonnes pratiques Salesforce

---

**Repository GitHub :** https://github.com/Bercri/bernard_vilain_projet4_optionB.git  
**Date de création :** Janvier 2025  
**Statut :** Complet et fonctionnel

