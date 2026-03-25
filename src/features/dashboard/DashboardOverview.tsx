import { useDashboard } from '../../hooks/useDashboard';
import { SummaryCard } from '../../components/ui/SummaryCard';
import { FileGroupCard } from '../../components/ui/FileGroupCard';

const toneMap = ['from-sky-100 to-white', 'from-violet-100 to-white', 'from-amber-100 to-white', 'from-rose-100 to-white'];

export function DashboardOverview() {
  const { summary, suggestions } = useDashboard();

  const summaryData = [
    { title: '桌面项目', value: String(summary.total), hint: '当前扫描结果中的总文件数' },
    { title: '可整理分类', value: String(summary.categories), hint: '按类型与规则归类' },
    { title: '待处理新增', value: String(summary.recentCount), hint: '最近 7 天新增文件' },
  ];

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        {summaryData.map((item) => (
          <SummaryCard key={item.title} {...item} />
        ))}
      </div>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {suggestions.map((item, index) => (
          <FileGroupCard
            key={item.category}
            name={item.label}
            count={item.count}
            tone={toneMap[index % toneMap.length]}
          />
        ))}
      </section>
    </>
  );
}
