import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { TabBar } from './TabBar';
import { TopBar } from './TopBar';
import { Toasts } from '../ui/Toasts';

export function AppShell() {
  const location = useLocation();
  // Animate on top-level section change only, so tab switches feel snappy.
  const sectionKey = '/' + (location.pathname.split('/')[1] ?? '');

  return (
    <div className="min-h-dvh">
      <Sidebar />
      <div className="flex min-h-dvh flex-col pb-20 lg:pb-0 lg:pl-60">
        <TopBar />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.main
            key={sectionKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
          >
            <Outlet />
          </motion.main>
        </AnimatePresence>
      </div>
      <TabBar />
      <Toasts />
    </div>
  );
}
