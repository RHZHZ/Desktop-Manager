type FileGroupCardProps = {
  name: string;
  count: number;
  tone: string;
};

export function FileGroupCard({ name, count, tone }: FileGroupCardProps) {
  return (
    <div className={`rounded-panel bg-gradient-to-br ${tone} p-5 shadow-soft`}>
      <p className="text-sm font-medium text-slate-500">分类建议</p>
      <h4 className="mt-5 text-2xl font-semibold text-slate-900">{name}</h4>
      <p className="mt-2 text-sm text-slate-500">当前有 {count} 个文件等待归类</p>
      <button className="mt-6 rounded-2xl bg-white/80 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white">
        查看详情
      </button>
    </div>
  );
}
