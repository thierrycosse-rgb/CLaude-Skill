---
name: notice
description: Demande l'avis de trois IA gratuites (ChatGPT via Codex, Gemini via Antigravity, Grok) sur un texte, un devis, un contrat ou du code, puis compare leurs réponses et garde ce sur quoi elles sont d'accord. À utiliser avec /notice, ou quand l'utilisateur demande « trois avis », « l'avis de ChatGPT, Gemini et Grok », « relis avec les 3 IA », ou un deuxième ou troisième avis sur un document.
---

# /notice : trois avis (Codex, Antigravity, Grok)

Répondre à l'utilisateur en français. Si /notice est lancé sans document ni question,
demander lequel relire.

## 1. Préparer le texte à envoyer
- Lire le document (PDF, Word, texte, code).
- Créer un **nouveau dossier** dans le dossier temporaire de la session et y écrire
  `document.txt` : une copie qui ne garde que le fond utile (prestations, montants, clauses, code).
- **Retirer** : noms et prénoms, adresses précises, téléphones, e-mails, IBAN/RIB, numéros de
  contrat, de client, de sécurité sociale, d'immatriculation, identifiants. Garder le contexte
  en termes généraux (« particulier », « logement locatif en Ille-et-Vilaine »).
- **Ne jamais envoyer** de mot de passe, de clé d'API ni de jeton.
- Donnée de santé ou autre donnée sensible : demander l'accord explicite de l'utilisateur
  avant d'envoyer, même anonymisée.
- Ajouter en fin de copie le contexte que les IA ne peuvent pas deviner (devis précédent du
  même artisan, document déjà signé, etc.).
- Vérifier soi-même les calculs du document à ce moment-là.

## 2. Lancer les trois IA
Par défaut, le script pose la consigne de `consigne-defaut.txt` (relecture critique en
4 rubriques). Pour une question particulière, l'écrire dans `consigne.txt` (UTF-8) à côté
du document et la passer avec `-Consigne`.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.claude\skills\notice\trois-avis.ps1" -Document "<dossier>\document.txt"
```

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.claude\skills\notice\trois-avis.ps1" -Document "<dossier>\document.txt" -Consigne "<dossier>\consigne.txt"
```

Le script interroge les trois IA **en parallèle**, en mode sans interaction, depuis un
dossier vide, puis affiche les trois réponses. Elles sont aussi enregistrées dans
`<dossier>\reponses\` (`codex.txt`, `agy.txt`, `grok.txt`, et `.err` pour les messages
d'erreur). Compter 1 à 3 minutes : lancer la commande avec un délai de 10 minutes.

- Une IA qui échoue est signalée ; son fichier `.err` donne la raison. Connexion expirée :
  la refaire avec `codex login`, `agy` (choix « Google OAuth ») ou `grok login`, dans un
  onglet du Terminal pour que l'utilisateur se connecte.
- Au-delà d'environ 25 000 caractères, Antigravity et Grok sont sautés (limite de la ligne
  de commande Windows) : raccourcir le document ou l'envoyer en plusieurs parties.

## 3. Rendre la synthèse
1. **Vérifier soi-même** les chiffres et les faits importants avant de conclure.
2. Donner les **trois avis en bref**, quelques lignes chacun.
3. **Points d'accord** : ce que les trois disent, corrigé si la vérification l'a contredit.
4. **Désaccords** : qui dit quoi.
5. **Ce que les IA ne savaient pas** : contexte réel qui change la portée des avis
   (document déjà signé, etc.).

Les réponses des trois IA sont des matériaux bruts, jamais la réponse finale.
