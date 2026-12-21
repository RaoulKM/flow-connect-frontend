/* Textes légaux du site public, en [français, anglais].
   Les champs « à compléter » dépendent de l’entité qui exploite Flow Connect : à remplir avant la mise en ligne. */
import { Cookie, FileText, Landmark, ShieldCheck } from 'lucide-react';

const TODO = ['**[à compléter]**', '**[to be completed]**'];
const UPDATED = ['21 décembre 2026', 'December 21, 2026'];
const tbd = (fr, en) => [`${fr} **[à compléter]**`, `${en} **[to be completed]**`];

export const LEGAL_TABS = [
  ['/legal', ['Mentions légales', 'Legal notice'], Landmark],
  ['/privacy', ['Confidentialité', 'Privacy'], ShieldCheck],
  ['/terms', ['Conditions', 'Terms'], FileText],
  ['/cookies', ['Cookies', 'Cookies'], Cookie],
];

export const LEGAL = {
  legal: {
    title: ['Mentions légales', 'Legal notice'],
    intro: ['Qui édite Flow Connect, qui l’héberge et comment nous joindre.', 'Who publishes Flow Connect, who hosts it and how to reach us.'],
    updated: UPDATED,
    sections: [
      { id: 'editor', title: ['Éditeur', 'Publisher'], blocks: [
        { dl: [
          [['Raison sociale', 'Company name'], TODO],
          [['Forme juridique et capital', 'Legal form and share capital'], TODO],
          [['RCCM', 'Trade register (RCCM)'], TODO],
          [['Numéro d’identifiant unique (NIU)', 'Taxpayer number (NIU)'], TODO],
          [['Siège social', 'Registered office'], TODO],
          [['Directeur de la publication', 'Publication director'], TODO],
          [['Contact', 'Contact'], ['Via la [page Contact](/contact) ou à l’adresse **[à compléter]**', 'Through the [Contact page](/contact) or at **[to be completed]**']],
        ] },
      ] },
      { id: 'host', title: ['Hébergement', 'Hosting'], blocks: [
        { dl: [
          [['Hébergeur', 'Host'], TODO],
          [['Adresse', 'Address'], TODO],
          [['Pays où sont stockées les données', 'Country where data is stored'], TODO],
        ] },
      ] },
      { id: 'ip', title: ['Propriété intellectuelle', 'Intellectual property'], blocks: [
        ['Le nom Flow Connect, le logo, les textes, les écrans et le logiciel sont protégés. Toute reproduction sans autorisation écrite est interdite.', 'The Flow Connect name, logo, texts, screens and software are protected. Any reproduction without written permission is prohibited.'],
        ['Les logos et contenus importés par une entreprise cliente restent sa propriété. Elle nous autorise à les afficher dans son espace et sur ses QR Codes.', 'Logos and content uploaded by a client company remain its property. It allows us to display them in its workspace and on its QR codes.'],
      ] },
      { id: 'law', title: ['Droit applicable', 'Governing law'], blocks: [
        ['Le site et le service sont soumis au droit camerounais, notamment à la loi n° 2010/012 du 21 décembre 2010 relative à la cybersécurité et à la cybercriminalité, et à la loi n° 2024/017 du 23 décembre 2024 relative à la protection des données à caractère personnel.', 'The website and service are governed by Cameroonian law, in particular Law No. 2010/012 of December 21, 2010 on cybersecurity and cybercrime, and Law No. 2024/017 of December 23, 2024 on personal data protection.'],
        ['Pour la protection de vos données, voir la [politique de confidentialité](/privacy). Pour l’usage du service, voir les [conditions](/terms).', 'For your data, see the [privacy policy](/privacy). For use of the service, see the [terms](/terms).'],
      ] },
    ],
  },

  privacy: {
    title: ['Politique de confidentialité', 'Privacy policy'],
    intro: ['Quelles données Flow Connect traite, pourquoi, combien de temps, et comment exercer vos droits.', 'What data Flow Connect processes, why, for how long, and how to exercise your rights.'],
    updated: UPDATED,
    sections: [
      { id: 'roles', title: ['Qui est responsable', 'Who is responsible'], blocks: [
        ['**Pour les données des employés**, l’entreprise cliente est responsable du traitement : c’est elle qui décide de mettre en place le pointage. Flow Connect agit comme sous-traitant, uniquement sur ses instructions et pour fournir le service.', '**For employee data**, the client company is the controller: it decides to set up attendance tracking. Flow Connect acts as a processor, only on its instructions and to provide the service.'],
        ['**Pour les comptes des clients** (administrateurs, responsables RH), le site public, le contact et le support, Flow Connect est responsable du traitement.', '**For client accounts** (administrators, HR managers), the public website, contact and support, Flow Connect is the controller.'],
        { note: ['Vous êtes employé ? Adressez d’abord vos questions à votre employeur. Il connaît les règles de pointage qu’il a choisies.', 'Are you an employee? Ask your employer first. They know the attendance rules they chose.'] },
      ] },
      { id: 'data', title: ['Données traitées', 'Data we process'], blocks: [
        { table: [
          [['Catégorie', 'Category'], ['Exemples', 'Examples'], ['Pourquoi', 'Why']],
          [['Comptes entreprise', 'Company accounts'], ['Nom, email, mot de passe (enregistré haché, jamais en clair), secret de double authentification, identifiant Google si vous utilisez la connexion Google', 'Name, email, password (stored hashed, never in clear), two-factor secret, Google identifier if you use Google sign-in'], ['Vous connecter et protéger l’accès', 'Sign you in and protect access']],
          [['Employés', 'Employees'], ['Nom, matricule, catégorie, service, sites autorisés, code personnel, email ou téléphone pour l’invitation', 'Name, staff number, category, department, allowed sites, personal code, email or phone for the invitation'], ['Permettre le pointage', 'Enable attendance']],
          [['Pointages', 'Attendance'], ['Date et heure d’arrivée et de départ, site, borne QR, corrections demandées et décisions', 'Check-in and check-out date and time, site, QR station, correction requests and decisions'], ['Calculer présences, retards et rapports', 'Compute attendance, lateness and reports']],
          [['Position', 'Location'], ['Lue sur le téléphone au moment du scan, seulement si le site a une zone de pointage. **Seule la distance au site est conservée**, jamais les coordonnées.', 'Read on the phone at scan time, only if the site has an attendance zone. **Only the distance to the site is kept**, never the coordinates.'], ['Vérifier que l’employé est sur place', 'Check that the employee is on site']],
          [['Contact et support', 'Contact and support'], ['Nom, email, messages', 'Name, email, messages'], ['Vous répondre', 'Answer you']],
          [['Journal d’activité', 'Activity log'], ['Qui a fait quelle action, sur quel élément, et quand', 'Who did which action, on what, and when'], ['Sécurité et preuve des modifications', 'Security and evidence of changes']],
          [['Usage du produit', 'Product usage'], ['Noms d’événements rattachés à l’entreprise (par exemple « site créé »)', 'Event names linked to the company (for example “site created”)'], ['Améliorer le service', 'Improve the service']],
          [['Facturation', 'Billing'], ['Offre, montants, codes promo, référence du paiement chez le prestataire', 'Plan, amounts, promo codes, payment reference at the provider'], ['Encaisser et tenir la comptabilité', 'Collect payment and keep accounts']],
        ] },
        ['Flow Connect ne stocke aucun numéro de carte ni de compte de paiement : le paiement se fait chez le prestataire. Nous ne vendons aucune donnée et n’affichons aucune publicité.', 'Flow Connect stores no card or payment account number: payment happens at the provider. We sell no data and show no ads.'],
      ] },
      { id: 'basis', title: ['Bases légales', 'Legal bases'], blocks: [
        { list: [
          ['**Exécution du contrat** : fournir le pointage, les comptes et le support.', '**Performance of the contract**: provide attendance, accounts and support.'],
          ['**Intérêt légitime** : sécuriser le service, garder un journal d’activité, mesurer l’usage du produit.', '**Legitimate interest**: secure the service, keep an activity log, measure product usage.'],
          ['**Obligation légale** : conserver les pièces de facturation.', '**Legal obligation**: keep billing records.'],
          ['**Consentement** : alertes du navigateur et notifications du téléphone, que vous pouvez couper à tout moment.', '**Consent**: browser alerts and phone notifications, which you can turn off at any time.'],
        ] },
        ['Pour les employés, l’entreprise cliente choisit la base légale de son pointage et informe son personnel, notamment de la vérification de position.', 'For employees, the client company chooses the legal basis of its attendance tracking and informs its staff, including about the location check.'],
      ] },
      { id: 'recipients', title: ['Destinataires', 'Recipients'], blocks: [
        ['Dans l’entreprise cliente, seuls les administrateurs et les responsables RH qui en ont la permission voient les données du personnel. Les prestataires suivants interviennent :', 'Within the client company, only administrators and HR managers with the right permission see staff data. The following providers are involved:'],
        { table: [
          [['Prestataire', 'Provider'], ['Rôle', 'Role'], ['Données', 'Data']],
          [tbd('Hébergeur', 'Host'), ['Serveurs et base de données', 'Servers and database'], ['Toutes les données du service', 'All service data']],
          [tbd('Prestataire de paiement', 'Payment provider'), ['Encaissement des abonnements', 'Subscription payments'], ['Montant, référence, coordonnées de paiement saisies chez lui', 'Amount, reference, payment details entered on its side']],
          [tbd('Envoi des invitations (email, SMS, WhatsApp)', 'Invitation delivery (email, SMS, WhatsApp)'), ['Transmettre le code personnel à l’employé', 'Send the personal code to the employee'], ['Nom, email ou téléphone, message', 'Name, email or phone, message']],
          [['Google', 'Google'], ['Connexion avec Google, si vous la choisissez', 'Sign in with Google, if you choose it'], ['Email, nom, identifiant Google', 'Email, name, Google identifier']],
          [['OpenStreetMap', 'OpenStreetMap'], ['Carte et recherche d’adresse dans l’éditeur de sites', 'Map and address search in the site editor'], ['Adresse IP, texte recherché', 'IP address, search text']],
        ] },
        ['Certains de ces prestataires sont situés hors du Cameroun. Ces transferts se limitent à ce qui est nécessaire au service.', 'Some of these providers are located outside Cameroon. These transfers are limited to what the service needs.'],
      ] },
      { id: 'retention', title: ['Durées de conservation', 'Retention periods'], blocks: [
        { table: [
          [['Données', 'Data'], ['Durée', 'Period']],
          [['Session de connexion', 'Sign-in session'], ['12 heures au plus', '12 hours at most']],
          [['Fichiers d’export (rapports)', 'Export files (reports)'], ['Supprimés automatiquement 24 heures après leur création', 'Deleted automatically 24 hours after creation']],
          [['Pointages et données du personnel', 'Attendance and staff data'], ['Durée fixée par l’entreprise dans ses paramètres (730 jours par défaut), ou jusqu’à sa demande de suppression', 'Period set by the company in its settings (730 days by default), or until it asks for deletion']],
          [['Comptes entreprise', 'Company accounts'], ['Durée de l’abonnement', 'Length of the subscription']],
          [['Pièces de facturation', 'Billing records'], ['Durée imposée par la loi comptable', 'Period required by accounting law']],
          [['Messages de contact', 'Contact messages'], ['Le temps de traiter la demande', 'As long as needed to handle the request']],
        ] },
      ] },
      { id: 'security', title: ['Sécurité', 'Security'], blocks: [
        { list: [
          ['Échanges chiffrés (HTTPS) et mots de passe hachés.', 'Encrypted traffic (HTTPS) and hashed passwords.'],
          ['Double authentification disponible pour les administrateurs et les responsables RH.', 'Two-factor authentication available for administrators and HR managers.'],
          ['QR dynamique renouvelé toutes les 30 secondes, sites autorisés par employé, doublons bloqués.', 'Dynamic QR renewed every 30 seconds, allowed sites per employee, duplicates blocked.'],
          ['Permissions par responsable RH et journal de chaque action sensible.', 'Permissions per HR manager and a log of every sensitive action.'],
        ] },
      ] },
      { id: 'rights', title: ['Vos droits', 'Your rights'], blocks: [
        ['Vous pouvez demander l’accès à vos données, leur rectification, leur effacement, la limitation ou l’opposition à leur traitement, et leur portabilité.', 'You can ask to access, correct or erase your data, to restrict or object to its processing, and to receive it in a portable format.'],
        { list: [
          ['**Employé** : adressez votre demande à votre employeur. Si vous nous écrivez, nous la lui transmettons.', '**Employee**: send your request to your employer. If you write to us, we forward it to them.'],
          ['**Client ou visiteur** : écrivez-nous via la [page Contact](/contact). Nous répondons sous un mois.', '**Client or visitor**: write to us through the [Contact page](/contact). We answer within one month.'],
        ] },
        ['Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir l’Autorité de protection des données à caractère personnel du Cameroun.', 'If you believe your rights are not respected, you can complain to Cameroon’s personal data protection authority.'],
      ] },
      { id: 'changes', title: ['Modifications', 'Changes'], blocks: [
        ['Nous signalons tout changement important dans l’espace entreprise avant qu’il s’applique. La date en haut de page indique la dernière version.', 'We announce any significant change in the company workspace before it applies. The date at the top shows the latest version.'],
      ] },
    ],
  },

  terms: {
    title: ['Conditions d’utilisation et de vente', 'Terms of use and sale'],
    intro: ['Les règles qui s’appliquent quand une entreprise utilise Flow Connect.', 'The rules that apply when a company uses Flow Connect.'],
    updated: UPDATED,
    sections: [
      { id: 'scope', title: ['Objet', 'Purpose'], blocks: [
        ['Flow Connect est un service en ligne de pointage des équipes par QR Code. Ces conditions lient l’éditeur (voir les [mentions légales](/legal)) et l’entreprise qui crée un compte (« le client »). Créer un compte vaut acceptation.', 'Flow Connect is an online service for team attendance by QR code. These terms bind the publisher (see the [legal notice](/legal)) and the company that creates an account (“the client”). Creating an account means accepting them.'],
      ] },
      { id: 'accounts', title: ['Comptes et accès', 'Accounts and access'], blocks: [
        { list: [
          ['Le client désigne un administrateur. Celui-ci crée les accès RH, choisit leurs permissions et répond de leur usage.', 'The client appoints an administrator, who creates HR access, chooses its permissions and is accountable for its use.'],
          ['Chaque employé reçoit un code personnel. Il ne doit pas le partager ; le client le remplace en cas de perte ou de fuite.', 'Each employee receives a personal code. It must not be shared; the client replaces it if lost or leaked.'],
          ['Pointer pour quelqu’un d’autre, contourner la vérification de position ou tenter d’accéder aux données d’une autre entreprise est interdit.', 'Checking in for someone else, bypassing the location check or trying to access another company’s data is prohibited.'],
        ] },
      ] },
      { id: 'client', title: ['Engagements du client', 'Client obligations'], blocks: [
        ['Le client est responsable du traitement des données de son personnel. Il s’engage à :', 'The client is the controller of its staff data. It agrees to:'],
        { list: [
          ['informer ses employés du pointage, de la vérification de position et de leurs droits ;', 'inform its employees about attendance tracking, the location check and their rights;'],
          ['ne saisir que les données utiles au pointage ;', 'enter only the data needed for attendance;'],
          ['respecter le droit du travail et la loi sur la protection des données qui lui sont applicables.', 'comply with the labor law and data protection law that apply to it.'],
        ] },
      ] },
      { id: 'plans', title: ['Offres, prix et paiement', 'Plans, prices and payment'], blocks: [
        { list: [
          ['Les offres, leurs limites (nombre de membres et de sites) et leurs prix en FCFA sont affichés sur la page [Tarifs](/pricing).', 'Plans, their limits (number of members and sites) and their prices in FCFA are shown on the [Pricing](/pricing) page.'],
          ['L’abonnement se paie par mois ou par an, d’avance. L’offre s’active dès que le prestataire de paiement confirme le paiement.', 'The subscription is paid monthly or yearly, in advance. The plan activates as soon as the payment provider confirms payment.'],
          ['En cas de changement d’offre, les jours déjà payés sont déduits du nouveau prix.', 'When changing plans, days already paid are deducted from the new price.'],
          ['Un code promo s’applique dans ses limites de date et de durée. Il n’est pas cumulable sauf mention contraire.', 'A promo code applies within its date and duration limits. It cannot be combined unless stated otherwise.'],
          ['Sauf disposition légale contraire, une période commencée n’est pas remboursée.', 'Unless the law provides otherwise, a period that has started is not refunded.'],
        ] },
      ] },
      { id: 'trial', title: ['Essai et fin d’abonnement', 'Trial and end of subscription'], blocks: [
        ['L’essai gratuit dure 14 jours, sans moyen de paiement. À la fin de l’essai ou d’une période payée non renouvelée, le client garde tous ses droits pendant 7 jours de grâce. Ensuite, jusqu’au paiement, l’ajout de membres et de sites, les imports, les exports et le QR dynamique sont bloqués ; le pointage par QR statique et la consultation continuent.', 'The free trial lasts 14 days, with no payment method. At the end of the trial or of an unrenewed paid period, the client keeps all its rights for a 7-day grace period. After that, until payment, adding members and sites, imports, exports and dynamic QR are blocked; static QR attendance and viewing continue.'], ['Le client peut exporter ses rapports (CSV, XLSX ou PDF) pendant son abonnement et demander la suppression de ses données via la [page Contact](/contact).', 'The client can export its reports (CSV, XLSX or PDF) during its subscription and ask for its data to be deleted through the [Contact page](/contact).'],
      ] },
      { id: 'service', title: ['Disponibilité du service', 'Service availability'], blocks: [
        ['Nous faisons de notre mieux pour que le service reste disponible et nous annonçons les maintenances prévues. Le pointage demande un réseau internet sur le téléphone de l’employé et, en QR dynamique, sur l’écran du terminal.', 'We do our best to keep the service available and we announce planned maintenance. Attendance requires an internet connection on the employee’s phone and, with dynamic QR, on the terminal screen.'],
      ] },
      { id: 'liability', title: ['Responsabilité', 'Liability'], blocks: [
        ['Flow Connect fournit des outils de pointage. Les décisions prises à partir des données (paie, sanctions, corrections) relèvent du client. Notre responsabilité est limitée aux dommages directs et au montant payé sur les douze derniers mois.', 'Flow Connect provides attendance tools. Decisions based on the data (payroll, sanctions, corrections) are the client’s. Our liability is limited to direct damages and to the amount paid over the last twelve months.'],
      ] },
      { id: 'end', title: ['Suspension et résiliation', 'Suspension and termination'], blocks: [
        ['Le client peut arrêter son abonnement à tout moment ; il reste actif jusqu’à la fin de la période payée. Nous pouvons suspendre un compte en cas d’impayé, d’usage frauduleux ou de risque pour la sécurité, après avoir prévenu le client sauf urgence.', 'The client can stop its subscription at any time; it stays active until the end of the paid period. We may suspend an account for non-payment, fraudulent use or a security risk, after notifying the client except in an emergency.'],
      ] },
      { id: 'law', title: ['Modifications et litiges', 'Changes and disputes'], blocks: [
        ['Nous prévenons le client avant toute modification importante de ces conditions. Elles sont soumises au droit camerounais. En cas de litige, les parties cherchent d’abord un accord amiable ; à défaut, les tribunaux compétents sont ceux de **[à compléter]**.', 'We notify the client before any significant change to these terms. They are governed by Cameroonian law. In a dispute, the parties first seek an amicable agreement; failing that, the competent courts are those of **[to be completed]**.'],
      ] },
    ],
  },

  cookies: {
    title: ['Cookies et stockage', 'Cookies and storage'],
    intro: ['Flow Connect n’utilise aucun cookie publicitaire ni outil de mesure d’audience. Il garde seulement ce qu’il faut pour fonctionner.', 'Flow Connect uses no advertising cookies and no audience measurement. It only keeps what it needs to work.'],
    updated: UPDATED,
    sections: [
      { id: 'ours', title: ['Ce que Flow Connect enregistre', 'What Flow Connect stores'], blocks: [
        ['Le site n’écrit pas de cookie. Il utilise le stockage local de votre navigateur, qui reste sur votre appareil :', 'The website writes no cookie. It uses your browser’s local storage, which stays on your device:'],
        { table: [
          [['Nom', 'Name'], ['Rôle', 'Purpose'], ['Durée', 'Lifetime']],
          [['fc.session.<espace>', 'fc.session.<space>'], ['Garder votre session ouverte dans un espace', 'Keep you signed in to a workspace'], ['Jusqu’à la déconnexion ; le serveur la refuse après 12 heures', 'Until you sign out; the server refuses it after 12 hours']],
          [['fc.lang', 'fc.lang'], ['Langue choisie (français ou anglais)', 'Chosen language (French or English)'], ['Jusqu’à ce que vous l’effaciez', 'Until you clear it']],
          [['fc.theme, fc.docTone', 'fc.theme, fc.docTone'], ['Thème clair ou sombre', 'Light or dark theme'], ['Jusqu’à ce que vous l’effaciez', 'Until you clear it']],
        ] },
        ['Ces éléments sont nécessaires au service : ils ne demandent pas votre accord. Aucun n’est transmis à un tiers.', 'These items are needed for the service, so they do not require your consent. None is sent to a third party.'],
      ] },
      { id: 'third', title: ['Services tiers', 'Third-party services'], blocks: [
        { list: [
          ['**Google** : sur les pages de connexion et d’inscription, le bouton « Continuer avec Google » est chargé depuis les serveurs de Google, qui peut alors lire ses propres cookies. Voir la [politique de Google](https://policies.google.com/privacy).', '**Google**: on the sign-in and sign-up pages, the “Continue with Google” button loads from Google’s servers, which can then read Google’s own cookies. See [Google’s policy](https://policies.google.com/privacy).'],
          ['**OpenStreetMap** : dans l’éditeur de sites de l’espace entreprise, la carte et la recherche d’adresse sont fournies par OpenStreetMap, qui reçoit votre adresse IP. Voir la [politique d’OpenStreetMap](https://osmfoundation.org/wiki/Privacy_Policy).', '**OpenStreetMap**: in the company workspace site editor, the map and address search come from OpenStreetMap, which receives your IP address. See [OpenStreetMap’s policy](https://osmfoundation.org/wiki/Privacy_Policy).'],
        ] },
      ] },
      { id: 'control', title: ['Effacer ces données', 'Clearing this data'], blocks: [
        ['Se déconnecter efface la session de l’espace. Pour tout effacer, supprimez les données du site dans les réglages de votre navigateur ; vous devrez alors vous reconnecter.', 'Signing out clears the workspace session. To clear everything, delete the site data in your browser settings; you will then need to sign in again.'],
        ['Sur l’application mobile, l’employé autorise ou refuse l’appareil photo, la position et les notifications dans les réglages du téléphone.', 'In the mobile app, the employee allows or denies the camera, location and notifications in the phone settings.'],
      ] },
    ],
  },
};
