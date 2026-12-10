# Guide de démonstration

Scénario pour présenter CryptoQCM pendant l'exposé de cryptographie et sécurité informatique, L3
Informatique de gestion, ENEAM.

Durée conseillée : 12 à 15 minutes, hors questions du jury.

La plateforme et son identité visuelle ont été conçues et développées par NAO DEV.

## Liens en ligne

- Application : https://cryptoqcm-eneam.netlify.app
- API : https://crypto-qcm.onrender.com
- Animation NAO DEV : https://cryptoqcm-eneam.netlify.app/nao-dev-animation.html
- Dépôt GitHub : https://github.com/GNALO26/crypto-qcm

## 1. Objectif de la démonstration

Montrer que la plateforme n'est pas une maquette. Les étudiants créent un compte, passent une
épreuve de vingt questions, reçoivent une correction justifiée et retrouvent leurs notes. La
démonstration illustre aussi trois mesures préventives du cours :

1. Hachage des mots de passe avec Bcrypt et un sel.
2. Session signée par un jeton JWT.
3. Limitation des tentatives de connexion avec express-rate-limit.

## 2. Préparation

### La veille

- Le backend et le frontend sont déjà déployés. Vérifier les deux URL ci-dessus.
- Vérifier `https://crypto-qcm.onrender.com/api/health`.
- Créer un compte de secours et passer une épreuve pour vérifier que les notes s'enregistrent.
- Préparer une capture d'écran de MongoDB Atlas et une capture du message de blocage, au cas où le
  réseau de la salle serait instable.
- Retenir que la base de production actuelle est `test`, sauf si vous avez ajouté `/eneam_crypto`
  dans la variable `MONGO_URI` de Render.

### Trente minutes avant

1. Ouvrir `https://cryptoqcm-eneam.netlify.app` pour réveiller le service Render.
2. Se connecter avec le compte de secours, puis se déconnecter.
3. Ouvrir MongoDB Atlas dans un second onglet, sur la base `test`, collection `users`. Si vous avez
   ajouté `/eneam_crypto` dans la variable Render, ouvrez plutôt `eneam_crypto`.
4. Ouvrir le tableau de bord Render, service `crypto-qcm`, onglet Logs, dans un autre onglet.
4. Préparer un email de démonstration, par exemple `demo.cryptoqcm.10@gmail.com`, et un mot de passe
   solide, par exemple `Demonstration2026!`.
5. Garder le mot de passe correct noté hors de l'écran pour éviter toute confusion pendant la
   manipulation.
6. Si le blocage de connexion a déjà été testé, redémarrer le service Render. Le compteur est en
   mémoire et se réinitialise au redémarrage.

### Règle de sécurité

Ne lancez jamais un script d'attaque automatisé contre le site en production pendant l'exposé. Les
cinq tentatives manuelles prévues ci-dessous suffisent à illustrer le rate limiting. Une attaque
automatisée doit rester sur `localhost`.

## 3. Architecture à expliquer en une minute

```text
Navigateur React sur Netlify
        |
        |  HTTPS et jeton JWT
        v
API Node.js et Express sur Render
        |
        |  Mongoose
        v
MongoDB Atlas
```

Le frontend ne calcule jamais le score. Il envoie les réponses à l'API, qui compare avec le corrigé
stocké en base, enregistre la tentative et renvoie la correction. Cette séparation évite qu'un
étudiant modifie le score depuis la console du navigateur.

## 4. Script de démonstration

### Étape 1. Introduction, une minute

Phrase possible :

> Cette plateforme est destinée aux étudiants de L3 Informatique de gestion de l'ENEAM. Elle
> couvre les huit chapitres du cours, avec seize épreuves de vingt questions. Chaque réponse est
> justifiée. L'étudiant retrouve ensuite ses notes par épreuve. La plateforme applique également
> plusieurs mesures de sécurité que nous avons étudiées.

Montrez rapidement la page d'accueil, le programme et les quatre étapes de la méthode.

### Étape 2. Création de compte, une minute trente

1. Cliquez sur Créer un compte.
2. Saisissez un nom, un email de démonstration et un mot de passe.
3. Montrez l'indicateur de robustesse du mot de passe.
4. Validez.

