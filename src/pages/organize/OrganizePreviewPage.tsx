import { useNavigate } from 'react-router-dom';
import { Button, Panel, StatusBadge, SummaryCard } from '../../components/ui';

import { useDashboard } from '../../hooks/useDashboard';
import { useSettings } from '../../hooks/useSettings';

export function OrganizePreviewPage() {
  const navigate = useNavigate();
  const { isOrganizing, latestResult, previewItems, organizeNow } = useDashboard();
  const { defaultOrganizeDirectory } = useSettings();

  const totalPreviewCount = previewItems.reduce((sum, item) => sum + item.fileCount, 0);

  const handleConfirm = async () => {
    await organizeNow();
    navigate('/history');
  };

  return (
    <section className="flex min-w-0 flex-col gap-6">
      <Panel variant="hero" className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-brand-600">整理预览</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-surface-900">确认本次整理将发生什么</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-surface-500">
              这里会提前展示文件将被归类到哪些目录；当前默认整理根目录为 `{defaultOrganizeDirectory}`，确认后会直接执行真实整理并写入本次任务回执。
            </p>
          </div>
          <StatusBadge tone="info" className="self-start">共 {totalPreviewCount} 个文件待确认</StatusBadge>
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel as="section" className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-brand-600">待执行项目</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-900">共 {totalPreviewCount} 个文件将被整理</h2>
            </div>
            <StatusBadge tone="neutral">{previewItems.length} 个目标目录</StatusBadge>
          </div>

          <div className="mt-5 space-y-3">
            {previewItems.map((item) => (
              <Panel key={item.category} variant="subtle" className="px-4 py-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{item.label}</p>
                    <p className="mt-1 text-xs text-slate-500">目标位置：{item.targetFolder}</p>
                  </div>
                  <StatusBadge tone="info">{item.fileCount} 个文件</StatusBadge>
                </div>
              </Panel>
            ))}
          </div>
        </Panel>

        <Panel as="aside" className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-brand-600">整理结果预估</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-900">执行后将获得更清爽的桌面</h2>
            </div>
            <StatusBadge tone="info">预览摘要</StatusBadge>
          </div>

          <div className="mt-5 grid gap-3">
            <SummaryCard
              title="预计移动文件"
              value={String(latestResult.movedCount)}
              hint="确认后会进入真实执行阶段，并把文件级回执同步写入历史记录。"
              badge="文件"
              tone="info"
              variant="compact"
            />
            <SummaryCard
              title="预计创建目录"
              value={String(latestResult.createdFolders)}
              hint="用于建立本次归类后的目标文件夹结构。"
              badge="目录"
              variant="compact"
            />
            <SummaryCard
              title="预计释放桌面项目"
              value={String(latestResult.releasedDesktopItems)}
              hint="帮助你快速判断整理后桌面会腾出多少可视空间。"
              badge="释放"
              variant="compact"
            />
          </div>

          <Panel variant="subtle" className="mt-5 px-4 py-4 text-sm text-slate-600">
            当前预览会先帮助确认“哪些文件将被移动到哪里”，确认后结果会同步写入历史记录页，便于回看和撤销。
          </Panel>

          <div className="mt-6 flex flex-col gap-3">
            <Button variant="primary" onClick={() => void handleConfirm()} disabled={isOrganizing} className="px-5 py-3">
              {isOrganizing ? '整理执行中...' : '确认并开始整理'}
            </Button>
            <Button onClick={() => navigate('/')} className="px-5 py-3">
              返回首页
            </Button>
          </div>
        </Panel>
      </div>
    </section>
  );
}
