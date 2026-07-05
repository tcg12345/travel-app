import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, CalendarClock, Globe2, ShieldCheck } from 'lucide-react';
import { useMessageStore } from '../store/useMessageStore';
import { AGENT_CONTACT } from '../data/contacts';
import { AGENT_QUICK_PROMPTS } from '../data/agent';
import { Avatar } from '../components/ui/Avatar';
import { ChatThread } from '../components/chat/ChatThread';

export function Agent() {
  const { conversations, ensureSeeded, conversationWith, sendMessage, markRead } = useMessageStore();

  useEffect(() => {
    ensureSeeded();
    // Make sure the agent conversation exists even before seeding order settles.
    conversationWith(AGENT_CONTACT.id);
  }, [ensureSeeded, conversationWith]);

  const conv = conversations.find((c) => c.contactId === AGENT_CONTACT.id);

  useEffect(() => {
    if (conv && conv.unread > 0) markRead(conv.id);
  }, [conv, conv?.messages.length, markRead]);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Agent profile card */}
      <motion.aside initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 lg:col-span-1">
        <div className="card overflow-hidden">
          <div
            className="grain h-24"
            style={{ backgroundImage: 'linear-gradient(120deg, #8b5cf6, #6366f1 60%, #0ea5e9)' }}
          />
          <div className="-mt-8 px-5 pb-5">
            <Avatar initials={AGENT_CONTACT.initials} color={AGENT_CONTACT.color} size="lg" online className="ring-4 ring-white dark:ring-ink-900" />
            <div className="mt-3 flex items-center gap-1.5">
              <h2 className="text-lg font-extrabold tracking-tight">{AGENT_CONTACT.name}</h2>
              <BadgeCheck className="h-4.5 w-4.5 text-brand-500" />
            </div>
            <p className="text-sm text-ink-400">Senior Travel Agent · Atlas Concierge</p>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-500 dark:text-ink-400">
              12 years crafting trips across 60+ countries. Tell me what you’re dreaming of and I’ll handle
              the logistics — flights, stays, reservations and the little details in between.
            </p>
            <div className="mt-4 space-y-2.5 border-t border-ink-100 pt-4 text-[13px] dark:border-ink-800">
              <p className="flex items-center gap-2.5 text-ink-600 dark:text-ink-300">
                <CalendarClock className="h-4 w-4 text-brand-500" /> Replies within minutes, 24/7
              </p>
              <p className="flex items-center gap-2.5 text-ink-600 dark:text-ink-300">
                <Globe2 className="h-4 w-4 text-brand-500" /> Speaks EN · ES · JP
              </p>
              <p className="flex items-center gap-2.5 text-ink-600 dark:text-ink-300">
                <ShieldCheck className="h-4 w-4 text-brand-500" /> Bookings protected by Atlas Guarantee
              </p>
            </div>
          </div>
        </div>
        <div className="card hidden p-5 lg:block">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-400">What Mara can do</p>
          <ul className="mt-3 space-y-2 text-[13px] text-ink-600 dark:text-ink-300">
            <li>· Shortlist destinations for your dates & budget</li>
            <li>· Sketch day-by-day itineraries</li>
            <li>· Compare hotels honestly</li>
            <li>· Handle changes and cancellations</li>
            <li>· Review a trip you share with her</li>
          </ul>
        </div>
      </motion.aside>

      {/* Chat */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="card flex h-[calc(100dvh-11rem)] min-h-[480px] flex-col overflow-hidden !rounded-3xl bg-ink-50/60 dark:bg-ink-925/50 lg:col-span-2 lg:h-[calc(100dvh-7.5rem)]"
      >
        {conv && (
          <ChatThread
            messages={conv.messages}
            contact={AGENT_CONTACT}
            onSend={(text) => sendMessage(AGENT_CONTACT.id, { text })}
            quickPrompts={AGENT_QUICK_PROMPTS}
            placeholder="Ask Mara anything about your travels…"
          />
        )}
      </motion.div>
    </div>
  );
}