Phrase possible :

> Le mot de passe est envoyé à l'API, mais il n'est jamais stocké tel quel. Le serveur le transforme
> avec Bcrypt et un sel aléatoire avant de l'enregistrer.

### Étape 3. Preuve du hachage dans MongoDB, deux minutes

1. Connectez-vous, puis ouvrez MongoDB Atlas.
2. Affichez la base `test`, collection `users`. Si vous avez ajouté `/eneam_crypto` dans la variable
   `MONGO_URI` de Render, ouvrez `eneam_crypto`.
3. Ouvrez le document correspondant à l'email de démonstration.
4. Montrez les champs `name`, `email` et `password`.
5. Faites remarquer la valeur du champ `password`.

Phrase possible :

> Le nom et l'email sont lisibles, car ce sont des données nécessaires au fonctionnement. Le mot de
> passe, lui, commence par `$2b$10$`. `$2b$` indique la variante de Bcrypt, `10` le facteur de
> travail. La suite contient le sel et le condensé. Même en tant qu'administrateur de la base, je ne
> peux pas retrouver le mot de passe. La fonction est à sens unique.

Si le jury demande pourquoi `$2b$` et non `$2a$` :

> La bibliothèque utilisée, bcryptjs, produit des condensés `$2b$`. Le principe et la résistance sont
> les mêmes. Le préfixe dépend de l'implémentation.

Précisez que le facteur de travail est configurable par la variable `BCRYPT_ROUNDS`. La plateforme
utilise 10 par défaut pour rester réactive sur l'hébergement gratuit. Le cours recommande un facteur
plus élevé, par exemple 12, lorsque le processeur le permet.

### Étape 4. Connexion et jeton JWT, une minute trente

1. Revenez sur le site et connectez-vous avec l'email et le mot de passe créés.
2. Arrivez sur le tableau de bord.
3. Si le navigateur le permet, ouvrez les outils de développement, onglet Application, Stockage
   local, et montrez la présence du jeton.
4. Ne projetez pas le jeton complet. Montrez seulement qu'il contient trois parties séparées par des
   points.

Phrase possible :

> Après la vérification du mot de passe, l'API signe un jeton JWT. Le navigateur le joint aux
> requêtes suivantes. Le serveur vérifie la signature et la date d'expiration avant de donner accès
> aux notes. La partie centrale du jeton est lisible, mais elle ne contient aucune donnée sensible,
> seulement l'identifiant de l'utilisateur et les dates.

Point d'honnêteté technique à préparer :

> Pour un projet de démonstration, le jeton est conservé dans le stockage local du navigateur. En
> production, un cookie `HttpOnly` et `Secure` réduirait le risque en cas de faille XSS. C'est une
> amélioration que je peux citer.

### Étape 5. Une épreuve et sa correction, deux minutes

1. Ouvrez le chapitre 04, Fonctions de hachage et authentification.
2. Lancez l'épreuve A.
3. Répondez à trois ou quatre questions, dont une que vous savez fausse.
4. Utilisez la palette de navigation pour revenir à une question.
5. Cliquez sur Terminer l'épreuve.
6. Montrez l'avertissement s'il reste des questions sans réponse.
7. Confirmez.

Sur la page de résultat :

- Montrez le score, le pourcentage et la mention.
- Ouvrez une question correcte, puis une question à revoir.
- Lisez la justification.
- Utilisez le filtre À revoir.

Phrase possible :

> La correction ne se limite pas à la bonne lettre. Chaque question possède une justification qui
> rappelle le raisonnement du cours. C'est l'intérêt pédagogique de la plateforme.

### Étape 6. Les notes, une minute

1. Cliquez sur Mes notes.
2. Montrez la moyenne, le meilleur score, le nombre de tentatives.
3. Montrez le filtre par chapitre.
4. Faites remarquer le badge Record sur la meilleure tentative d'une épreuve.

Phrase possible :

> Chaque tentative est conservée. L'étudiant peut refaire une épreuve sans perdre son meilleur
> score. Le suivi se fait épreuve par épreuve, puis chapitre par chapitre.

### Étape 7. Limitation des tentatives, deux minutes

