# CryptoQCM ENEAM

Plateforme de révision de cryptographie et de sécurité informatique pour les étudiants de L3
Informatique de gestion de l'ENEAM.

Le programme couvre les huit chapitres du cours. Chaque chapitre comporte deux épreuves de vingt
questions à choix unique. Chaque réponse est corrigée et accompagnée d'une justification. Les
étudiants disposent d'un espace personnel avec leurs scores, leur moyenne et l'historique de leurs
tentatives.

## Liens en ligne

- Application : https://cryptoqcm-eneam.netlify.app
- API : https://crypto-qcm.onrender.com
- Animation NAO DEV : https://cryptoqcm-eneam.netlify.app/nao-dev-animation.html
- Dépôt GitHub : https://github.com/GNALO26/crypto-qcm

## Fonctionnalités

- Inscription avec nom, adresse email et mot de passe.
- Connexion sécurisée par mot de passe haché et jeton JWT.
- Huit chapitres, seize épreuves et trois cent vingt questions.
- Navigation libre entre les vingt questions d'une épreuve, avec brouillon conservé dans l'onglet.
- Correction immédiate avec bonne réponse et justification pédagogique.
- Notes par épreuve, moyenne générale, meilleur score et historique complet.
- Filtre des corrections par questions correctes ou à revoir.
- Protection contre les tentatives de connexion répétées.
- Interface responsive, sans emoji, avec icônes vectorielles et favicon dédié.

## Pile technique

| Couche | Technologie |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, React Icons |
| Backend | Node.js, Express 5, Mongoose |
| Base de données | MongoDB Atlas |
| Sécurité | Bcrypt, JWT, Helmet, express-rate-limit, validation serveur |
| Hébergement | Netlify pour le frontend, Render pour le backend |

## Structure du projet

```text
secure-auth-demo/
├── backend/
│   ├── data/chapters/          Données des huit chapitres au format JSON
│   ├── middleware/auth.js      Signature et vérification des jetons JWT
│   ├── models/                 User, Chapter, Quiz, Attempt
│   ├── routes/                 Authentification, chapitres, épreuves, résultats
│   ├── scripts/seed.js         Commande de synchronisation du contenu
│   ├── seed.js                 Validation et chargement des QCM
│   ├── server.js               Point d'entrée de l'API
│   ├── .env.example            Modèle de configuration
│   └── package.json
├── frontend/
│   ├── public/favicon.svg      Favicon de la plateforme
│   ├── public/_redirects       Redirection SPA pour Netlify
│   ├── src/components/         Interface commune
│   ├── src/context/            Session et authentification
│   ├── src/pages/              Accueil, inscription, connexion, espace étudiant
│   ├── src/index.css           Design system et responsive
│   └── package.json
├── GUIDE-DEMONSTRATION.md      Scénario détaillé pour l'exposé
├── netlify.toml                Configuration du déploiement Netlify
├── render.yaml                 Blueprint du service Render
└── README.md
```

## Démarrage local

Prérequis : Node.js 20 ou supérieur, un cluster MongoDB Atlas accessible et un fichier `.env`
configuré.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Renseignez ensuite `MONGO_URI` et `JWT_SECRET` dans `backend/.env`. Pour générer une clé solide :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Chargez le contenu puis lancez l'API :

```bash
npm run seed
npm run dev
```

L'API écoute sur `http://localhost:5000`. Vérifiez son état avec :

```bash
curl http://localhost:5000/api/health
```

### 2. Frontend

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev
```

Ouvrez `http://localhost:5173`. En développement, le frontend utilise automatiquement
`http://localhost:5000`. Pour changer cette adresse, créez `frontend/.env` à partir de
`frontend/.env.example`.

## Variables d'environnement

### Backend

