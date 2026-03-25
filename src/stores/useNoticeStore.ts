import { create } from 'zustand';

export type NoticeTone = 'success' | 'warning' | 'info';

export type NoticeItem = {
  id: string;
  title: string;
  description: string;
  tone: NoticeTone;
};

type NoticeStore = {
  notices: NoticeItem[];
  pushNotice: (notice: Omit<NoticeItem, 'id'>) => string;
  removeNotice: (id: string) => void;
};

export const useNoticeStore = create<NoticeStore>((set) => ({
  notices: [],
  pushNotice: (notice) => {
    const id = `notice-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set((state) => ({
      notices: [...state.notices, { id, ...notice }].slice(-4),
    }));
    return id;
  },
  removeNotice: (id) => {
    set((state) => ({
      notices: state.notices.filter((item) => item.id !== id),
    }));
  },
}));
