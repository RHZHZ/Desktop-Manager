import { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { useDashboard } from '../hooks/useDashboard';
import { useSettings } from '../hooks/useSettings';
import { FilesPage } from '../pages/files/FilesPage';
import { HistoryDetailPage } from '../pages/history/HistoryDetailPage';
import { HistoryPage } from '../pages/history/HistoryPage';
import { HomePage } from '../pages/home/HomePage';

import { OrganizePreviewPage } from '../pages/organize/OrganizePreviewPage';
import { SettingsPage } from '../pages/settings/SettingsPage';
import { ShortcutsPage } from '../pages/shortcuts';

import { getAutostartEnabled } from '../services/tauri/autostart';
import { useNoticeStore } from '../stores/useNoticeStore';

const intervalMap = {
  off: 0,
  '15m': 15 * 60 * 1000,
  '30m': 30 * 60 * 1000,
  '60m': 60 * 60 * 1000,
} as const;

export function App() {
  const { initializePersistence, preparePreview, organizeNow, simulateScan } = useDashboard();
  const { autoOrganizeEnabled, startupActionMode, autoRunInterval, launchAtStartup, setLaunchAtStartup } = useSettings();


  const hasAutoOrganizedRef = useRef(false);
  const autoRunTimerRef = useRef<number | null>(null);


  useEffect(() => {
    void initializePersistence();
  }, [initializePersistence]);

  useEffect(() => {
    void (async () => {
      const enabled = await getAutostartEnabled();
      if (enabled !== launchAtStartup) {
        setLaunchAtStartup(enabled);
        useNoticeStore.getState().pushNotice({
          title: '已同步开机启动状态',
          description: enabled ? '系统开机启动已启用。' : '系统开机启动当前未启用。',
          tone: 'info',
        });
      }
    })();
  }, [launchAtStartup, setLaunchAtStartup]);

  useEffect(() => {
    if (!autoOrganizeEnabled || hasAutoOrganizedRef.current) {
      return;
    }

    hasAutoOrganizedRef.current = true;

    void (async () => {
      try {
        await simulateScan();

        if (startupActionMode === 'scan-only') {
          useNoticeStore.getState().pushNotice({
            title: '已完成启动扫描',
            description: '本次启动仅刷新桌面扫描结果，未自动执行整理。',
            tone: 'info',
          });
          return;
        }

        await preparePreview();
        await organizeNow();
      } catch {
        // 整理失败时由 store 统一通知，避免未处理 Promise 影响窗口稳定性
      }
    })();

  }, [autoOrganizeEnabled, preparePreview, organizeNow, simulateScan, startupActionMode]);


  useEffect(() => {
    if (autoRunTimerRef.current) {
      window.clearInterval(autoRunTimerRef.current);
      autoRunTimerRef.current = null;
    }

    const interval = intervalMap[autoRunInterval];
    if (!autoOrganizeEnabled || interval === 0) {
      return;
    }

    autoRunTimerRef.current = window.setInterval(() => {
      void (async () => {
        try {
          await simulateScan();

          if (startupActionMode === 'scan-only') {
            return;
          }

          await preparePreview();
          await organizeNow();
        } catch {
          // 整理失败时由 store 统一通知，避免定时任务触发未处理 Promise
        }
      })();
    }, interval);


    return () => {

      if (autoRunTimerRef.current) {
        window.clearInterval(autoRunTimerRef.current);
        autoRunTimerRef.current = null;
      }
    };
  }, [autoOrganizeEnabled, autoRunInterval, preparePreview, organizeNow, simulateScan, startupActionMode]);




  return (

    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/files" element={<FilesPage />} />
          <Route path="/organize/preview" element={<OrganizePreviewPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/history/:historyId" element={<HistoryDetailPage />} />
          <Route path="/shortcuts" element={<ShortcutsPage />} />
          <Route path="/settings" element={<SettingsPage />} />


          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
