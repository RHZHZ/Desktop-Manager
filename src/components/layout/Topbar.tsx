import { useLocation } from 'react-router-dom';
import { Button, Input, Panel } from '../ui';
import { getRuntimeMode } from '../../services/tauri/invoke';



const titleMap: Record<string, { eyebrow: string; title: string }> = {
  '/': {
    eyebrow: '欢迎回来',
    title: '今天也把桌面整理得更清爽一些',
  },
  '/files': {
    eyebrow: '分类浏览',
    title: '按类别查看和筛选当前桌面内容',
  },
  '/organize/preview': {
    eyebrow: '整理预览',
    title: '确认整理结果后再执行操作',
  },
  '/history': {
    eyebrow: '整理记录',
    title: '回看最近任务并保留撤销能力',
  },
  '/settings': {
    eyebrow: '应用设置',
    title: '配置整理偏好与界面行为',
  },
};

export function Topbar() {
  const location = useLocation();
  const content = titleMap[location.pathname] ?? titleMap['/'];
  const runtimeMode = getRuntimeMode();
  const runtimeLabel = runtimeMode === 'tauri' ? '桌面模式' : 'Web 预览';
  const runtimeClasses =
    runtimeMode === 'tauri'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : 'border-amber-200 bg-amber-50 text-amber-700';

  return (
    <Panel as="header" className="flex flex-col gap-4 px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-medium text-surface-500">{content.eyebrow}</p>
        <h3 className="text-lg font-semibold text-surface-900">{content.title}</h3>
      </div>
      <div className="flex w-full flex-wrap items-center gap-3 xl:w-auto xl:justify-end">
        <span className={`rounded-full border px-3 py-1 text-xs font-medium ${runtimeClasses}`}>
          {runtimeLabel}
        </span>

        <Input className="min-w-[220px] flex-1 xl:w-64 xl:flex-none" placeholder="搜索文件、分类或操作" />
        <Button className="shrink-0">视图切换</Button>
      </div>
    </Panel>
  );
}