| Variable | Rôle | Exemple |
| --- | --- | --- |
| `MONGO_URI` | Chaîne de connexion MongoDB Atlas, avec le nom de la base | `mongodb+srv://.../eneam_crypto?...` |
| `JWT_SECRET` | Clé de signature des jetons, longue et aléatoire | 96 caractères hexadécimaux |
| `JWT_EXPIRES_IN` | Durée de validité d'un jeton | `2h` |
| `BCRYPT_ROUNDS` | Facteur de travail de Bcrypt, entre 8 et 14 | `10` |
| `PORT` | Port d'écoute de l'API | `5000` |
| `CORS_ORIGIN` | Origines autorisées, séparées par des virgules | `http://localhost:5173` |
| `ADMIN_LOGS_KEY` | Clé d'accès au journal applicatif optionnel | clé longue et aléatoire |
| `SEED_FORCE` | Force la synchronisation du contenu au démarrage | `false` |

### Frontend

| Variable | Rôle | Exemple |
| --- | --- | --- |
| `VITE_API_URL` | URL publique de l'API Render | `https://crypto-qcm.onrender.com` |

La variable `VITE_API_URL` est lue au moment de la compilation. Après l'avoir modifiée sur Netlify,
relancez un déploiement. La valeur ne doit pas contenir `/api` : le frontend ajoute lui-même les
chemins `/api/auth/...` et `/api/quizzes/...`.

### Tableau de contrôle du déploiement

| Plateforme | Variable | Obligatoire | Valeur attendue | Action |
| --- | --- | --- | --- | --- |
| Render | `MONGO_URI` | Oui | URI Atlas avec `/test` ou `/eneam_crypto` | Déjà renseignée. Laisser `/test` pour conserver le compte actuel. |
| Render | `JWT_SECRET` | Oui | Clé longue et aléatoire | Générée par Render. |
| Render | `CORS_ORIGIN` | Oui | `https://cryptoqcm-eneam.netlify.app` | Déjà correcte. |
| Render | `ADMIN_LOGS_KEY` | Non | Clé longue de votre choix | Manquante. Nécessaire uniquement pour la page `/journal`. Les logs Render n'en ont pas besoin. |
| Render | `JWT_EXPIRES_IN` | Non | `2h` | Optionnelle. |
| Render | `BCRYPT_ROUNDS` | Non | `10` | Optionnelle. |
| Render | `SEED_FORCE` | Non | `false` | Optionnelle. |
| Netlify | `VITE_API_URL` | Oui pour un build Git | `https://crypto-qcm.onrender.com` | La valeur actuelle contient `/api` en trop. À corriger. |
| Netlify | `NODE_VERSION` | Non | `22` | Déjà défini dans `netlify.toml`. |

Le déploiement Netlify actuel est manuel et contient déjà la bonne URL dans le build. La variable
`VITE_API_URL` ne devient indispensable que si le site est relié à GitHub et reconstruit par
Netlify. Dans ce cas, corrigez-la avant de lancer le build.

Ne changez pas `MONGO_URI` de `/test` vers `/eneam_crypto` juste avant la démonstration : le compte
déjà créé a été copié dans la base `test` utilisée par Render.

## API

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | État de l'API et de la base |
| `POST` | `/api/auth/register` | Public | Création d'un compte |
| `POST` | `/api/auth/login` | Public, limité | Connexion et jeton JWT |
| `GET` | `/api/auth/me` | Privé | Profil de l'utilisateur connecté |
| `GET` | `/api/chapters` | Public ou privé | Chapitres et progression de l'utilisateur |
| `GET` | `/api/chapters/:slug` | Public ou privé | Détail d'un chapitre et de ses épreuves |
| `GET` | `/api/quizzes/:id` | Privé | Questions d'une épreuve, sans le corrigé |
| `POST` | `/api/quizzes/:id/submit` | Privé | Calcul du score et enregistrement de la tentative |
| `GET` | `/api/attempts` | Privé | Historique des tentatives |
| `GET` | `/api/attempts/stats` | Privé | Moyenne, meilleur score, progression |
| `GET` | `/api/attempts/:id` | Privé | Correction détaillée d'une tentative |
| `GET` | `/api/admin/logs` | Clé d'administration | Journal d'audit, optionnel |
| `DELETE` | `/api/admin/logs` | Clé d'administration | Vidage du journal d'audit |

