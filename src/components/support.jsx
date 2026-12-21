import { useState } from 'react';
import { CirclePlus } from 'lucide-react';
import { refresh, useData } from '../lib/api.js';
import { dateTime } from '../lib/format.js';
import { t } from '../lib/i18n.js';
import { Async, Form, FormModal, Modal, Status, toast } from './ui.jsx';

function Message({ m, me }) {
  const mine = m.account_id === me;
  const who = mine ? t('Vous', 'You') : m.author_name ?? 'Support';
  return <div className={mine ? 'msg mine' : 'msg'}><small>{who}, {dateTime(m.created_at)}</small><p>{m.message}</p></div>;
}

/** Fil d'un ticket, commun aux trois espaces. */
export function Thread({ api, ticket, me, onClose }) {
  const q = useData(api, `/support/tickets/${ticket.id}/replies`, { all: true });
  const [sent, setSent] = useState(0);
  return (
    <Modal title={ticket.subject} onClose={onClose}>
      <Status value={ticket.status} />
      <div className="thread">
        <Message m={ticket} me={me} />
        <Async q={q} height={60}>{(list) => [...list].reverse().map((m) => <Message key={m.id} m={m} me={me} />)}</Async>
      </div>
      {ticket.status === 'CLOSED'
        ? <p className="muted">{t('Cette demande est fermée. Ouvrez-en une nouvelle si besoin.', 'This request is closed. Open a new one if needed.')}</p>
        : <Form key={sent} submit={t('Envoyer la réponse', 'Send reply')} onSubmit={async (v) => { await api.post(`/support/tickets/${ticket.id}/replies`, v); await refresh(api); setSent(sent + 1); }}
            fields={[{ name: 'message', label: t('Votre réponse', 'Your reply'), type: 'textarea', required: true, maxLength: 2000 }]} />}
    </Modal>
  );
}

export function NewTicket({ api, open }) {
  const form = (close) => (
    <FormModal title={t('Nouvelle demande', 'New request')} submit={t('Envoyer la demande', 'Send request')} onClose={close}
      onSubmit={async (v) => { await api.post('/support/tickets', v); refresh(api); toast(t('Demande envoyée', 'Request sent')); close(); }}
      fields={[
        { name: 'subject', label: t('Sujet', 'Subject'), required: true, maxLength: 150 },
        { name: 'message', label: 'Message', type: 'textarea', required: true, maxLength: 2000 },
      ]} />
  );
  return <button type="button" className="primary" onClick={() => open(form)}><CirclePlus />{t('Nouvelle demande', 'New request')}</button>;
}
