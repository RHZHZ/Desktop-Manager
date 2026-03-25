import { Panel } from '../../components/ui';
import { ShortcutGroupingPanel } from '../../features/shortcuts/ShortcutGroupingPanel';


export function ShortcutsPage() {
  return (
    <section className="flex min-w-0 flex-col gap-6">
      <Panel variant="hero" className="p-6">
        <p className="text-sm font-medium text-brand-600">快捷方式面板</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-surface-900">桌面入口的 AI 分组视图</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-surface-500">
          这里优先验证“扫描快捷方式、AI 分组、本地卡片渲染”的产品链路。当前已支持真实扫描优先与本地规则分组，后续将接入真实 AI 计划与打开能力。
        </p>
      </Panel>

      <ShortcutGroupingPanel />
    </section>
  );
}


