import { t } from '../../lib/i18n.js';
import { Attendance, Exceptions, Overview, Reports } from './attendance.jsx';
import { Invitations, Staff } from './people.jsx';
import { Departments, Roles, Sites } from './organization.jsx';
import { Schedule } from './schedule.jsx';
import { Qr } from './qr.jsx';
import { Link } from 'react-router';
import { Billing, BillingBanner, Settings, Support } from './account.jsx';
import { Doc } from '../../components/doc.jsx';
import { GUIDE } from './guide-content.js';

const Guide = () => <Doc doc={GUIDE} searchable />;

const PAGES = { overview: Overview, staff: Staff, invitations: Invitations, departments: Departments, sites: Sites, attendance: Attendance, schedule: Schedule, exceptions: Exceptions, reports: Reports, qr: Qr, roles: Roles, billing: Billing, support: Support, guide: Guide, settings: Settings };
export default function Company({ page }) {
  const Page = PAGES[page];
  return <>{page !== 'billing' && <BillingBanner />}<Page /><footer className="footer app-footer"><span>Flow Connect · {t('Espace entreprise', 'Company workspace')}</span><nav aria-label={t('Liens utiles', 'Useful links')}><Link to="/company/guide">{t('Guide', 'Guide')}</Link><Link to="/privacy">{t('Confidentialité', 'Privacy')}</Link><Link to="/terms">{t('Conditions', 'Terms')}</Link><Link to="/cookies">{t('Cookies', 'Cookies')}</Link><Link to="/legal">{t('Mentions légales', 'Legal notice')}</Link></nav></footer></>;
}
