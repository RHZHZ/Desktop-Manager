import { useMemo, useState } from 'react';
import { useDashboard } from '../../hooks/useDashboard';
import { useSettings } from '../../hooks/useSettings';
import type { FileCategory } from '../../types/models';
import { EmptyState, FilterChip, Panel } from '../../components/ui';

const filters: Array<{ label: string; value: FileCategory | 'all' }> = [
  { label: '全部', value: 'all' },
  { label: '图片', value: 'image' },
  { label: '文档', value: 'document' },
  { label: '压缩包', value: 'archive' },
  { label: '安装包', value: 'installer' },
  { label: '视频', value: 'video' },
];

function formatSize(size: number) {
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

export function FileListPanel() {
  const { allFiles } = useDashboard();
  const { viewMode } = useSettings();
  const [filter, setFilter] = useState<FileCategory | 'all'>('all');

  const list = useMemo(() => {
    if (filter === 'all') {
      return allFiles;
    }

    return allFiles.filter((file) => file.category === filter);
  }, [allFiles, filter]);

  return (
    <Panel as="section" className="p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-600">分类视图</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-900">当前桌面文件列表</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <FilterChip key={item.value} active={filter === item.value} onClick={() => setFilter(item.value)}>
              {item.label}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className={viewMode === 'grid' ? 'mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3' : 'mt-5 space-y-3'}>
        {list.length > 0 ? (
          list.map((file) => (
            <Panel
              key={file.id}
              variant="subtle"
              className={viewMode === 'grid' ? 'flex h-full flex-col justify-between px-4 py-4' : 'flex items-center justify-between px-4 py-4'}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-800">{file.name}</p>
                <p className="mt-1 truncate text-xs text-slate-500">{file.path}</p>
              </div>
              <div className={viewMode === 'grid' ? 'mt-4 text-left' : 'ml-4 shrink-0 text-right'}>
                <p className="text-sm font-medium capitalize text-slate-700">{file.category}</p>
                <p className="mt-1 text-xs text-slate-500">{formatSize(file.size)}</p>
              </div>
            </Panel>
          ))
        ) : (
          <EmptyState
            title="当前筛选下暂无文件"
            description="请先返回首页刷新桌面扫描结果，或切换其它分类继续查看当前桌面内容。"
            badge="空列表"
          />
        )}
      </div>
    </Panel>
  );
}
