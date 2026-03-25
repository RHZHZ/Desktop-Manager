import { useState } from 'react';
import { FilterChip, Input, Panel, SettingToggleCard, StatusBadge } from '../../components/ui';
import { useSettings } from '../../hooks/useSettings';
import { setAutostartEnabled } from '../../services/tauri/autostart';
import { getRuntimeMode } from '../../services/tauri/invoke';
import { useNoticeStore } from '../../stores/useNoticeStore';



export function SettingsPage() {
  const {
    defaultOrganizeDirectory,
    autoOrganizeEnabled,
    startupActionMode,
    autoRunInterval,
    launchAtStartup,
    notificationsEnabled,
    viewMode,
    updateDefaultOrganizeDirectory,
    setAutoOrganizeEnabled,
    setLaunchAtStartup,

    setNotificationsEnabled,
    setViewMode,
  } = useSettings();


  const [isUpdatingAutostart, setIsUpdatingAutostart] = useState(false);
  const runtimeMode = getRuntimeMode();

  const handleToggleAutostart = async () => {
    if (runtimeMode !== 'tauri') {
      useNoticeStore.getState().pushNotice({
        title: '当前为 Web 预览模式',
        description: '开机启动仅在 Tauri 桌面模式下可配置。',
        tone: 'warning',
      });
      return;
    }

    setIsUpdatingAutostart(true);
    const nextValue = !launchAtStartup;
    const appliedValue = await setAutostartEnabled(nextValue);
    setLaunchAtStartup(appliedValue);
    setIsUpdatingAutostart(false);

    useNoticeStore.getState().pushNotice({
      title: appliedValue ? '已开启开机启动' : '已关闭开机启动',
      description: appliedValue ? '应用已注册为系统启动项。' : '应用已从系统启动项中移除。',
      tone: 'info',
    });
  };

  return (
    <section className="flex min-w-0 flex-col gap-6">
      <Panel variant="hero" className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-brand-600">设置中心</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-surface-900">调整应用行为与整理偏好</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-surface-500">
              当前设置已接入默认整理目录、文件页视图模式、启动自动整理与整理结果通知；后续可继续扩展规则配置与系统级集成能力。
            </p>
          </div>
          <StatusBadge tone="info" className="self-start">
            {runtimeMode === 'tauri' ? '桌面模式：支持系统级能力' : 'Web 预览：部分能力仅展示'}
          </StatusBadge>
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel className="p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">通用设置</h2>
            <StatusBadge tone="neutral">目录、启动与提醒</StatusBadge>
          </div>

          <div className="mt-5 space-y-5">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">默认整理目录</span>
              <Input
                value={defaultOrganizeDirectory}
                onChange={(event) => updateDefaultOrganizeDirectory(event.target.value)}
                placeholder="例如：Desktop/已整理桌面"
                className="mt-2 w-full py-3"
              />
              <span className="mt-2 block text-xs text-slate-500">后续整理规则会优先参考这里的默认目标目录。</span>
            </label>

            <SettingToggleCard
              title="自动整理"
              description="开启后，应用启动时会自动执行一次扫描、预览与整理流程。"
              checked={autoOrganizeEnabled}
              onClick={() => setAutoOrganizeEnabled(!autoOrganizeEnabled)}
            />

            <SettingToggleCard
              title="开机启动"
              description="桌面模式下将直接调用系统开机启动能力，Web 预览模式会自动降级为只读提示。"
              checked={launchAtStartup}
              onClick={() => void handleToggleAutostart()}
              disabled={isUpdatingAutostart}
              className={isUpdatingAutostart ? 'cursor-not-allowed opacity-60' : ''}
            >
              <StatusBadge tone={runtimeMode === 'tauri' ? 'success' : 'warning'}>
                {runtimeMode === 'tauri' ? '可直接调用系统能力' : '当前环境为只读提示'}
              </StatusBadge>
            </SettingToggleCard>

            <SettingToggleCard
              title="通知提醒"
              description="用于控制整理完成、撤销结果与异常提示的提醒开关。"
              checked={notificationsEnabled}
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            />
          </div>
        </Panel>

        <div className="space-y-4 xl:sticky xl:top-0">

          <Panel className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">外观设置</h2>
              <StatusBadge tone="info">文件页已接入</StatusBadge>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <FilterChip active={viewMode === 'list'} onClick={() => setViewMode('list')}>
                列表视图
              </FilterChip>
              <FilterChip active={viewMode === 'grid'} onClick={() => setViewMode('grid')}>
                网格视图
              </FilterChip>
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">当前已接入文件页展示，后续可继续扩展到历史列表、预览卡片等更多组件。</p>
          </Panel>

          <Panel variant="dark" className="p-5">
            <p className="text-sm font-medium text-white/70">当前设置摘要</p>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-white/70">默认整理目录</span>
                <span className="truncate text-right text-white">{defaultOrganizeDirectory || '未设置'}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-white/70">自动整理</span>
                <span>{autoOrganizeEnabled ? '已开启' : '未开启'}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-white/70">开机启动</span>
                <span>{launchAtStartup ? '已开启' : '未开启'}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-white/70">启动策略</span>
                <span>{startupActionMode === 'scan-only' ? '仅扫描' : '扫描并整理'}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-white/70">定时运行</span>
                <span>
                  {autoRunInterval === 'off'
                    ? '已关闭'
                    : autoRunInterval === '15m'
                      ? '每 15 分钟'
                      : autoRunInterval === '30m'
                        ? '每 30 分钟'
                        : '每 60 分钟'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-white/70">通知提醒</span>
                <span>{notificationsEnabled ? '已开启' : '未开启'}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-white/70">视图模式</span>
                <span>{viewMode === 'list' ? '列表' : '网格'}</span>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </section>
  );

}
