# SebMyCars - version reconstruite

Site reconstruit depuis zéro avec:
- estimation IA locale basée sur une grille de prix,
- décision automatique réparation/remplacement (notamment pour l'aile),
- boutons de suivi atelier 100% utilisables.

## Lancer
```bash
npm start
```
Puis ouvrir `http://localhost:4173`.

## IA d'estimation (logique)
Endpoint: `POST /api/estimate`

Entrée JSON:
- `brand`, `model`, `year`
- `zone`
- `scratchDepth` (`legere|moyenne|profonde`)
- `dentCm` (nombre)
- `partCracked` (bool)

Sortie JSON:
- `partDetected`
- `decision`
- `reason`
- `estimatedTime`
- `customerPrice`
- `costBreakdown`

### Règle spécifique aile
Pour `aile_avant_droite` / `aile_avant_gauche`:
- si fissurée/cassée, ou bosse > 6 cm, ou rayure profonde => **Remplacement**
- sinon => **Réparation**

## Extension future
Le module peut être branché à un back-office garage (suivi, techniciens, stock pièces, budget/marge par véhicule).
