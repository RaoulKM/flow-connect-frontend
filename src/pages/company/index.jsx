import { t } from '../../lib/i18n.js';
import { Attendance, Exceptions, Overview, Reports } from './attendance.jsx';
import { Invitations, Staff } from './people.jsx';
import { Departments, Roles, Sites } from './organization.jsx';
import { Schedule } from './schedule.jsx';
import { Qr } from './qr.jsx';
import { Billing, BillingBanner, Settings, Support } from './account.jsx';

const PAGES = { overview: Overview, staff: Staff, invitations: Invitations, departments: Departments, sites: Sites, attendance: Attendance, schedule: Schedule, exceptions: Exceptions, reports: Reports, qr: Qr, roles: Roles, billing: Billing, support: Support, settings: Settings };
export default function Company({ page }) {
  const Page = PAGES[page];
  return <>{page !== 'billing' && <BillingBanner />}<Page /><footer className="footer">Flow Connect · {t('Espace entreprise', 'Company workspace')}</footer></>;
}
