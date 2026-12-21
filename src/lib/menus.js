import { Bell, BookOpen, Building2, CalendarDays, ChartColumn, ChartNoAxesCombined, ChartSpline, CircleDollarSign, CircleQuestionMark, Clock, CreditCard, FileText, Globe, History, House, Layers, LayoutDashboard, LogIn, Mail, MapPin, Monitor, PanelsTopLeft, Pencil, QrCode, ScanLine, Settings, ShieldCheck, Smartphone, TriangleAlert, UserPlus, UserRound, Users, Wallet, TicketPercent } from 'lucide-react';
import { can } from './api.js';

export const SPACES = [
  ['public', 'Site SaaS', 'SaaS website', Globe, '/'],
  ['mobile', 'App mobile', 'Mobile app', Smartphone, '/mobile/home'],
  ['company', 'Entreprise', 'Company', Building2, '/company/overview'],
  ['terminal', 'Terminal QR', 'QR terminal', QrCode, '/terminal'],
  ['admin', 'Super-admin', 'Super-admin', ShieldCheck, '/admin/overview'],
];
/* [clé, français, anglais, icône, permission RH ('admin' = administrateur entreprise seulement)] */
export const MENUS = {
  public: [
    ['home', 'Accueil', 'Home', House],
    ['features', 'Fonctionnalités', 'Features', PanelsTopLeft],
    ['pricing', 'Tarifs', 'Pricing', CircleDollarSign],
    ['contact', 'Contact', 'Contact', Mail],
    ['signup', 'Inscription', 'Sign up', UserPlus],
    ['login', 'Connexion', 'Sign in', LogIn],
  ],
  mobile: [
    ['home', 'Accueil', 'Home', House],
    ['scan', 'Scanner', 'Scan', ScanLine],
    ['history', 'Historique', 'History', History],
    ['stats', 'Mes statistiques', 'My statistics', ChartColumn],
    ['alerts', 'Notifications', 'Notifications', Bell],
    ['correction', 'Demande de correction', 'Correction request', Pencil],
    ['support', 'Support', 'Support', CircleQuestionMark],
    ['profile', 'Profil', 'Profile', UserRound],
  ],
  company: [
    ['overview', 'Tableau de bord', 'Dashboard', LayoutDashboard, 'dashboard.read'],
    ['staff', 'Personnel', 'Staff', Users, 'employees.read'],
    ['invitations', 'Comptes et invitations', 'Accounts & invitations', Mail, 'invitations.write'],
    ['departments', 'Services', 'Departments', Layers, 'sites.read'],
    ['sites', 'Sites', 'Locations', MapPin, 'sites.read'],
    ['attendance', 'Pointages', 'Attendance', Clock, 'reports.read'],
    ['schedule', 'Horaires', 'Schedules', CalendarDays, 'schedules.read'],
    ['exceptions', 'Anomalies', 'Exceptions', TriangleAlert, 'attendance.read'],
    ['reports', 'Rapports', 'Reports', ChartNoAxesCombined, 'reports.read'],
    ['qr', 'Configuration QR', 'QR settings', QrCode, 'admin'],
    ['roles', 'Rôles et accès', 'Roles & access', ShieldCheck, 'admin'],
    ['billing', 'Abonnement', 'Subscription', CreditCard, 'admin'],
    ['support', 'Support', 'Support', CircleQuestionMark],
    ['guide', 'Guide', 'Guide', BookOpen],
    ['settings', 'Paramètres', 'Settings', Settings],
  ],
  terminal: [['display', 'Affichage QR', 'QR display', Monitor]],
  admin: [
    ['overview', 'Vue globale', 'Overview', LayoutDashboard],
    ['companies', 'Entreprises', 'Companies', Building2],
    ['users', 'Utilisateurs', 'Users', Users],
    ['plans', 'Offres SaaS', 'SaaS plans', Wallet],
    ['promos', 'Promotions', 'Promotions', TicketPercent],
    ['billing', 'Abonnements', 'Subscriptions', CreditCard],
    ['intelligence', 'Product Intelligence', 'Product Intelligence', ChartSpline],
    ['audit', 'Journal d’activité', 'Activity log', FileText],
    ['support', 'Support', 'Support', CircleQuestionMark],
    ['roadmap', 'Roadmap', 'Roadmap', CalendarDays],
    ['settings', 'Paramètres', 'Settings', Settings],
  ],
};
/* Groupes de la barre latérale : [français, anglais, clés]. */
export const GROUPS = {
  mobile: [['Pointage', 'Attendance', ['home', 'scan', 'correction']], ['Suivi', 'Follow-up', ['history', 'stats', 'alerts']], ['Compte', 'Account', ['support', 'profile']]],
  company: [['Pilotage', 'Monitoring', ['overview', 'attendance', 'exceptions', 'reports']], ['Équipe', 'Team', ['staff', 'invitations', 'departments', 'schedule']], ['Lieux et accès', 'Places & access', ['sites', 'qr', 'roles']], ['Compte', 'Account', ['billing', 'support', 'guide', 'settings']]],
  admin: [['Plateforme', 'Platform', ['overview', 'companies', 'users', 'audit']], ['Commercial', 'Business', ['plans', 'promos', 'billing', 'support']], ['Produit', 'Product', ['intelligence', 'roadmap', 'settings']]],
};
export const menuFor = (space) => MENUS[space].filter(([, , , , p]) => space !== 'company' || !p || can('company', p));
export const pathOf = (space, page) => (space === 'public' ? (page === 'home' ? '/' : '/' + page) : space === 'terminal' ? '/terminal' : `/${space}/${page}`);
