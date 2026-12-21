import { CalendarDays, ChartNoAxesCombined, Clock, CreditCard, Layers, LifeBuoy, MapPin, QrCode, Rocket, Settings, ShieldCheck, Smartphone, TriangleAlert, Users } from 'lucide-react';

/* Guide de l’espace entreprise, en [français, anglais]. Les liens mènent aux pages concernées. */
export const GUIDE = {
  title: ['Guide de l’espace entreprise', 'Company workspace guide'],
  intro: ['Tout ce qu’il faut pour mettre le pointage en service et le suivre au quotidien.', 'Everything you need to put attendance into service and follow it day to day.'],
  updated: ['21 décembre 2026', 'December 21, 2026'],
  sections: [
    { id: 'start', icon: Rocket, title: ['Démarrer en quatre étapes', 'Get started in four steps'], blocks: [
      ['Le tableau de bord affiche ces étapes tant qu’elles ne sont pas faites. Suivez-les dans l’ordre :', 'The dashboard shows these steps until they are done. Follow them in order:'],
      { steps: [
        ['**Créer un site** : le lieu où vos équipes pointent. [Ouvrir Sites](/company/sites)', '**Create a site**: the place where your teams check in. [Open Locations](/company/sites)'],
        ['**Activer le QR du site** : affiche imprimée ou écran. [Ouvrir Configuration QR](/company/qr)', '**Activate the site QR**: printed poster or screen. [Open QR settings](/company/qr)'],
        ['**Définir les horaires** : sans horaire, aucun retard n’est calculé. [Ouvrir Horaires](/company/schedule)', '**Set schedules**: without a schedule, no lateness is computed. [Open Schedules](/company/schedule)'],
        ['**Créer et inviter les employés** : chacun reçoit son code personnel. [Ouvrir Comptes et invitations](/company/invitations)', '**Create and invite employees**: each one receives a personal code. [Open Accounts & invitations](/company/invitations)'],
      ] },
    ] },
    { id: 'sites', icon: MapPin, title: ['Sites et zone de pointage', 'Sites and attendance zone'], blocks: [
      ['Un site est un lieu de travail : bureau, agence, chantier. Donnez-lui un nom, une adresse et un fuseau horaire.', 'A site is a workplace: office, branch, worksite. Give it a name, an address and a time zone.'],
      { h: ['Limiter le pointage au lieu', 'Restrict attendance to the place'] },
      { list: [
        ['Dans le formulaire du site, cherchez l’adresse ou touchez la carte pour poser le repère, puis glissez-le si besoin.', 'In the site form, search the address or tap the map to place the pin, then drag it if needed.'],
        ['« Ma position » centre la carte sur vous. Si la précision est faible, touchez ensuite l’endroit exact.', '“My location” centers the map on you. If accuracy is low, then tap the exact spot.'],
        ['Réglez le rayon entre 50 et 1 000 mètres. Une marge de 50 mètres s’ajoute pour l’imprécision du GPS.', 'Set the radius between 50 and 1,000 meters. A 50-meter margin is added for GPS inaccuracy.'],
        ['Sans repère, la position n’est pas vérifiée : n’importe qui ayant le QR peut pointer.', 'Without a pin, location is not checked: anyone with the QR can check in.'],
      ] },
      { note: ['Seule la distance au site est enregistrée, jamais les coordonnées de l’employé. Informez votre personnel de cette vérification.', 'Only the distance to the site is saved, never the employee’s coordinates. Tell your staff about this check.'] },
    ] },
    { id: 'departments', icon: Layers, title: ['Services', 'Departments'], blocks: [
      ['Les services regroupent vos équipes (Comptabilité, Logistique…). Ils servent à filtrer les rapports et à affecter un horaire à toute une équipe. [Ouvrir Services](/company/departments)', 'Departments group your teams (Accounting, Logistics…). They filter reports and let you assign a schedule to a whole team. [Open Departments](/company/departments)'],
    ] },
    { id: 'qr', icon: QrCode, title: ['Configuration QR', 'QR settings'], blocks: [
      { table: [
        [['Mode', 'Mode'], ['Comment ça marche', 'How it works'], ['Pour qui', 'Best for']],
        [['QR statique', 'Static QR'], ['Une affiche A4 imprimée et collée à l’entrée', 'An A4 poster printed and stuck at the entrance'], ['Petits sites, coût matériel réduit', 'Small sites, low hardware cost']],
        [['QR dynamique', 'Dynamic QR'], ['Un écran affiche un code renouvelé toutes les 30 secondes : une photo du code ne marche plus ensuite', 'A screen shows a code renewed every 30 seconds: a photo of the code stops working'], ['Sites où la fraude est un risque', 'Sites where fraud is a risk']],
      ] },
      { h: ['Installer un écran de pointage', 'Set up an attendance screen'] },
      { steps: [
        ['Dans Configuration QR, choisissez le mode dynamique pour le site, puis « Nouveau jeton ».', 'In QR settings, choose dynamic mode for the site, then “New token”.'],
        ['Copiez le jeton tout de suite : il ne sera plus jamais affiché.', 'Copy the token right away: it will never be shown again.'],
        ['Sur l’ordinateur ou la tablette de l’entrée, ouvrez la page Terminal, collez le jeton et passez en plein écran.', 'On the entrance computer or tablet, open the Terminal page, paste the token and go full screen.'],
      ] },
      { list: [
        ['**Jeton perdu** : créez un nouveau jeton. L’ancien cesse de fonctionner et l’écran doit être associé de nouveau.', '**Lost token**: create a new token. The old one stops working and the screen must be paired again.'],
        ['**Changer de mode** rend inutilisables les affiches déjà imprimées : réimprimez celle du site.', '**Changing mode** makes printed posters unusable: reprint the site poster.'],
        ['**Désactiver le QR** empêche tout pointage sur le site jusqu’à sa réactivation.', '**Deactivating the QR** blocks all attendance at the site until you reactivate it.'],
        ['Votre logo apparaît au centre des QR Codes : importez-le dans Paramètres.', 'Your logo appears in the center of the QR codes: upload it in Settings.'],
      ] },
    ] },
    { id: 'staff', icon: Users, title: ['Personnel et invitations', 'Staff and invitations'], blocks: [
      { h: ['Créer des comptes', 'Create accounts'] },
      { list: [
        ['**Un par un** : « Créer un compte employé ». Le matricule et le code personnel sont générés automatiquement.', '**One by one**: “Create employee account”. The staff number and personal code are generated automatically.'],
        ['**Par import** : téléchargez le modèle XLSX, remplissez-le, puis importez-le en CSV ou XLSX. 500 lignes au plus ; si une ligne est invalide, rien n’est importé. Catégorie : STAFF (salarié) ou INTERN (stagiaire). Les identifiants de sites à reporter dans la colonne site_id sont affichés à côté.', '**By import**: download the XLSX template, fill it in, then import it as CSV or XLSX. 500 rows at most; if one row is invalid, nothing is imported. Category: STAFF or INTERN. The site IDs for the site_id column are shown alongside.'],
      ] },
      { h: ['Transmettre le code personnel', 'Hand over the personal code'] },
      ['Le code sert à l’activation et à chaque connexion de l’employé. Envoyez l’invitation par email, SMS ou WhatsApp, ou affichez le code pour le remettre vous-même, en privé.', 'The code is used for activation and every employee sign-in. Send the invitation by email, SMS or WhatsApp, or show the code to hand it over yourself, in private.'],
      { list: [
        ['**Renvoyer l’invitation** garde le même code.', '**Resend invitation** keeps the same code.'],
        ['**Remplacer le code** : l’ancien cesse de fonctionner et l’employé est déconnecté. Envoyez ensuite une nouvelle invitation.', '**Replace code**: the old one stops working and the employee is signed out. Then send a new invitation.'],
        ['**Suspendre** bloque le compte sans effacer son historique ; vous pouvez le réactiver.', '**Suspend** blocks the account without erasing its history; you can reactivate it.'],
        ['**Sites autorisés** : un employé ne peut pointer que sur ses sites. La sélection remplace tous les sites précédents.', '**Allowed sites**: an employee can only check in at their sites. The selection replaces all previous sites.'],
      ] },
      ['Ouvrez une ligne du tableau Personnel pour voir les statistiques du mois de l’employé. [Ouvrir Personnel](/company/staff)', 'Open a row of the Staff table to see the employee’s monthly statistics. [Open Staff](/company/staff)'],
    ] },
    { id: 'schedules', icon: CalendarDays, title: ['Horaires', 'Schedules'], blocks: [
      { list: [
        ['**Modèles** : des plages horaires par jour, une tolérance de retard en minutes et un fuseau. Reprendre un nom existant crée une nouvelle version sans changer le passé.', '**Templates**: time ranges per day, a lateness tolerance in minutes and a time zone. Reusing an existing name creates a new version without changing the past.'],
        ['**Affectations** : appliquez un modèle à un employé, un service, une catégorie ou toute l’entreprise, à partir d’une date. La règle la plus précise l’emporte : employé, puis service, catégorie, entreprise.', '**Assignments**: apply a template to an employee, a department, a category or the whole company, from a date. The most specific rule wins: employee, then department, category, company.'],
        ['**Exceptions datées** : congé, repos ou horaire particulier pour un jour donné, avec une pause éventuelle.', '**Dated exceptions**: leave, rest day or special hours for a given day, with an optional break.'],
      ] },
    ] },
    { id: 'employees', icon: Smartphone, title: ['Côté employé', 'On the employee side'], blocks: [
      { steps: [
        ['L’employé ouvre l’application Flow Connect et se connecte avec son code personnel.', 'The employee opens the Flow Connect app and signs in with their personal code.'],
        ['À l’arrivée, il touche Scanner et vise le QR du site. Si le site a une zone, sa position est vérifiée.', 'On arrival, they tap Scan and point at the site QR. If the site has a zone, their location is checked.'],
        ['Au départ, il scanne de nouveau. Un départ avant l’arrivée est impossible.', 'When leaving, they scan again. A check-out before check-in is impossible.'],
      ] },
      ['Des rappels arrivent automatiquement : peu avant le début, pendant la tolérance de retard, à l’heure de fin et peu après. Vous pouvez les couper dans Paramètres.', 'Reminders arrive automatically: shortly before start, during the lateness tolerance, at end time and shortly after. You can turn them off in Settings.'],
      ['En cas d’oubli ou d’erreur, l’employé envoie une demande de correction depuis l’application.', 'If they forget or make a mistake, the employee sends a correction request from the app.'],
    ] },
    { id: 'tracking', icon: Clock, title: ['Suivi au quotidien', 'Daily follow-up'], blocks: [
      { list: [
        ['**Tableau de bord** : présence du jour, à l’heure, en retard, pas encore pointé, et activité récente. [Ouvrir](/company/overview)', '**Dashboard**: today’s attendance, on time, late, not yet checked in, and recent activity. [Open](/company/overview)'],
        ['**Pointages** : le registre de chaque journée, arrivées et départs. [Ouvrir](/company/attendance)', '**Attendance**: each day’s register, check-ins and check-outs. [Open](/company/attendance)'],
        ['**Anomalies** : retards, absences et départs manquants des 30 derniers jours, et les demandes de correction. Acceptez ou refusez chaque demande avec un motif ; l’employé en est informé. [Ouvrir](/company/exceptions)', '**Exceptions**: lateness, absences and missing check-outs over the last 30 days, and correction requests. Accept or refuse each request with a reason; the employee is notified. [Open](/company/exceptions)'],
      ] },
      ['Chaque journée est clôturée automatiquement la nuit suivante : un employé prévu sans pointage est alors compté absent.', 'Each day is closed automatically the following night: a scheduled employee with no scan is then counted absent.'],
    ] },
    { id: 'reports', icon: ChartNoAxesCombined, title: ['Rapports et exports', 'Reports and exports'], blocks: [
      ['Analysez une période par site ou par employé, puis exportez en CSV, XLSX ou PDF. Le fichier se prépare en arrière-plan et reste téléchargeable 24 heures. [Ouvrir Rapports](/company/reports)', 'Analyze a period by site or employee, then export as CSV, XLSX or PDF. The file is prepared in the background and stays downloadable for 24 hours. [Open Reports](/company/reports)'],
    ] },
    { id: 'roles', icon: ShieldCheck, title: ['Rôles et accès', 'Roles and access'], blocks: [
      { table: [
        [['Rôle', 'Role'], ['Accès', 'Access']],
        [['Administrateur', 'Administrator'], ['Toute l’entreprise, dont QR, rôles et abonnement', 'The whole company, including QR, roles and subscription']],
        [['Responsable RH', 'HR manager'], ['Seulement les permissions que vous cochez : personnel, invitations, sites, horaires, pointages, corrections, rapports…', 'Only the permissions you tick: staff, invitations, sites, schedules, attendance, corrections, reports…']],
        [['Employé', 'Employee'], ['Son propre pointage, dans l’application', 'Their own attendance, in the app']],
      ] },
      ['« Ajouter un accès RH » crée le compte avec un mot de passe initial de 12 caractères au moins, à transmettre en privé. Le menu de la personne s’adapte à sa prochaine connexion. [Ouvrir Rôles et accès](/company/roles)', '“Add HR access” creates the account with an initial password of at least 12 characters, to hand over in private. The person’s menu adapts at their next sign-in. [Open Roles & access](/company/roles)'],
    ] },
    { id: 'billing', icon: CreditCard, title: ['Abonnement', 'Subscription'], blocks: [
      { list: [
        ['L’essai gratuit dure 14 jours. Choisissez ensuite une offre au mois ou à l’année.', 'The free trial lasts 14 days. Then choose a monthly or yearly plan.'],
        ['Un code promo se saisit avant le paiement. En changeant d’offre, les jours déjà payés sont déduits.', 'Enter a promo code before payment. When changing plans, days already paid are deducted.'],
        ['Après l’échéance, vous gardez tout pendant 7 jours. Ensuite, les ajouts, imports, exports et le QR dynamique sont bloqués jusqu’au paiement ; le QR statique continue.', 'After the due date, you keep everything for 7 days. Then additions, imports, exports and dynamic QR are blocked until payment; static QR keeps working.'],
      ] },
      ['[Ouvrir Abonnement](/company/billing)', '[Open Subscription](/company/billing)'],
    ] },
    { id: 'settings', icon: Settings, title: ['Paramètres et sécurité', 'Settings and security'], blocks: [
      { list: [
        ['Nom de l’entreprise, fuseau horaire et langue des messages envoyés aux employés.', 'Company name, time zone and language of messages sent to employees.'],
        ['Rappels de pointage et notifications aux employés : activés ou non.', 'Attendance reminders and notifications to employees: on or off.'],
        ['Logo au centre des QR Codes : PNG, JPG ou WebP, 2 Mo au plus.', 'Logo in the center of QR codes: PNG, JPG or WebP, 2 MB at most.'],
        ['**Double authentification** : activez-la pour chaque administrateur et responsable RH. Un code à 6 chiffres est alors demandé à la connexion, y compris avec Google.', '**Two-factor authentication**: turn it on for every administrator and HR manager. A 6-digit code is then asked at sign-in, including with Google.'],
      ] },
      ['[Ouvrir Paramètres](/company/settings)', '[Open Settings](/company/settings)'],
    ] },
    { id: 'faq', icon: TriangleAlert, title: ['Messages d’erreur fréquents', 'Common error messages'], blocks: [
      { table: [
        [['L’employé voit', 'The employee sees'], ['Que faire', 'What to do']],
        [['Site non autorisé', 'Site not allowed'], ['Ajoutez ce site à ses sites autorisés, dans Personnel.', 'Add this site to their allowed sites, in Staff.']],
        [['Trop loin du site', 'Too far from the site'], ['Il doit être dans la zone. Si la zone est mal placée, corrigez le repère ou le rayon du site.', 'They must be inside the zone. If the zone is misplaced, fix the site pin or radius.']],
        [['Position imprécise', 'Imprecise location'], ['Activer la localisation précise du téléphone et réessayer à l’extérieur ou près d’une fenêtre.', 'Turn on precise location on the phone and retry outdoors or near a window.']],
        [['QR expiré ou invalide', 'QR expired or invalid'], ['QR dynamique : scanner le code affiché maintenant, pas une photo. QR statique : réimprimer l’affiche après un changement de mode.', 'Dynamic QR: scan the code shown now, not a photo. Static QR: reprint the poster after a mode change.']],
        [['Code refusé', 'Code refused'], ['Vérifiez que le compte n’est pas suspendu et que le code n’a pas été remplacé.', 'Check that the account is not suspended and the code was not replaced.']],
      ] },
    ] },
    { id: 'help', icon: LifeBuoy, title: ['Besoin d’aide', 'Need help'], blocks: [
      ['Ouvrez un ticket dans [Support](/company/support) : notre équipe répond dans le même fil. Pour les règles sur les données, voir la [politique de confidentialité](/privacy) et les [conditions](/terms).', 'Open a ticket in [Support](/company/support): our team answers in the same thread. For data rules, see the [privacy policy](/privacy) and the [terms](/terms).'],
    ] },
  ],
};
