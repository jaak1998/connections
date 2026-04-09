import { useState, useEffect } from 'react';
import { useDemoControls } from '../hooks/useDemoControls';
import { api } from '../api/client';
import AppShell from '../components/AppShell';
import PageHero from '../components/PageHero';
import ResponseRateDisplay from '../components/ResponseRateDisplay';
import CategoryScoreCard from '../components/CategoryScoreCard';
import TrendChart from '../components/TrendChart';
import CategoryDrillDown from '../components/CategoryDrillDown';
import InsightPanel, { computeTrendDir } from '../components/InsightPanel';
import ActionLogPanel from '../components/ActionLogPanel';
import { useActionLog } from '../hooks/useActionLog';
import DemoControlsPanel from '../components/DemoControlsPanel';

export default function ManagerPage() {
  const { isOpen: demoOpen, setIsOpen: setDemoOpen } = useDemoControls();
  const actionLog = useActionLog();
  const [data, setData]               = useState(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  async function fetchData() {
    setLoading(true);
    try {
      setData(await api.get('/dashboard/manager'));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, []);

  const avg = data?.categoryScores?.length
    ? (data.categoryScores.reduce((s, c) => s + c.avgScore, 0) / data.categoryScores.length).toFixed(1)
    : null;

  const heroColor = avg >= 4 ? 'text-emerald-400' : avg >= 3 ? 'text-amber-300' : 'text-red-400';

  return (
    <AppShell>
      <div className="space-y-6">
        {loading && (
          <div className="flex items-center justify-center py-32 text-slate-400 text-sm">Loading dashboard…</div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-5 py-4 text-sm">{error}</div>
        )}

        {data && (
          <>
            <InsightPanel
              categoryScores={data.categoryScores}
              categoryTrends={data.categoryTrends}
            />

            <PageHero
              subtitle="Team Manager Dashboard"
              title="Your Team's Engagement"
              stats={[
                { label: 'Overall score', value: `${avg} / 5`, color: heroColor },
                {
                  label: 'Responded today',
                  value: `${data.todayResponseRate.responded} / ${data.todayResponseRate.total}`,
                  color: data.todayResponseRate.responded === data.todayResponseRate.total ? 'text-emerald-400' : 'text-amber-300',
                },
              ]}
            />

            <ResponseRateDisplay
              responded={data.todayResponseRate.responded}
              total={data.todayResponseRate.total}
              date={data.today}
              trend={data.responseRateTrend}
            />

            <div>
              <div className="flex items-baseline justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm tracking-tight">Scores by Category</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                    Click a category to filter the trend chart · bars show score distribution 1–5
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {data.categoryScores.map(cat => (
                  <CategoryScoreCard
                    key={cat.categoryId}
                    category={cat}
                    isSelected={selectedCategoryId === cat.categoryId}
                    trend={computeTrendDir(data.categoryTrends?.[cat.categoryId]?.weeklyTrend)}
                    onClick={() => setSelectedCategoryId(
                      selectedCategoryId === cat.categoryId ? null : cat.categoryId
                    )}
                  />
                ))}
              </div>
            </div>

            <TrendChart
              weeklyTrend={data.weeklyTrend}
              monthlyTrend={data.monthlyTrend}
              categoryTrends={data.categoryTrends}
              selectedCategoryId={selectedCategoryId}
              selectedCategoryName={data.categoryScores.find(c => c.categoryId === selectedCategoryId)?.categoryName}
              onClearFilter={() => setSelectedCategoryId(null)}
            />

            <ActionLogPanel
              items={actionLog.items}
              onStatusChange={actionLog.setStatus}
              onClearDone={actionLog.clearDone}
            />

            <CategoryDrillDown
              questionScores={data.questionScores}
              questionTrends={data.questionTrends}
              selectedCategoryId={selectedCategoryId}
              selectedCategoryName={data.categoryScores.find(c => c.categoryId === selectedCategoryId)?.categoryName}
              onClose={() => setSelectedCategoryId(null)}
              actionLog={actionLog}
            />
          </>
        )}
      </div>

      {demoOpen && <DemoControlsPanel onClose={() => setDemoOpen(false)} onReset={fetchData} />}
    </AppShell>
  );
}