Le score est toujours calculé par le serveur. Les bonnes réponses et les justifications ne sont
jamais envoyées avant la validation de l'épreuve.

## Sécurité mise en oeuvre

- Les mots de passe sont hachés avec Bcrypt et un sel unique. Le champ est exclu des requêtes par
  défaut et n'est jamais renvoyé par l'API.
- Bcryptjs produit un condensé de la forme `$2b$10$...`. Le préfixe `$2b$` identifie la variante de
  l'algorithme, `10` le facteur de travail. Ne vous attendez pas à `$2a$` avec cette bibliothèque.
- Les sessions utilisent un jeton JWT signé, avec émetteur et expiration. Les routes privées le
  vérifient à chaque requête.
- La connexion est limitée à cinq échecs par adresse IP sur quinze minutes. La sixième tentative
  reçoit une réponse HTTP 429 avec le message : `Trop de tentatives. Accès bloqué pour 15 minutes.`
- La création de compte est limitée à dix tentatives par heure et par adresse IP.
- Helmet ajoute les en-têtes de sécurité. CORS n'autorise que les origines déclarées.
- Les entrées sont validées côté serveur : longueur du nom, format de l'email, longueur du mot de
  passe, nombre et plage des réponses.
- La comparaison avec un condensé factice limite les écarts de temps de réponse lorsque l'adresse
  email est inconnue.
- Le corps des requêtes est limité à 32 Ko.
- Les inscriptions, connexions, échecs, blocages 429, soumissions d'épreuves et requêtes API sont
  journalisés avec un email masqué, une adresse IP et un identifiant de requête.

## Journal et traçabilité

Chaque événement produit une ligne `[audit]` dans la sortie standard du serveur. Sur Render,
ouvrez le service `crypto-qcm`, onglet Logs, puis filtrez sur `[audit]`.

Exemples de lignes :

```text
[audit] INFO auth.register.success Compte créé: al***@gmail.com ip=... status=201 ...
[audit] INFO auth.login.success Connexion réussie: al***@gmail.com ip=... status=200 ...
[audit] WARN auth.login.failure Connexion refusée: identifiants invalides ip=... status=401 ...
[audit] WARN auth.rate_limit Limite de tentatives de connexion atteinte ip=... status=429 ...
[audit] INFO quiz.submit Épreuve 00-A terminée: 17/20 ip=... status=201 ...
```

Les emails sont masqués. Les mots de passe, les jetons JWT et les clés ne sont jamais journalisés.
Les événements sont aussi conservés dans la collection `auditlogs` pendant trente jours lorsque
l'utilisateur MongoDB du déploiement dispose des droits d'écriture sur cette collection. Les logs
Render restent la source de preuve principale.

Une page optionnelle `/journal` permet de consulter, filtrer, copier et vider le journal. Elle
nécessite la variable `ADMIN_LOGS_KEY`. Sans cette variable, la page explique la configuration à
faire et les logs Render restent disponibles. La page n'est pas liée dans la navigation publique.

## Contenu pédagogique

| Chapitre | Titre | Épreuves |
| --- | --- | --- |
| 00 | Aperçu sur la sécurité informatique | 00-A, 00-B |
| 01 | Introduction à la cryptographie | 01-A, 01-B |
| 02 | Algorithmes de chiffrement symétrique | 02-A, 02-B |
| 03 | Algorithmes de chiffrement asymétrique | 03-A, 03-B |
| 04 | Fonctions de hachage et authentification | 04-A, 04-B |
| 05 | Infrastructures à clés publiques (PKI) | 05-A, 05-B |
| 06 | Sécurisation des réseaux et des systèmes d'information | 06-A, 06-B |
| 07 | Cryptographie moderne et perspectives | 07-A, 07-B |

