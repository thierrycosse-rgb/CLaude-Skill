# CLaude-Skill

Skills pour Claude Code et claude.ai.

| Skill | Rôle | Déclenchement |
|---|---|---|
| `grill-me` | Met un plan à l'épreuve, une question à la fois. | `/grill-me`, « challenge mon plan » |
| `humanizer` | Retire les tics d'écriture IA d'un texte sans en changer le fond. | Automatique sur tout texte rédigé, ou `/humanizer` |
| `find-skills` | Cherche et installe des skills existants sur le catalogue skills.sh (source : vercel-labs/skills). Bloqué dans les sessions cloud, où skills.sh n'est pas autorisé : à utiliser depuis Claude Code sur le PC. | `/find-skills`, « existe-t-il un skill pour… » |
| `notice` | Fait relire un document anonymisé par ChatGPT (Codex), Gemini (Antigravity) et Grok, puis compare leurs avis. Claude Code sous Windows uniquement : les trois outils doivent être installés et connectés sur le PC. | `/notice`, « trois avis » |

Chaque skill est dans `.agents/skills/<nom>/SKILL.md`. Le lien `.claude/skills/<nom>` permet à Claude Code de la trouver.
