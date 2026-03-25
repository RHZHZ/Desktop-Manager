import { Button, Panel, StatusBadge } from '../../components/ui';

import { HistoryPanel } from '../../features/history/HistoryPanel';
import { useDashboard } from '../../hooks/useDashboard';

export function HistoryPage() {
  const { isOrganizing, organizeNow } = useDashboard();

  const handleOrganizeNow = async () => {
    await organizeNow();
  };

  return (
    <section className="flex min-w-0 flex-col gap-6">
      <Panel variant="hero" className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-brand-600">历史与撤销</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-surface-900">查看最近整理记录</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-surface-500">
              当前页面会展示最近整理任务的执行结果、文件级反馈与失败原因；较早历史若缺少明细，将仅显示当时保存下来的任务摘要。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge tone="info">支持查看回执与撤销结果</StatusBadge>
            <Button variant="primary" onClick={() => {
              void handleOrganizeNow();
            }} className="px-5 py-3" loading={isOrganizing}>
              {isOrganizing ? '整理执行中...' : '立即执行一次整理'}
            </Button>
          </div>
        </div>
      </Panel>

      <HistoryPanel />
    </section>
  );
}
