import { useEffect } from 'react';
import { Toast } from '../ui';
import { useNoticeStore } from '../../stores/useNoticeStore';

export function NoticeCenter() {
  const notices = useNoticeStore((state) => state.notices);
  const removeNotice = useNoticeStore((state) => state.removeNotice);

  useEffect(() => {
    const timers = notices.map((notice) =>
      window.setTimeout(() => {
        removeNotice(notice.id);
      }, 3600),
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [notices, removeNotice]);

  if (notices.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-3 lg:right-6 lg:top-6">
      {notices.map((notice) => (
        <div key={notice.id} className="pointer-events-auto">
          <Toast
            title={notice.title}
            description={notice.description}
            tone={notice.tone}
            onClose={() => removeNotice(notice.id)}
          />
        </div>
      ))}
    </div>
  );
}
