import { Panel, StatusBadge } from '../../components/ui';
import { FileListPanel } from '../../features/files/FileListPanel';

export function FilesPage() {
  return (
    <section className="flex min-w-0 flex-col gap-6">
      <Panel variant="hero" className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-brand-600">文件分类</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-surface-900">按类别查看当前桌面内容</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-surface-500">
              当前分类页会展示最近一次扫描得到的桌面文件结果，可按图片、文档、压缩包、安装包和视频等类别快速筛选查看。
            </p>
          </div>
          <StatusBadge tone="info" className="self-start">支持分类筛选与列表/网格切换</StatusBadge>
        </div>
      </Panel>

      <FileListPanel />
    </section>
  );
}


