import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MobileDrawer } from '../components/docs/MobileDrawer';
import { SearchPalette } from '../components/docs/SearchPalette';
import { Sidebar } from '../components/docs/Sidebar';
import { Toast } from '../components/docs/Toast';
import { TopBar } from '../components/docs/TopBar';
import { useDatabase } from '../lib/db-context';
import { formatDateTime } from '../lib/format';

export function AppShell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { demoResults } = useDatabase();

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    if (!location.hash) window.scrollTo({ top: 0 });
  }, [location.pathname, location.hash]);

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg)] text-[var(--fg)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:border focus:border-[var(--border)] focus:bg-[var(--surface)] focus:px-3 focus:py-2 focus:text-sm"
      >
        跳到正文
      </a>

      <TopBar onOpenSearch={openSearch} onOpenMenu={openMenu} />

      <div className="mx-auto flex w-full max-w-[1480px] flex-1">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 overflow-hidden border-r border-[var(--border)] md:block">
          <Sidebar />
        </aside>
        <main
          id="main-content"
          tabIndex={-1}
          className="flex min-h-[calc(100dvh-3.5rem)] min-w-0 flex-1 flex-col px-4 py-7 sm:px-6 lg:px-8"
        >
          <div className="mx-auto flex w-full max-w-[1080px] flex-1 flex-col">
            <div className="min-w-0 flex-1">
              <Outlet />
            </div>
            <footer className="mt-10 border-t border-[var(--border)] pb-1 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--faint)]">
                <span>
                  MySQL 示例库 · 真实执行本机 MySQL 5.7+ · 快照生成于{' '}
                  {demoResults.generatedAt ? formatDateTime(demoResults.generatedAt) : '尚未同步'}
                </span>
                <span className="font-mono">React + Vite + Express + mysql2 · 仅用于本地学习</span>
              </div>
            </footer>
          </div>
        </main>
      </div>

      <MobileDrawer open={menuOpen} onClose={closeMenu}>
        <Sidebar onNavigate={closeMenu} />
      </MobileDrawer>
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <Toast />
    </div>
  );
}