Chaque épreuve contient exactement vingt questions, quatre options et une seule bonne réponse. Les
justifications sont rédigées pour expliquer la bonne réponse et, lorsque c'est utile, écarter les
mauvaises options.

Le serveur charge automatiquement le contenu au premier démarrage si la base est vide. Pour
resynchroniser le contenu après une modification :

```bash
cd backend
npm run seed
```

Sur Render, cette commande peut être lancée depuis le Shell du service. Vous pouvez aussi définir
`SEED_FORCE=true` le temps d'un redéploiement, puis revenir à `false`.

## Déploiement

L'ordre recommandé est le suivant : MongoDB, GitHub, Render, puis Netlify. Le backend doit être en
ligne avant de compiler le frontend, et l'URL Netlify doit être connue avant de finaliser CORS.

### 1. MongoDB Atlas

1. Créez un cluster gratuit.
2. Créez un utilisateur de base de données avec un mot de passe solide.
3. Dans Network Access, autorisez les adresses nécessaires. Pour Render, l'accès depuis
   `0.0.0.0/0` est le plus simple, avec un utilisateur limité à cette base.
4. Copiez la chaîne de connexion et ajoutez le nom de la base, par exemple :
   `mongodb+srv://utilisateur:motdepasse@cluster.mongodb.net/eneam_crypto?retryWrites=true&w=majority`

Le déploiement actuel utilise la base `test`, car la chaîne de connexion Render ne contenait pas de
nom de base. Les huit chapitres et les seize épreuves y sont déjà chargés. Pour basculer vers
`eneam_crypto`, ajoutez `/eneam_crypto` dans la variable `MONGO_URI` du service Render, puis
redéployez. Le guide de démonstration indique la base à ouvrir dans chaque cas.

### 2. GitHub

```bash
git add .
git commit -m "CryptoQCM: plateforme de revision et API"
git branch -M main
git remote add origin https://github.com/VOTRE_NOM_UTILISATEUR/secure-auth-demo.git
git push -u origin main
```

Vérifiez sur GitHub que `backend/.env` n'apparaît pas. Le fichier est ignoré par `.gitignore`.

### 3. Backend sur Render

Option A, avec le blueprint fourni :

1. Sur Render, choisissez New puis Blueprint.
2. Sélectionnez votre dépôt. Render lit `render.yaml`.
3. Renseignez `MONGO_URI`. `CORS_ORIGIN` est déjà fixé sur l'URL Netlify actuelle.
   `JWT_SECRET` est généré automatiquement.

Option B, manuellement :

1. New puis Web Service.
2. Sélectionnez le dépôt.
3. Name : `crypto-qcm`.
4. Root Directory : `backend`.
5. Runtime : Node.
6. Build Command : `npm install`.
7. Start Command : `npm start`.
8. Health Check Path : `/api/health`.
9. Ajoutez les variables `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGIN`, `JWT_EXPIRES_IN`,
   `BCRYPT_ROUNDS`.

Notez l'URL fournie, par exemple `https://crypto-qcm.onrender.com`. Testez
`https://crypto-qcm.onrender.com/api/health`.

L'offre gratuite met le service en veille après quinze minutes d'inactivité. La première requête
peut alors prendre jusqu'à une cinquantaine de secondes. Réveillez le service avant une
démonstration.

### 4. Frontend sur Netlify

1. Créez un site à partir du dépôt GitHub.
2. Base directory : `frontend`.
3. Build command : `npm run build`.
4. Publish directory : `dist`.
5. Dans Site configuration, Environment variables, ajoutez :
   `VITE_API_URL=https://crypto-qcm.onrender.com`.
6. Lancez le déploiement.

Le fichier `netlify.toml` contient déjà la base, la commande de build, le dossier de publication et
la redirection SPA. Le fichier `frontend/public/_redirects` sert de seconde protection pour les
rafraîchissements sur `/tableau-de-bord`, `/mes-notes` ou toute autre route interne.

