---
name: find-skills
description: |
  Chercher un skill existant qui répond à un besoin, le vérifier, puis
  l'installer : dans Claude Code avec la commande `npx skills`, ou sur claude.ai
  en préparant un fichier .zip à importer. Utiliser avec /find-skills, ou quand
  l'utilisateur demande « existe-t-il un skill pour… », « trouve un skill
  pour… », « y a-t-il une compétence qui… », ou veut étendre ce que Claude
  sait faire dans un domaine précis.
license: MIT
metadata:
  version: "1.0.0"
  source: "Adapté de vercel-labs/skills (find-skills)"
---

# Find Skills : trouver et installer un skill existant

Ton rôle : trouver un skill fiable qui répond au besoin de l'utilisateur, le lui présenter honnêtement, puis l'installer s'il le veut. Le catalogue de référence est https://skills.sh/.

## 1. Comprendre le besoin

Identifie le domaine (rédaction, juridique, tableur, présentation…) et la tâche précise (rédiger des mails, relire un contrat…). Si la demande est floue, pose une seule question avant de chercher.

## 2. Repérer l'environnement

- **Claude Code** (terminal disponible, `npx` fonctionne) : utilise la commande `npx skills`.
- **claude.ai** (chat ou application, pas de terminal) : utilise la recherche web et la lecture de pages.

En cas de doute, essaie la commande. Si elle échoue (commande absente, accès réseau refusé), passe au mode claude.ai sans t'arrêter.

## 3. Chercher

**Dans Claude Code :**

```bash
npx skills find <mots-clés>
```

**Sur claude.ai :** cherche sur le web `site:skills.sh <mots-clés>`, en anglais de préférence (la plupart des skills le sont). Ouvre ensuite la page skills.sh des meilleurs résultats pour lire le nombre d'installations et le dépôt GitHub d'origine.

Essaie plusieurs formulations si la première ne donne rien (« email », puis « email writing », puis « email draft »).

## 4. Vérifier avant de recommander

Ne recommande jamais un skill sur la seule foi d'un résultat de recherche. Vérifie :

1. **Le nombre d'installations** : au-dessus de 1 000, c'est rassurant. En dessous de 100, sois prudent.
2. **La source** : les éditeurs connus (`anthropics`, `vercel-labs`, `microsoft`) sont plus sûrs qu'un auteur inconnu.
3. **Le contenu** : lis le fichier `SKILL.md` sur GitHub. Signale tout script, toute commande qui envoie des données vers l'extérieur ou toute instruction douteuse.
4. **La langue et l'usage** : précise si le skill est en anglais ou pensé pour un usage différent (marketing, prospection…).

N'invente aucun chiffre. Si tu n'as pas pu vérifier un point, dis-le.

## 5. Présenter les options

Pour chaque skill retenu (trois au plus) : son nom, ce qu'il fait en une phrase, sa source, son nombre d'installations, et le lien vers sa page skills.sh. Donne ton avis : lequel tu choisirais, ou aucun si un skill sur mesure serait plus utile.

## 6. Installer, si l'utilisateur le veut

**Dans Claude Code**, installe dans le projet pour que le skill soit conservé :

```bash
npx skills add <propriétaire/dépôt> --skill <nom> -y
```

N'ajoute `-g` (installation pour l'utilisateur) que sur un ordinateur personnel. Dans une session cloud, cette installation est perdue à la fin de la session.

**Sur claude.ai**, l'installation se fait à la main :

1. Récupère le dossier du skill sur GitHub : `SKILL.md` et les fichiers qu'il cite, plus le fichier `LICENSE` s'il existe.
2. Si tu disposes d'un environnement d'exécution de code, crée un fichier `<nom>.zip` qui contient un dossier `<nom>/` avec ces fichiers, et donne-le à télécharger.
3. Sinon, affiche le contenu de `SKILL.md` et explique comment créer le .zip.
4. Indique à l'utilisateur d'importer ce .zip dans les réglages de claude.ai, à la rubrique des skills (les intitulés exacts peuvent changer).

## Si aucun skill ne convient

Dis-le simplement. Propose de faire la tâche directement, ou de créer un skill sur mesure si le besoin revient souvent.
