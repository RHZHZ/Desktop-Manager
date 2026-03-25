import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button, Panel, StatusBadge } from '../../components/ui';

import { DashboardOverview } from '../../features/dashboard/DashboardOverview';
import { OrganizeResultPanel } from '../../features/dashboard/OrganizeResultPanel';
import { RecentFilesPanel } from '../../features/dashboard/RecentFilesPanel';
import { useDashboard } from '../../hooks/useDashboard';
import { getRuntimeMode } from '../../services/tauri/invoke';

export function HomePage() {
  const navigate = useNavigate();
  const { isPreparingPreview, isScanning, operationRecords, preparePreview, simulateScan } = useDashboard();
  const runtimeMode = getRuntimeMode();

  const isWebPreview = runtimeMode === 'web';

  const handlePreview = async () => {
    await preparePreview();
    navigate('/organize/preview');
  };

  return (
    <section className="flex min-w-0 flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <Panel variant="hero" className="p-6">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-brand-600">桌面整理总览</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-surface-900">让杂乱桌面回归整洁与秩序</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-surface-500">
                {isWebPreview
                  ? '当前运行在浏览器预览模式，页面会使用内置演示数据；如需读取真实桌面文件并执行整理，请使用 tauri:dev 启动桌面端。'
                  : '当前运行在桌面模式，扫描会读取本机桌面，整理与撤销会调用本地 Tauri / Rust 后端，整体体验更贴近 Windows 桌面工作台。'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => void simulateScan()} loading={isScanning} className="px-5 py-3">
                {isScanning ? '扫描中...' : '刷新桌面扫描'}
              </Button>

              <Button onClick={() => navigate('/shortcuts')} className="px-5 py-3">
                查看快捷方式分组
              </Button>

              <Button variant="primary" onClick={() => void handlePreview()} loading={isPreparingPreview} className="px-5 py-3">
                {isPreparingPreview ? '准备预览中...' : '进入整理预览'}
              </Button>
            </div>
          </div>
          {isWebPreview ? (
            <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              当前为 Web 预览模式：页面可联调，但扫描、预览和整理结果均来自演示数据；请使用 `npm run tauri:dev` 进入真实桌面模式。
            </div>
          ) : (
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              当前为 Tauri 桌面模式：扫描会读取本机桌面目录，整理结果与失败原因会直接来自 Rust 后端执行回执。
            </div>
          )}

          <DashboardOverview />

          {operationRecords.length > 0 ? (
            <Panel variant="subtle" className="mt-6 px-4 py-4 text-sm text-slate-600">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge tone="success">成功 {operationRecords.filter((item) => item.status === 'completed').length}</StatusBadge>
                <StatusBadge tone="danger">失败 {operationRecords.filter((item) => item.status === 'failed').length}</StatusBadge>
                <StatusBadge tone="neutral">跳过 {operationRecords.filter((item) => item.status === 'skipped').length}</StatusBadge>
              </div>
              <p className="mt-3">最近一次整理回执已同步到当前工作台，可继续前往历史记录查看文件级结果。</p>
            </Panel>
          ) : null}
        </Panel>
      </motion.div>

      <RecentFilesPanel />
      <OrganizeResultPanel />
    </section>
  );
}
