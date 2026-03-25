import { NavLink, type NavLinkRenderProps } from 'react-router-dom';
import { Panel } from '../ui';


const items = [
  { label: '首页', to: '/' },
  { label: '文件分类', to: '/files' },
  { label: '快捷方式', to: '/shortcuts' },
  { label: '历史记录', to: '/history' },
  { label: '设置', to: '/settings' },
];


export function Sidebar() {
  return (
    <Panel as="aside" className="hidden h-full w-[248px] shrink-0 overflow-y-auto overscroll-contain p-5 lg:block">


      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-500">Desktop Manager</p>
        <h2 className="mt-3 text-xl font-semibold text-surface-900">桌面整理助手</h2>
        <p className="mt-2 text-sm leading-6 text-surface-500">现代 Windows 桌面工具体验，兼顾安静质感与清晰秩序。</p>
      </div>
      <nav className="mt-8 space-y-2">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }: NavLinkRenderProps) =>
              `flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm transition ${
                isActive
                  ? 'border-brand-100 bg-brand-50/90 text-brand-700 shadow-sm'
                  : 'border-transparent text-surface-600 hover:border-white/80 hover:bg-white/60 hover:text-surface-900'
              }`
            }
          >
            {({ isActive }: NavLinkRenderProps) => (
              <>
                <span>{item.label}</span>
                {isActive ? <span className="text-[10px] text-brand-500">●</span> : null}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </Panel>
  );
}


