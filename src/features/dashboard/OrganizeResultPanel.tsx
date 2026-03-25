import { useMemo } from 'react';
import type { OrganizeOperationRecord } from '../../types/models';
import { useDashboard } from '../../hooks/useDashboard';
import { Button, Panel, StatusBadge } from '../../components/ui';


export function OrganizeResultPanel() {

  const { isReverting, latestResult, operationRecords, revertLatestOrganize, revertMeta } = useDashboard();
  const isReverted = latestResult.movedCount === 0;
  const stats = useMemo(() => {
    const completed = operationRecords.filter((item) => item.status === 'completed').length;
    const failed = operationRecords.filter((item) => item.status === 'failed').length;
    const reverted = operationRecords.filter((item) => item.status === 'reverted').length;

    return { completed, failed, reverted };
  }, [operationRecords]);

  return (
    <Panel as="section" className="p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-brand-600">最近结果</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-900">上一次整理反馈</h3>
        </div>
        <Button onClick={() => void revertLatestOrganize()} disabled={isReverting}>
          {isReverting ? '撤销中...' : '撤销整理'}
        </Button>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <Panel variant="subtle" className="p-4">
          <p className="text-sm text-slate-500">移动文件</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{latestResult.movedCount}</p>
        </Panel>
        <Panel variant="subtle" className="p-4">
          <p className="text-sm text-slate-500">新建目录</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{latestResult.createdFolders}</p>
        </Panel>
        <Panel variant="subtle" className="p-4">
          <p className="text-sm text-slate-500">释放桌面项目</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{latestResult.releasedDesktopItems}</p>
        </Panel>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <Panel variant="subtle" className="px-4 py-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">成功移动</p>
          <p className="mt-2 text-xl font-semibold text-slate-900">{stats.completed}</p>
        </Panel>
        <Panel variant="subtle" className="px-4 py-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">移动失败</p>
          <p className="mt-2 text-xl font-semibold text-slate-900">{stats.failed}</p>
        </Panel>
        <Panel variant="subtle" className="px-4 py-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">已撤销</p>
          <p className="mt-2 text-xl font-semibold text-slate-900">{stats.reverted}</p>
        </Panel>
      </div>

      <div className={`mt-5 rounded-3xl p-4 text-sm leading-6 ${isReverted ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
        {isReverted
          ? `最近一次整理已撤销，本次共回退 ${revertMeta.operationCount} 个文件。`
          : revertMeta.canRevert
            ? `当前显示的是最近一次整理结果，可继续在历史记录页查看任务详情；本次可撤销文件数为 ${revertMeta.operationCount}。`
            : '当前没有可撤销的最近整理任务；如果本次未移动文件，请先检查目标目录、权限或文件冲突提示。'}
      </div>

      {operationRecords.length > 0 ? (
        <Panel variant="subtle" className="mt-5 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-700">文件执行明细</p>
              <p className="mt-1 text-xs text-slate-500">展示最近一次整理或撤销返回的前 6 条文件级结果。</p>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-500">
              {operationRecords.length} 条记录
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {operationRecords.slice(0, 6).map((item: OrganizeOperationRecord) => (
              <Panel key={item.id} variant="subtle" className="bg-white px-4 py-3 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-medium text-slate-800">{item.fileName}</p>
                  <StatusBadge
                    tone={
                      item.status === 'completed'
                        ? 'success'
                        : item.status === 'failed'
                          ? 'danger'
                          : item.status === 'reverted'
                            ? 'warning'
                            : 'neutral'
                    }
                  >
                    {item.status === 'completed'
                      ? '已移动'
                      : item.status === 'failed'
                        ? '失败'
                        : item.status === 'reverted'
                          ? '已撤销'
                          : '已跳过'}
                  </StatusBadge>

                </div>
                <p className="mt-2 truncate text-xs text-slate-500">{item.sourcePath}</p>
                <p className="mt-1 truncate text-xs text-slate-400">→ {item.targetPath}</p>
                {item.reason ? <p className="mt-2 text-xs text-rose-500">{item.reason}</p> : null}
              </Panel>
            ))}
          </div>
        </Panel>
      ) : null}
    </Panel>
  );

}

