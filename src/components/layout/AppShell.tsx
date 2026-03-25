import { ReactNode } from 'react';
import { ActivityPanel } from '../feedback/ActivityPanel';
import { NoticeCenter } from '../feedback/NoticeCenter';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';


type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="h-screen overflow-hidden bg-slate-100 text-slate-900">
      <NoticeCenter />
      <div className="mx-auto flex h-full max-w-[1600px] gap-6 p-4 lg:p-6">
        <Sidebar />
        <div className="flex min-w-0 min-h-0 flex-1 flex-col gap-4 lg:gap-6">
          <Topbar />
          <main className="grid min-w-0 min-h-0 flex-1 grid-cols-1 gap-6 overflow-hidden xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 min-h-0 overflow-y-auto overscroll-contain pr-1">
              {children}
            </div>
            <div className="hidden min-h-0 xl:block xl:overflow-y-auto xl:overscroll-contain xl:pr-1">
              <ActivityPanel />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

