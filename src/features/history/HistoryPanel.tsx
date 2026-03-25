import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Button, Panel, StatusBadge, SummaryCard } from '../../components/ui';
import { useDashboard } from '../../hooks/useDashboard';
import type { OrganizeOperationRecord } from '../../types/models';

export function HistoryPanel() {
  const { history, isReverting, operationRecords, operationRecordsByHistory, revertLatestOrganize, revertMeta } = useDashboard();
  const latestStats = useMemo(
    () => ({
      completed: operationRecords.filter((item: OrganizeOperationRecord) => item.status === 'completed').length,
      failed: operationRecords.filter((item: OrganizeOperationRecord) => item.status === 'failed').length,
      reverted: operationRecords.filter((item: OrganizeOperationRecord) => item.status === 'reverted').length,
      skipped: operationRecords.filter((item: OrganizeOperationRecord) => item.status === 'skipped').length,
    }),
    [operationRecords],
  );
  const latestHistory = history[0];

  return (
    <Panel as="section" className="p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-brand-600">历史记录</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-900">最近整理任务</h3>
        </div>
        <Button onClick={() => void revertLatestOrganize()} disabled={isReverting || !revertMeta.canRevert}>
          {isReverting ? '撤销中...' : '撤销最近一次整理'}
        </Button>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          title="最近结果总览"
          value={`成功 ${latestStats.completed}`}
          hint={`失败 ${latestStats.failed} · 撤销 ${latestStats.reverted} · 跳过 ${latestStats.skipped}`}
          badge={`${operationRecords.length} 条`}
          tone="info"
          variant="compact"
        />
        <SummaryCard
          title="最近可撤销范围"
          value={revertMeta.canRevert ? `${revertMeta.operationCount} 个文件可回退` : '暂无可撤销任务'}
          hint={revertMeta.canRevert ? '建议先查看最近任务回执，再决定是否执行恢复。' : '当新的整理结果写入后，这里会显示可回退范围。'}
          tone={revertMeta.canRevert ? 'success' : 'warning'}
          variant="compact"
        />
        <SummaryCard
          title="历史明细保留策略"
          value={latestHistory ? '最近任务优先展示文件级回执' : '当前仅显示摘要信息'}
          hint="较早任务若未保存明细，会继续保留任务标题、时间与结果摘要。"
          variant="compact"
        />
      </div>

      {latestHistory ? (
        <Panel variant="subtle" className="mt-5 bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-800">最近一次任务回执</p>
              <p className="mt-1 text-xs text-slate-500">
                {latestHistory.title} · {latestHistory.createdAt}
              </p>
            </div>
            <StatusBadge tone="info">{operationRecords.length} 条操作记录</StatusBadge>
          </div>
          <Panel variant="subtle" className="mt-4 px-4 py-3 text-sm text-slate-600">
            该区域用于突出最近一次整理/撤销的即时回执，完整历史明细请查看下方每条任务卡片。
          </Panel>
        </Panel>
      ) : null}

      <div className="mt-5 space-y-3">
        {history.map((item) => {
          const itemRecords = operationRecordsByHistory[item.id] ?? [];
          const itemStats = {
            completed: itemRecords.filter((record: OrganizeOperationRecord) => record.status === 'completed').length,
            failed: itemRecords.filter((record: OrganizeOperationRecord) => record.status === 'failed').length,
            reverted: itemRecords.filter((record: OrganizeOperationRecord) => record.status === 'reverted').length,
            skipped: itemRecords.filter((record: OrganizeOperationRecord) => record.status === 'skipped').length,
          };
          const visibleRecords = itemRecords.slice(0, 6);
          const hasMoreRecords = itemRecords.length > visibleRecords.length;

          return (
            <Panel key={item.id} variant="subtle" className="px-4 py-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-800">{item.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.createdAt}</p>
                </div>
                <StatusBadge
                  tone={item.status === 'completed' ? 'success' : item.status === 'failed' ? 'danger' : 'warning'}
                >
                  {item.status === 'completed' ? '已完成' : item.status === 'failed' ? '失败' : '已撤销'}
                </StatusBadge>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-sm text-slate-500">本次共处理 {item.movedCount} 个文件。</p>
                <Link
                  to={`/history/${item.id}`}
                  className="shrink-0 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  查看详情
                </Link>
              </div>

              {itemRecords.length > 0 ? (
                <>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <StatusBadge tone="info">明细 {itemRecords.length}</StatusBadge>
                    <StatusBadge tone="success">成功 {itemStats.completed}</StatusBadge>
                    <StatusBadge tone="danger">失败 {itemStats.failed}</StatusBadge>
                    <StatusBadge tone="warning">撤销 {itemStats.reverted}</StatusBadge>
                    <StatusBadge tone="neutral" className="bg-slate-200 text-slate-700">
                      跳过 {itemStats.skipped}
                    </StatusBadge>
                  </div>

                  <div className="mt-4 space-y-3">
                    {visibleRecords.map((record: OrganizeOperationRecord) => (
                      <Panel key={record.id} variant="subtle" className="bg-white px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="truncate text-sm font-medium text-slate-800">{record.fileName}</p>
                          <StatusBadge
                            tone={
                              record.status === 'completed'
                                ? 'success'
                                : record.status === 'failed'
                                  ? 'danger'
                                  : record.status === 'reverted'
                                    ? 'warning'
                                    : 'neutral'
                            }
                          >
                            {record.status === 'completed'
                              ? '已移动'
                              : record.status === 'failed'
                                ? '失败'
                                : record.status === 'reverted'
                                  ? '已撤销'
                                  : '已跳过'}
                          </StatusBadge>
                        </div>
                        <p className="mt-2 truncate text-xs text-slate-500">{record.sourcePath}</p>
                        <p className="mt-1 truncate text-xs text-slate-400">→ {record.targetPath}</p>
                        {record.reason ? <p className="mt-2 text-xs text-rose-500">{record.reason}</p> : null}
                      </Panel>
                    ))}
                  </div>

                  {hasMoreRecords ? (
                    <Panel variant="subtle" className="mt-4 bg-white px-4 py-3 text-sm text-slate-500">
                      当前先展示前 {visibleRecords.length} 条文件明细，其余 {itemRecords.length - visibleRecords.length} 条可继续在后续扩展为展开查看。
                    </Panel>
                  ) : null}
                </>
              ) : (
                <Panel variant="subtle" className="mt-4 bg-white px-4 py-3 text-sm text-slate-500">
                  该任务当前仅保留任务摘要，暂未找到可展示的文件级明细记录。
                </Panel>
              )}
            </Panel>
          );
        })}
      </div>
    </Panel>
  );
}
