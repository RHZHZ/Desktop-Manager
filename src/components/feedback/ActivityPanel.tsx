import { useMemo } from 'react';
import { useDashboard } from '../../hooks/useDashboard';
import { Panel, StatusBadge, SummaryCard } from '../ui';

export function ActivityPanel() {
  const { history, operationRecords, revertMeta, summary } = useDashboard();
  const latestHistory = history[0];
  const stats = useMemo(() => {
    const completed = operationRecords.filter((item) => item.status === 'completed').length;
    const failed = operationRecords.filter((item) => item.status === 'failed').length;
    const reverted = operationRecords.filter((item) => item.status === 'reverted').length;

    return { completed, failed, reverted };
  }, [operationRecords]);

  const activities = [
    latestHistory
      ? `最近任务：${latestHistory.title}（${latestHistory.createdAt}）`
      : '最近任务：暂无整理记录',
    `当前扫描结果：桌面共 ${summary.total} 个文件，覆盖 ${summary.categories} 个分类`,
    revertMeta.canRevert
      ? `最近一次整理可撤销，当前可回退 ${revertMeta.operationCount} 个文件`
      : '当前没有可撤销的最近整理任务',
  ];

  return (
    <Panel as="aside" className="h-full p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-brand-600">整理摘要</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-900">当前状态</h3>
        </div>
        <StatusBadge tone="info">辅助信息栏</StatusBadge>
      </div>

      <div className="mt-6 grid gap-3">
        <SummaryCard
          title="最近任务"
          value={latestHistory ? latestHistory.title : '暂无整理记录'}
          hint={latestHistory ? `记录时间：${latestHistory.createdAt}` : '执行整理后，这里会优先显示最新任务回执。'}
          badge={latestHistory ? '已生成' : '等待中'}
          tone="info"
          variant="compact"
        />
        <SummaryCard
          title="当前扫描结果"
          value={`${summary.total} 个文件`}
          hint={`当前共覆盖 ${summary.categories} 个分类，可继续从中间工作区查看细节。`}
          badge={`${summary.categories} 类`}
          variant="compact"
        />
        <SummaryCard
          title="最近可撤销状态"
          value={revertMeta.canRevert ? `${revertMeta.operationCount} 个文件可回退` : '暂无可撤销任务'}
          hint={revertMeta.canRevert ? '最近一次整理仍可恢复，请结合历史记录确认后再执行。' : '后续整理成功后，这里会提示最近一次可回退的范围。'}
          tone={revertMeta.canRevert ? 'success' : 'warning'}
          variant="compact"
        />
      </div>

      <div className="mt-6 space-y-3">
        {activities.map((item) => (
          <Panel key={item} variant="subtle" className="px-4 py-4 text-sm leading-6 text-slate-600">
            {item}
          </Panel>
        ))}
      </div>

      <SummaryCard
        title="最近一次文件回执"
        value={`成功 ${stats.completed} · 失败 ${stats.failed} · 已撤销 ${stats.reverted}`}
        hint="用于快速确认最近一次执行结果；更完整明细请进入历史页查看任务回执。"
        tone="info"
        variant="compact"
        className="mt-6"
      />
    </Panel>
  );
}
