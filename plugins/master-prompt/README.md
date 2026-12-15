# master-prompt

Barre au-dessus de la zone de saisie de Claude Code (terminal, onglet Code de l'application Claude, VS Code).

- **Master Prompt** : lit le texte de la zone de saisie, le fait réécrire en prompt d'expert par Haiku (rôle, contexte et but, public, livrable, contraintes, étapes, `[à préciser : …]` pour ce qui manque), puis l'envoie à votre place. Si la réécriture échoue, rien n'est envoyé et votre texte reste dans la zone.
- **Deux anneaux** : pourcentage restant de la limite de 5 heures et de 7 jours, avec l'heure de remise à zéro. Mis à jour après chaque réponse. Visibles seulement avec un abonnement Claude (Pro, Max, Team).

## Installer

Dans Claude Code, sur votre ordinateur :

```
/plugin install master-prompt --marketplace thierrycosse-rgb/CLaude-Skill
```

Répondez `y` pour ajouter la source, puis choisissez la portée « user » pour l'avoir dans tous vos projets.

## Désactiver

 `/plugin`, puis désactiver `master-prompt`. Ou `claude plugin disable master-prompt`.
