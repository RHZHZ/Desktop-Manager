import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { OrganizeOperationRecord } from '../../types/models';
import { useDashboard } from '../../hooks/useDashboard';
import { Button, EmptyState, Panel, StatusBadge, SummaryCard } from '../../components/ui';

export function HistoryDetailPage() {
  const { historyId } = useParams<{ historyId: string }>();
  const { history, isReverting, operationRecordsByHistory, revertOperationById } = useDashboard();

  const targetHistory = useMemo(() => history.find((item) => item.id === historyId) ?? null, [history, historyId]);
  const records = historyId ? operationRecordsByHistory[historyId] ?? [] : [];
  const stats = useMemo(
    () => ({
      completed: records.filter((item: OrganizeOperationRecord) => item.status === 'completed').length,
      failed: records.filter((item: OrganizeOperationRecord) => item.status === 'failed').length,
      reverted: records.filter((item: OrganizeOperationRecord) => item.status === 'reverted').length,
      skipped: records.filter((item: OrganizeOperationRecord) => item.status === 'skipped').length,
    }),
    [records],
  );

  if (!targetHistory) {
    return (
      <section className="flex min-w-0 flex-col gap-6">
        <Panel variant="hero" className="p-6">
          <p className="text-sm font-medium text-brand-600">任务详情</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">未找到对应历史任务</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            当前任务可能已被清理，或者页面链接已失效。你可以先返回历史记录页重新选择任务。
          </p>
        </Panel>
        <EmptyState
          title="当前链接已失效"
          description="请返回历史记录页重新选择任务；后续如果补齐持久化索引，这里也可以继续增强为自动纠错跳转。"
          badge="任务未命中"
          action={<Link to="/history" className="inline-flex rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">返回历史记录</Link>}
        />
      </section>
    );
  }

  return (
    <section className="flex min-w-0 flex-col gap-6">
      <Panel variant="hero" className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-brand-600">任务详情</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{targetHistory.title}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
              这里展示本次整理任务的完整文件操作回执。后续可以在这里继续接入单条撤销、筛选和搜索能力。
            </p>
          </div>
          <Link
            to="/history"
            className="inline-flex rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            返回历史记录
          </Link>
        </div>
      </Panel>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="任务时间" value={targetHistory.createdAt} hint="用于确认本次整理回执所属的执行时间。" badge="时间" variant="compact" />
        <SummaryCard title="总记录数" value={String(records.length)} hint="当前任务下已加载的文件级操作记录总数。" badge="记录" tone="info" variant="compact" />
        <SummaryCard title="成功与失败" value={`成功 ${stats.completed} · 失败 ${stats.failed}`} hint={`撤销 ${stats.reverted} · 跳过 ${stats.skipped}`} tone="success" variant="compact" />
        <SummaryCard title="当前能力" value="支持单条撤销" hint="仅已成功移动的文件可在此页面直接回退。" badge="回退" variant="compact" />
      </div>

      <Panel as="section" className="p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-brand-600">文件操作明细</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">逐条查看本次任务中的每个文件</h2>
          </div>
          <StatusBadge tone="success">支持单条撤销</StatusBadge>
        </div>

        {records.length > 0 ? (
          <div className="mt-5 space-y-3">
            {records.map((record: OrganizeOperationRecord) => (
              <Panel key={record.id} variant="subtle" className="bg-white px-4 py-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">

                    <p className="truncate text-sm font-medium text-slate-800">{record.fileName}</p>
                    <p className="mt-1 text-xs text-slate-500">分类：{record.category}</p>
                  </div>
                  <div className="flex items-center gap-2">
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
                    <Button
                      onClick={() => {
                        if (historyId) {
                          void revertOperationById(historyId, record.id);
                        }
                      }}
                      disabled={record.status !== 'completed'}
                      loading={isReverting && record.status === 'completed'}
                      className="px-4 py-2 text-xs"
                    >
                      {isReverting && record.status === 'completed' ? '撤销中...' : '撤销此文件'}
                    </Button>
                  </div>
                </div>
                <Panel variant="subtle" className="mt-3 bg-white/80 px-4 py-3 text-xs leading-5 text-slate-500">
                  <p className="truncate">原路径：{record.sourcePath}</p>
                  <p className="mt-1 truncate">目标路径：{record.targetPath}</p>
                  <p className="mt-1 truncate">目标目录：{record.targetFolder}</p>
                  {record.reason ? <p className="mt-2 text-rose-500">原因：{record.reason}</p> : null}
                </Panel>
              </Panel>
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-5"
            title="当前任务暂未找到文件级明细"
            description="后续可以继续从持久化数据中补齐；当前仍保留任务摘要、时间和结果统计，方便确认任务存在。"
            badge="暂无明细"
          />
        )}
      </Panel>
    </section>
  );
}
