let lang = localStorage.getItem('fc.lang') === 'en' ? 'en' : 'fr';
export const getLang = () => lang;
export const locale = () => (lang === 'fr' ? 'fr-FR' : 'en-GB');
export function setLang(next) {
  lang = next;
  localStorage.setItem('fc.lang', next);
  document.documentElement.lang = next;
}
document.documentElement.lang = lang;

/** t('Texte français', 'English text') */
export const t = (fr, en) => (lang === 'fr' ? fr : en);

const LABELS = {
  ACTIVE: ['Actif', 'Active'], ARCHIVED: ['Archivé', 'Archived'], SUSPENDED: ['Suspendu', 'Suspended'], DISABLED: ['Désactivé', 'Disabled'],
  CREATED: ['Compte créé', 'Account created'], INVITED: ['Invitation envoyée', 'Invitation sent'],
  STAFF: ['Staff', 'Staff'], INTERN: ['Stagiaire', 'Intern'],
  PRESENT: ['Présent', 'Present'], LATE: ['Retard', 'Late'], ABSENT: ['Absent', 'Absent'], COMPLETED: ['Sorti', 'Checked out'], INCOMPLETE: ['Départ manquant', 'Missing check-out'], CORRECTED: ['Corrigé', 'Corrected'],
  PENDING: ['En attente', 'Pending'], APPROVED: ['Acceptée', 'Approved'], REJECTED: ['Refusée', 'Rejected'],
  STATIC: ['Statique', 'Static'], DYNAMIC: ['Dynamique', 'Dynamic'],
  QUEUED: ['En file', 'Queued'], SENT: ['Envoyée', 'Sent'], DELIVERED: ['Reçue', 'Delivered'], FAILED: ['Échec', 'Failed'], SIMULATED: ['Simulée', 'Simulated'], MANUAL: ['Remise en main propre', 'Handed over'],
  EMAIL: ['Email', 'Email'], SMS: ['SMS', 'SMS'], WHATSAPP: ['WhatsApp', 'WhatsApp'],
  OPEN: ['Ouvert', 'Open'], IN_PROGRESS: ['En cours', 'In progress'], CLOSED: ['Fermé', 'Closed'],
  PLANNED: ['Prévu', 'Planned'], RELEASED: ['Livré', 'Released'], LOW: ['Basse', 'Low'], MEDIUM: ['Moyenne', 'Medium'], HIGH: ['Haute', 'High'],
  TRIAL: ['Essai', 'Trial'], GRACE: ['À renouveler', 'Renewal due'], EXPIRED: ['Expiré', 'Expired'], month: ['Mensuel', 'Monthly'], year: ['Annuel', 'Yearly'], EXHAUSTED: ['Épuisé', 'Used up'],
  ENDED: ['Terminé', 'Ended'], PAID: ['Payé', 'Paid'], SUCCEEDED: ['Payé', 'Paid'],
  ORG: ['Toute l’entreprise', 'Whole company'], CATEGORY: ['Catégorie', 'Category'], DEPARTMENT: ['Service', 'Department'], MEMBER: ['Employé', 'Employee'],
  WORK: ['Travail', 'Work'], OFF: ['Repos', 'Day off'], IN: ['Arrivée', 'Check-in'], OUT: ['Départ', 'Check-out'],
  COMPANY_ADMIN: ['Administrateur entreprise', 'Company admin'], HR: ['RH', 'HR'], EMPLOYEE: ['Employé', 'Employee'], SUPER_ADMIN: ['Super-admin', 'Super-admin'],
  employee_created: ['Compte employé créé', 'Employee account created'], employee_updated: ['Employé modifié', 'Employee updated'], suspend: ['Compte suspendu', 'Account suspended'],
  invitation: ['Invitation créée', 'Invitation created'], correction_decision: ['Correction traitée', 'Correction reviewed'], permissions_updated: ['Permissions modifiées', 'Permissions updated'],
  code_rotated: ['Code personnel remplacé', 'Personal code replaced'], sites_updated: ['Sites modifiés', 'Locations updated'], created: ['Élément créé', 'Item created'], cancel_renewal: ['Renouvellement arrêté', 'Renewal cancelled'],
  organization_status: ['Statut entreprise modifié', 'Company status changed'], setting_updated: ['Paramètre modifié', 'Setting updated'], plan_updated: ['Offre modifiée', 'Plan updated'], assignment_end: ['Affectation terminée', 'Assignment ended'],
  org_created: ['Entreprise créée', 'Company created'], qr_configured: ['QR configuré', 'QR configured'], scan_accepted: ['Pointage accepté', 'Scan accepted'], account_activated: ['Compte activé', 'Account activated'], invite_requested: ['Invitation demandée', 'Invitation requested'], report_exported: ['Rapport exporté', 'Report exported'],
};
export const label = (key) => (LABELS[key] ? t(...LABELS[key]) : String(key ?? '—').replaceAll('_', ' '));
