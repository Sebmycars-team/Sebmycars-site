# SebMyCars - version reconstruite

Site reconstruit depuis zéro avec:
- estimation IA locale basée sur une grille de prix,
- décision automatique réparation/remplacement (notamment pour l'aile),
- boutons de suivi atelier 100% utilisables,
- fallback automatique local si l'API n'est pas disponible (GitHub Pages / Netlify OK).

## Lancer en local (avec API Node)
```bash
npm start
```
Puis ouvrir `http://localhost:4173`.

## Déployer sur GitHub Pages / Netlify (sans backend)
Le site fonctionne directement grâce au fallback local dans `script.js`.

## Option: brancher une API distante
Si vous avez une API déployée:
```js
localStorage.setItem('sebmycars_api_base', 'https://votre-backend.exemple.com');
```
Puis rechargez la page. Le front appellera `https://votre-backend.exemple.com/api/estimate`.

## IA d'estimation (logique)
Entrée:
- `brand`, `model`, `year`
- `zone`
- `scratchDepth` (`legere|moyenne|profonde`)
- `dentCm` (nombre)
- `partCracked` (bool)

Sortie:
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