### 5. Finaliser CORS

Une fois l'URL Netlify connue, revenez sur Render et définissez :

```text
CORS_ORIGIN=https://votre-site.netlify.app
```

Séparez plusieurs origines par des virgules, sans slash final. Redéployez ou redémarrez le service
Render. Sans cette étape, le navigateur bloquera les appels à l'API.

### 6. Vérifications après déploiement

- `GET /api/health` renvoie `status: ok`.
- L'inscription crée un compte et la connexion renvoie un jeton.
- Un rafraîchissement sur `/tableau-de-bord` ne produit pas de 404.
- Une épreuve peut être terminée et le score apparaît dans Mes notes.
- La sixième tentative de connexion échouée renvoie le message de blocage.

## Scénario de démonstration

Le fichier [GUIDE-DEMONSTRATION.md](GUIDE-DEMONSTRATION.md) contient un script complet pour
l'exposé : préparation, chronologie, manipulations, explications techniques et questions
probables du jury.

Points essentiels :

- Ouvrez l'application en ligne et réveillez Render avant de commencer.
- Montrez le document utilisateur dans MongoDB Atlas. Dans le déploiement actuel, la base est
  `test`. Si vous avez ajouté `/eneam_crypto` dans `MONGO_URI`, ouvrez `eneam_crypto`.
- Faites remarquer le préfixe `$2b$10$` du mot de passe.
- Faites cinq tentatives échouées, puis constatez la réponse 429 à la sixième.
- Ouvrez l'onglet Logs de Render et montrez les lignes `[audit]` correspondantes.
- Terminez par l'animation NAO DEV :
  `https://cryptoqcm-eneam.netlify.app/nao-dev-animation.html`.
- Ne lancez jamais de script d'attaque contre le site en production. Une démonstration automatisée
  doit rester en local, sur `localhost`.

## Dépannage

### Le frontend affiche une erreur réseau

Vérifiez `VITE_API_URL` sur Netlify, puis relancez le déploiement. Cette variable est intégrée au
build et ne peut pas être modifiée à chaud.

### Erreur CORS dans la console

`CORS_ORIGIN` doit contenir exactement l'origine du site, avec le protocole et sans slash final.
Après modification, redémarrez le service Render.

### Page 404 après rafraîchissement sur Netlify

Vérifiez que `netlify.toml` est à la racine du dépôt et que `frontend/public/_redirects` contient
`/* /index.html 200`.

### La base reste vide

Consultez les logs Render au démarrage. Le serveur tente de charger le contenu si la collection des
épreuves est vide. Vous pouvez aussi lancer `npm run seed` dans le Shell Render.

### Connexion MongoDB impossible

Vérifiez l'utilisateur Atlas, le mot de passe encodé dans l'URI, le nom de la base et Network
Access. Le message d'erreur Render précise généralement la cause.

### Le blocage de connexion gêne les tests

Le compteur est en mémoire et se réinitialise au redémarrage du serveur. En local, arrêtez puis
relancez `npm run dev`. Sur Render, redéployez ou redémarrez le service. Vous pouvez aussi attendre
quinze minutes.

### Render est lent à la première requête

C'est la mise en veille de l'offre gratuite. Ouvrez le site et effectuez une connexion avant de
passer devant le jury, ou utilisez un service de surveillance qui appelle `/api/health` toutes les
dix minutes pendant la soutenance.

## Conception

La plateforme et son identité visuelle ont été conçues et développées par NAO DEV.

L'animation du logo est disponible dans `nao-dev-animation.html`. Elle peut être ouverte
directement dans un navigateur.

## Usage pédagogique

Ce projet est destiné à la révision du cours de Cryptographie et sécurité informatique de
l'ENEAM, année académique 2024-2025, rédigé par Ing N. Janvier AHOUANSOU. Le support de cours PDF
n'est pas inclus dans le dépôt. Les questions ont été rédigées pour l'entraînement et ne
remplacent pas le cours.