1. Déconnectez-vous.
2. Sur la page de connexion, saisissez le bon email et un mauvais mot de passe.
3. Cliquez sur Se connecter cinq fois de suite.
4. À la sixième tentative, le message apparaît.

Message attendu :

```text
Trop de tentatives. Accès bloqué pour 15 minutes.
```

Phrase possible :

> Les cinq premières tentatives ont été traitées normalement et ont renvoyé une erreur
> d'identifiants. La sixième a été interceptée par le middleware express-rate-limit avant même
> d'atteindre la route de connexion. Le serveur répond 429, Too Many Requests. La fenêtre est de
> quinze minutes et le compteur est lié à l'adresse IP. Les connexions réussies ne sont pas
> comptées.

Pourquoi ce choix :

> Un attaquant qui teste des milliers de mots de passe est ralenti. Un verrouillage par compte et un
> CAPTCHA complètent cette mesure. Le rate limiting seul ne protège pas contre une attaque
> distribuée depuis de nombreuses adresses IP.

Attention : après cette étape, la connexion depuis la même adresse IP est bloquée pendant quinze
minutes. Gardez cette démonstration pour la fin, ou redémarrez Render ensuite.

#### Preuve dans les logs Render

1. Ouvrez Render, service `crypto-qcm`, onglet Logs.
2. Filtrez ou recherchez `[audit]`.
3. Montrez les lignes produites par la démonstration :
   - `[audit] INFO auth.register.success Compte créé: ...`
   - `[audit] INFO auth.login.success Connexion réussie: ...`
   - `[audit] INFO quiz.submit Épreuve 00-A terminée: ...`
   - les cinq lignes `[audit] WARN auth.login.failure ...`
   - `[audit] WARN auth.rate_limit Limite de tentatives de connexion atteinte ... status=429`
   - `[audit] INFO http.request POST /api/auth/login -> 429 ...`
4. Faites remarquer que les emails sont masqués et que les mots de passe et les jetons ne sont
   jamais journalisés.

Une page applicative optionnelle existe aussi à l'adresse `/journal`. Elle nécessite la variable
`ADMIN_LOGS_KEY` sur Render et permet de filtrer, copier et vider le journal. Pour la démonstration,
l'onglet Logs de Render suffit.

### Étape 8. Cas réel, LinkedIn 2012, deux minutes

Faits à présenter :

- En 2012, LinkedIn a subi une fuite de mots de passe. Des millions de condensés ont été publiés sur
  un forum de pirates russophone. L'ampleur a été réévaluée à environ 117 millions de comptes.
- Les mots de passe étaient stockés avec SHA-1, sans sel.
- SHA-1 est rapide. Les cartes graphiques permettent de tester un très grand nombre de candidats par
  seconde.
- Sans sel, deux utilisateurs ayant le même mot de passe avaient exactement le même condensé. Une
  seule table de correspondance pouvait donc servir pour des millions de comptes.
- Les attaques par dictionnaire et les tables précalculées ont permis de casser rapidement les mots
  de passe faibles.

Leçon :

> Avec Bcrypt, un sel aléatoire par utilisateur et un facteur de travail élevé, chaque tentative de
> cassage coûte beaucoup plus cher. Le sel empêche de réutiliser une table pour plusieurs comptes.
> Le facteur de travail ralentit chaque essai. C'est la différence entre un condensé rapide conçu
> pour la vérification d'intégrité et un condensé lent conçu pour stocker des mots de passe.

Nuance à garder :

> Bcrypt ne rend pas un mot de passe faible invincible. Il rend l'attaque suffisamment coûteuse pour
> être dissuasive, surtout si les mots de passe sont longs. D'où l'intérêt des phrases de passe.

### Étape 9. Conclusion, une minute

Phrase possible :

> La plateforme est fonctionnelle de bout en bout : React sur Netlify, API Node sur Render, base
> MongoDB Atlas. Elle applique le hachage avec sel, les jetons signés et la limitation des
> tentatives. Elle montre aussi que la sécurité n'est pas une fonctionnalité isolée : elle se
> répartit entre le navigateur, l'API, la base et les règles d'exploitation.

### Étape 10. Animation NAO DEV, trente secondes

