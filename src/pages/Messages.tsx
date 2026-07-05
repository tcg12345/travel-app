import { useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MessageCircle, PenSquare } from 'lucide-react';
import { useMessageStore } from '../store/useMessageStore';
import { CONTACTS, contactById } from '../data/contacts';
import { Avatar } from '../components/ui/Avatar';
import { ChatThread } from '../components/chat/ChatThread';
import { cn, fmtTimeAgo } from '../lib/utils';

function ConversationList({ activeId }: { activeId?: string }) {
  const { conversations, conversationWith } = useMessageStore();
  const navigate = useNavigate();

  const sorted = useMemo(
    () => [...conversations].sort((a, b) => (b.messages.at(-1)?.ts ?? 0) - (a.messages.at(-1)?.ts ?? 0)),
    [conversations],
  );

  const startNew = (contactId: string) => {
    const conv = conversationWith(contactId);
    navigate(`/messages/${conv.id}`);
  };

  const noConvContacts = CONTACTS.filter((c) => !conversations.some((cv) => cv.contactId === c.id));

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pb-3 pt-4">
        <h1 className="text-xl font-extrabold tracking-tight">Messages</h1>
        <span className="text-xs text-ink-400">{sorted.length} chats</span>
      </div>
      <div className="flex-1 space-y-1 overflow-y-auto px-2 pb-4">
        {sorted.map((conv) => {
          const contact = contactById(conv.contactId);
          const last = conv.messages.at(-1);
          if (!contact) return null;
          return (
            <button
              key={conv.id}
              onClick={() => navigate(`/messages/${conv.id}`)}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors',
                activeId === conv.id ? 'bg-ink-100 dark:bg-ink-850' : 'hover:bg-ink-50 dark:hover:bg-ink-900',
              )}
            >
              <Avatar initials={contact.initials} color={contact.color} online={contact.isAgent} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className={cn('truncate text-sm', conv.unread > 0 ? 'font-extrabold' : 'font-semibold')}>
                    {contact.name}
                    {contact.isAgent && <span className="ml-1.5 rounded bg-violet-100 px-1 py-0.5 text-[9px] font-bold uppercase text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">Agent</span>}
                  </span>
                  {last && <span className="shrink-0 text-[10px] text-ink-400">{fmtTimeAgo(last.ts)}</span>}
                </span>
                <span className={cn('block truncate text-xs', conv.unread > 0 ? 'font-semibold text-ink-700 dark:text-ink-200' : 'text-ink-400')}>
                  {last ? (last.sender === 'me' ? 'You: ' : '') + (last.text ?? (last.tripId ? '📍 Shared a trip' : '📌 Shared a place')) : 'Say hello…'}
                </span>
              </span>
              {conv.unread > 0 && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-coral-500 text-[10px] font-bold text-white">
                  {conv.unread}
                </span>
              )}
            </button>
          );
        })}

        {noConvContacts.length > 0 && (
          <>
            <p className="px-3 pb-1 pt-4 text-[11px] font-bold uppercase tracking-wider text-ink-400">
              <PenSquare className="mr-1 inline h-3 w-3" /> Start a conversation
            </p>
            {noConvContacts.map((c) => (
              <button
                key={c.id}
                onClick={() => startNew(c.id)}
                className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors hover:bg-ink-50 dark:hover:bg-ink-900"
              >
                <Avatar initials={c.initials} color={c.color} size="sm" online={c.isAgent} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{c.name}</span>
                  <span className="block truncate text-xs text-ink-400">{c.status}</span>
                </span>
              </button>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

export function Messages() {
  const { conversationId } = useParams();
  const { conversations, ensureSeeded, sendMessage, markRead } = useMessageStore();

  useEffect(() => {
    ensureSeeded();
  }, [ensureSeeded]);

  const conv = conversations.find((c) => c.id === conversationId);
  const contact = conv ? contactById(conv.contactId) : null;

  useEffect(() => {
    if (conv && conv.unread > 0) markRead(conv.id);
  }, [conv, conv?.messages.length, markRead]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="card -mx-1 flex h-[calc(100dvh-9.5rem)] min-h-[480px] overflow-hidden !rounded-3xl lg:h-[calc(100dvh-7.5rem)]"
    >
      {/* List pane */}
      <div className={cn('w-full border-r border-ink-100 dark:border-ink-800 lg:w-80 lg:shrink-0', conv && 'hidden lg:block')}>
        <ConversationList activeId={conv?.id} />
      </div>

      {/* Thread pane */}
      <div className={cn('min-w-0 flex-1 flex-col bg-ink-50/60 dark:bg-ink-925/50', conv ? 'flex' : 'hidden lg:flex')}>
        {conv && contact ? (
          <>
            <div className="flex items-center gap-3 border-b border-ink-200/70 bg-white/70 px-4 py-3 backdrop-blur dark:border-ink-800 dark:bg-ink-925/70">
              <Link to="/messages" className="btn-ghost -ml-1.5 !p-1.5 lg:hidden" aria-label="Back">
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <Avatar initials={contact.initials} color={contact.color} size="sm" online={contact.isAgent} />
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold">{contact.name}</p>
                <p className="truncate text-[11px] text-ink-400">{contact.status}</p>
              </div>
            </div>
            <ChatThread
              messages={conv.messages}
              contact={contact}
              onSend={(text) => sendMessage(contact.id, { text })}
            />
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-100 text-ink-400 dark:bg-ink-800">
              <MessageCircle className="h-7 w-7" />
            </span>
            <h3 className="text-base font-bold">Pick a conversation</h3>
            <p className="mt-1 max-w-xs text-sm text-ink-400">
              Share trips and places with friends, or message your travel agent — everything stays in one place.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
