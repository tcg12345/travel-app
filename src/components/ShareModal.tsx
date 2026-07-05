import { Send } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from './ui/Modal';
import { Avatar } from './ui/Avatar';
import { CONTACTS } from '../data/contacts';
import { useMessageStore } from '../store/useMessageStore';
import { toast } from '../store/useToastStore';

interface Props {
  open: boolean;
  onClose: () => void;
  /** What to attach to the message */
  share: { tripId?: string; placeId?: string; destId?: string };
  label: string;
}

export function ShareModal({ open, onClose, share, label }: Props) {
  const { sendMessage, conversationWith } = useMessageStore();
  const [note, setNote] = useState('');
  const navigate = useNavigate();

  const sendTo = (contactId: string) => {
    const conv = conversationWith(contactId);
    if (note.trim()) sendMessage(contactId, { text: note.trim() });
    sendMessage(contactId, { ...share, text: undefined });
    toast('Shared!', `${label} sent`, 'success');
    setNote('');
    onClose();
    navigate(`/messages/${conv.id}`);
  };

  return (
    <Modal open={open} onClose={onClose} title="Share" subtitle={label} size="sm">
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Add a note (optional)…"
        className="input-base mb-4"
      />
      <div className="space-y-1.5">
        {CONTACTS.map((c) => (
          <button
            key={c.id}
            onClick={() => sendTo(c.id)}
            className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-ink-100 dark:hover:bg-ink-850"
          >
            <Avatar initials={c.initials} color={c.color} size="sm" online={c.isAgent} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{c.name}</span>
              <span className="block truncate text-xs text-ink-400">{c.status}</span>
            </span>
            <Send className="h-4 w-4 text-ink-300" />
          </button>
        ))}
      </div>
    </Modal>
  );
}
