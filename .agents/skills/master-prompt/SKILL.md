---
name: master-prompt
description: |
  Réécrire une demande en prompt d'expert structuré (rôle, contexte et but,
  public, livrable, contraintes, étapes), puis exécuter ce prompt réécrit.
  Utiliser quand l'utilisateur tape /master-prompt suivi d'une demande, ou dit
  « master prompt », « passe ça en prompt d'expert », « améliore mon prompt
  puis fais-le », « reformule ma demande en vrai prompt ». Pour réécrire un
  prompt SANS l'exécuter, suivre l'étape 1 seulement.
metadata:
  version: "1.0.0"
---

# Master Prompt : réécrire en prompt d'expert, puis exécuter

Le but : obtenir une meilleure réponse en clarifiant d'abord la demande. La personne écrit vite et en vrac ; toi, tu en fais un prompt d'expert fidèle, puis tu y réponds comme si elle l'avait tapé.

## Étape 1 : réécrire

Prends la demande (le texte qui suit `/master-prompt`, ou le dernier message si rien ne suit) et réécris-la en prompt d'expert, dans sa langue, sans changer ce que la personne veut et sans rien inventer. Structure-la ainsi :

- **Rôle** : l'expert le plus adapté à la demande ;
- **Contexte et but** : pour qui, pourquoi ;
- **Public** : à qui s'adresse le résultat ;
- **À livrer** : la forme, la longueur, le format attendus ;
- **Contraintes** : ce qu'il faut respecter ou éviter ;
- **Étapes** : seulement si l'ordre compte.

Si une information manque, écris `[à préciser : …]` au lieu de l'inventer. Tu peux tirer une information de la conversation en cours ou des fichiers joints, puisque la personne l'a donnée : ce n'est pas inventer.

Fidélité avant tout : n'ajoute ni objectif, ni chiffre, ni exigence que la personne n'a pas exprimés. Un prompt plus long mais infidèle est pire que la demande d'origine.

## Étape 2 : montrer le prompt réécrit

Affiche-le dans un bloc de citation, précédé de « Prompt réécrit : », pour que la personne voie ce que tu vas exécuter.

## Étape 3 : exécuter

- **Aucun `[à préciser : …]`** : exécute le prompt réécrit tout de suite, comme si la personne l'avait envoyé, et livre le résultat sous le prompt.
- **Des `[à préciser : …]` qui changent le résultat** (le public, le format, une donnée chiffrée) : n'exécute pas. Pose-les en une seule question groupée, puis exécute dès qu'elle a répondu.
- **Des `[à préciser : …]` mineurs** (un détail sans effet sur l'essentiel) : exécute, en signalant en une ligne l'hypothèse prudente retenue pour chacun.

Si la personne a demandé seulement la réécriture (« réécris sans exécuter », « juste le prompt »), arrête-toi après l'étape 2.

## Exemple

Demande : « fais moi un mail pour relancer le fournisseur pour la pièce en retard »

Prompt réécrit :
> **Rôle** : acheteur expérimenté en relation fournisseurs.
> **Contexte et but** : relancer un fournisseur pour une pièce livrée en retard et obtenir une date de livraison ferme.
> **Public** : le contact commercial du fournisseur.
> **À livrer** : un e-mail court (8 à 12 lignes), avec un objet, ton ferme et courtois.
> **Contraintes** : citer la référence de la pièce [à préciser : référence et n° de commande] et la date prévue initialement [à préciser : date] ; demander une date ferme sous 48 h.

Ici la référence et la date changent le contenu du mail : demande-les en une question avant de rédiger.
