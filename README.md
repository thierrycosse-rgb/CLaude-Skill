# CLaude-Skill

Skills pour Claude Code et claude.ai.

| Skill | Rôle | Déclenchement |
|---|---|---|
| `grill-me` | Met un plan à l'épreuve, une question à la fois. | `/grill-me`, « challenge mon plan » |
| `humanizer` | Retire les tics d'écriture IA d'un texte sans en changer le fond. | Automatique sur tout texte rédigé, ou `/humanizer` |
| `find-skills` | Cherche un skill existant sur le catalogue skills.sh, le vérifie, puis l'installe : avec `npx skills` dans Claude Code, ou en préparant un .zip à importer sur claude.ai. | `/find-skills`, « existe-t-il un skill pour… » |
| `notice` | Fait relire un document anonymisé par ChatGPT (Codex), Gemini (Antigravity) et Grok, puis compare leurs avis. Claude Code sous Windows uniquement : les trois outils doivent être installés et connectés sur le PC. | `/notice`, « trois avis » |
| `master-prompt` | Réécrit une demande en prompt d'expert (rôle, contexte, public, livrable, contraintes), la montre, puis l'exécute. Pour les discussions classiques, là où la barre du mod n'existe pas. | `/master-prompt <demande>`, « passe ça en prompt d'expert » |

## Mods

| Mod | Rôle |
|---|---|
| `master-prompt` | Barre au-dessus de la saisie : bouton qui réécrit votre demande en prompt d'expert (Haiku) puis l'envoie, et anneaux des limites 5 h et 7 jours. Voir `plugins/master-prompt/README.md`. |

Chaque skill est dans `.agents/skills/<nom>/SKILL.md`. Le lien `.claude/skills/<nom>` permet à Claude Code de la trouver.

## Installer sur un PC (Windows)

Dans PowerShell :

```powershell
git clone https://github.com/thierrycosse-rgb/CLaude-Skill.git "$env:USERPROFILE\Documents\CLaude-Skill"
```

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null; Copy-Item "$env:USERPROFILE\Documents\CLaude-Skill\.agents\skills\*" "$env:USERPROFILE\.claude\skills" -Recurse -Force
```

Pour une mise à jour : `git pull` dans le dossier du dépôt, puis relancer la seconde commande.
Les réglages communs (`CLAUDE.md`, sous-agents) sont dans le dépôt
[Claude-agents](https://github.com/thierrycosse-rgb/Claude-agents).
