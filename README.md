# EpiSim 1.8Ω — Package complet

Ce dossier contient une structure de simulation épidémiologique modulaire (modèle SEIR avec paramètre de résistance/atténuation Ω) prête à être exécutée en Python.

## Contenu
- `src/episim.py` : moteur de simulation SEIR-Ω (intégration RK4 / Euler explicite) et export CSV/JSON.
- `data/config_default.json` : paramètres par défaut du scénario.
- `docs/MODELE.md` : équations et notes d'utilisation.

## Exécution
```bash
python3 src/episim.py --config data/config_default.json --out results.csv
```
