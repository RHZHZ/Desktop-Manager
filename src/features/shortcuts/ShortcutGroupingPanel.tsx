import { useEffect, useMemo, useState } from 'react';
import { LoadingState, Panel, StatusBadge } from '../../components/ui';
import { groupShortcutsWithAI, scanDesktopShortcuts } from '../../services/ai/shortcutGrouper';
import type { AIShortcutGroupingPlan, DesktopShortcutItem } from '../../types/shortcut-ai';

export function ShortcutGroupingPanel() {
  const [items, setItems] = useState<DesktopShortcutItem[]>([]);
  const [plan, setPlan] = useState<AIShortcutGroupingPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setIsLoading(true);
      const shortcutItems = await scanDesktopShortcuts();
      const groupingPlan = await groupShortcutsWithAI(shortcutItems);
      setItems(shortcutItems);
      setPlan(groupingPlan);
      setIsLoading(false);
    })();
  }, []);

  const itemMap = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);

  if (isLoading) {
    return (
      <Panel as="section" className="p-5">
        <p className="text-sm font-medium text-brand-600">快捷方式分组</p>
        <h3 className="mt-2 text-xl font-semibold text-surface-900">正在生成 AI 分组方案...</h3>
        <LoadingState
          title="正在读取桌面快捷方式并生成方案"
          description="桌面模式下会优先使用真实扫描结果，Web 预览环境则自动回退到 mock 数据。"
          badge="AI 分析中"
          className="mt-5"
        />
      </Panel>
    );
  }

  return (
    <Panel as="section" className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-brand-600">快捷方式分组</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-900">AI 驱动的桌面入口分组面板</h3>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            当前面板先在应用内模拟展示桌面快捷方式分组结果，后续可以扩展到伪桌面模式与桌面覆盖层。
          </p>
        </div>
        <Panel variant="subtle" className="px-4 py-3 text-right text-xs text-slate-500">
          <p>快捷方式 {items.length}</p>
          <p className="mt-1">分组 {plan?.groups.length ?? 0}</p>
        </Panel>
      </div>

      {plan?.warnings.length ? (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {plan.warnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        {plan?.groups.map((group) => (
          <Panel as="article" key={group.id} variant="subtle" className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">{group.title}</p>
                <p className="mt-2 text-xs leading-5 text-slate-500">{group.reason}</p>
              </div>
              <StatusBadge tone="info">置信度 {Math.round(group.confidence * 100)}%</StatusBadge>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {group.items.map((itemId) => {
                const item = itemMap.get(itemId);
                if (!item) {
                  return null;
                }

                return (
                  <Panel key={item.id} variant="subtle" className="bg-white/82 px-4 py-3 shadow-soft">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-medium text-slate-800">{item.name}</p>
                      <StatusBadge tone="neutral" className="bg-slate-100 text-slate-500">
                        {item.url ? '网页' : '应用'}
                      </StatusBadge>
                    </div>
                    <p className="mt-2 truncate text-xs text-slate-500">{item.targetPath ?? item.url ?? item.sourcePath}</p>
                    <p className="mt-2 text-[11px] text-slate-400">最近更新：{item.updatedAt}</p>
                  </Panel>
                );
              })}
            </div>
          </Panel>
        ))}
      </div>

      {plan?.ungrouped.length ? (
        <Panel
          variant="subtle"
          className="mt-6 border-dashed border-slate-200/90 bg-white/70 px-4 py-4"
          style={{ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' }}
        >
          <p className="text-sm font-medium text-slate-800">待确认快捷方式</p>
          <div className="mt-3 space-y-3">
            {plan.ungrouped.map((item) => {
              const shortcut = itemMap.get(item.itemId);
              return (
                <Panel key={item.itemId} variant="subtle" className="px-4 py-3">
                  <p className="text-sm font-medium text-slate-800">{shortcut?.name ?? item.itemId}</p>
                  <p className="mt-2 text-xs leading-5 text-slate-500">{item.reason}</p>
                </Panel>
              );
            })}
          </div>
        </Panel>
      ) : null}
    </Panel>
  );
}
