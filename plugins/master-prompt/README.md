# master-prompt

Barre au-dessus de la zone de saisie de Claude Code (terminal, onglet Code de l'application Claude, VS Code). Pour réécrire une demande en prompt d'expert, utilisez le skill `master-prompt` (`/master-prompt`).

- **Deux anneaux** : pourcentage restant de la limite de 5 heures et de 7 jours, avec l'heure de remise à zéro. Mis à jour après chaque réponse. Visibles seulement avec un abonnement Claude (Pro, Max, Team).

## Installer

Dans Claude Code, sur votre ordinateur :

```
/plugin install master-prompt --marketplace thierrycosse-rgb/CLaude-Skill
```

Répondez `y` pour ajouter la source, puis choisissez la portée « user » pour l'avoir dans tous vos projets.

## Désactiver

`/plugin`, puis désactiver `master-prompt`. Ou `claude plugin disable master-prompt`.