Ouvrez `https://cryptoqcm-eneam.netlify.app/nao-dev-animation.html`, ou cliquez sur le lien Voir
l'animation dans le pied de page. Laissez l'animation se jouer. Le bouton Rejouer permet de la
relancer. La vidéo est disponible au téléchargement depuis la page.

Phrase possible :

> La plateforme et son identité visuelle ont été conçues et développées par NAO DEV.

## 5. Questions probables du jury

### Pourquoi Bcrypt plutôt que SHA-256 ?

SHA-256 est conçu pour être rapide, ce qui aide un attaquant qui teste des milliards de candidats.
Bcrypt est volontairement lent et paramétrable. Il intègre un sel et un facteur de travail. Argon2id
est également un bon choix, souvent recommandé aujourd'hui, surtout pour sa résistance à la
parallélisation par GPU.

### Pourquoi un facteur de travail de 10 et pas 12 ?

Le facteur 12 est plus résistant mais plus lent sur le processeur limité de l'offre gratuite Render.
Le projet conserve la valeur configurable dans `BCRYPT_ROUNDS`. En production, on choisit le facteur
le plus élevé compatible avec un temps de connexion acceptable, souvent 12.

### Pourquoi JWT et pas une session serveur ?

JWT permet une API sans état, simple à déployer entre deux domaines, Netlify et Render. Une session
serveur avec cookie `HttpOnly` est également valable, et parfois plus sûre face au XSS. Le choix
dépend de l'architecture. Ici, JWT simplifie la démonstration et illustre la signature numérique.

### Où est stocké le jeton ?

Dans le stockage local du navigateur. Ce choix est acceptable pour une démonstration, mais il expose
le jeton au XSS. Une version de production utiliserait un cookie `HttpOnly`, `Secure` et
`SameSite`, avec une protection CSRF adaptée.

### Le score peut-il être falsifié côté client ?

Non. Le frontend envoie uniquement les index choisis. L'API compare avec le corrigé stocké en base
et calcule le score. Les bonnes réponses ne sont pas envoyées avant la validation.

### Que se passe-t-il si la base est volée ?

L'attaquant obtient des condensés Bcrypt avec sel. Il doit tester chaque candidat pour chaque
compte, avec un coût de calcul élevé. Les mots de passe faibles restent vulnérables, mais les mots
de passe longs et uniques résistent beaucoup mieux.

### Le rate limiting est-il suffisant ?

Non. Il ralentit une attaque depuis une IP. Il faut le compléter par un verrouillage de compte, un
CAPTCHA, la détection d'anomalies et, si possible, une authentification multifacteur. Le cours
présente ces mesures comme complémentaires.

### Pourquoi deux épreuves par chapitre ?

Pour permettre une première évaluation, puis une reprise après révision. L'étudiant peut refaire
une épreuve sans perdre son meilleur score. Chaque épreuve couvre l'ensemble du chapitre sous un
angle différent.

### Comment le contenu a-t-il été produit ?

Les questions sont fondées sur le support de cours et couvrent les notions de chaque chapitre. Le
contenu est stocké dans des fichiers JSON validés au chargement : deux épreuves, vingt questions,
quatre options, une bonne réponse et une justification par question.

## 6. Plan de secours

- Si Render ne répond pas, montrez la capture d'écran du tableau de bord et la capture de MongoDB
  Atlas préparées à l'avance.
- Si MongoDB Atlas est inaccessible, montrez la capture du document utilisateur et poursuivez avec
  la correction d'une épreuve déjà enregistrée.
- Si le blocage de connexion ne se déclenche pas, vérifiez que le service n'a pas redémarré et que
  vous avez bien utilisé un mot de passe incorrect. Le message n'apparaît qu'à la sixième tentative.
- Si le message de blocage apparaît trop tôt, c'est qu'un test précédent a déjà consommé des
  tentatives. Redémarrez Render et attendez le redémarrage complet.

## 7. Rappel d'éthique

La démonstration reste contrôlée : cinq tentatives manuelles, sur votre propre compte, avec un mot
de passe volontairement faux. Aucun outil automatisé n'est lancé contre le site public. Les scripts
d'attaque, s'ils sont présentés, restent sur `localhost` et sur une copie du projet.
