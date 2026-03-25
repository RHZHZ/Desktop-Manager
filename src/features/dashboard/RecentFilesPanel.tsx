import { useDashboard } from '../../hooks/useDashboard';
import { Panel } from '../../components/ui';

function formatSize(size: number) {

  if (size >= 1024 * 1024) {
    return `${(size / 1024 / 1024).toFixed(1)} MB`;
  }

  return `${Math.round(size / 1024)} KB`;
}

export function RecentFilesPanel() {
  const { recentFiles } = useDashboard();

  return (
    <Panel as="section" className="p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-brand-600">最近新增</p>
          <h3 className="mt-2 text-xl font-semibold text-surface-900">待整理文件概览</h3>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
          {recentFiles.length} 个项目
        </span>
      </div>
      <div className="mt-5 space-y-3">
        {recentFiles.map((file) => (
          <Panel key={file.id} variant="subtle" className="flex items-center justify-between px-4 py-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-800">{file.name}</p>
              <p className="mt-1 truncate text-xs text-slate-500">{file.path}</p>
            </div>
            <div className="ml-4 shrink-0 text-right">
              <p className="text-sm font-medium text-slate-700">{formatSize(file.size)}</p>
              <p className="mt-1 text-xs text-slate-500">{file.updatedAt}</p>
            </div>
          </Panel>
        ))}
      </div>
    </Panel>
  );

}
