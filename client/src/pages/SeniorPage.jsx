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
import OrgHierarchyView from '../components/OrgHierarchyView';
import DemoControlsPanel from '../components/DemoControlsPanel';

export default function SeniorPage() {
  const { isOpen: demoOpen, setIsOpen: setDemoOpen } = useDemoControls();
  const actionLog = useActionLog();
  const [teams, setTeams]           = useState([]);
  const [teamSummaries, setTeamSummaries] = useState([]);
  const [selectedTeam, setSelected] = useState('all');
  const [data, setData]             = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  useEffect(() => {
    api.get('/dashboard/teams').then(d => setTeams(d.teams)).catch(() => {});
    api.get('/dashboard/teams-summary').then(d => setTeamSummaries(d.teams)).catch(() => {});
  }, []);

  async function fetchData(team) {
    setLoading(true);
    try {
      setData(await api.get(`/dashboard/senior?team=${team}`));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setSelectedCategoryId(null); // reset filter when switching teams
    fetchData(selectedTeam);
  }, [selectedTeam]);

  const teamLabel = selectedTeam === 'all'
    ? 'All Teams'
    : teams.find(t => String(t.id) === selectedTeam)?.name ?? 'Team';

  const avg = data?.categoryScores?.length
    ? (data.categoryScores.reduce((s, c) => s + c.avgScore, 0) / data.categoryScores.length).toFixed(1)
    : null;

  const heroColor = avg >= 4 ? 'text-emerald-400' : avg >= 3 ? 'text-amber-300' : 'text-red-400';

  const lowest  = data?.categoryScores ? [...data.categoryScores].sort((a, b) => a.avgScore - b.avgScore)[0] : null;
  const highest = data?.categoryScores ? [...data.categoryScores].sort((a, b) => b.avgScore - a.avgScore)[0] : null;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Org hierarchy drill-down */}
        <div>
          <div className="mb-3">
            <h2 className="text-xl font-bold text-slate-800">Organisation Dashboard</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Click a practice group to expand, then select a team to view its full breakdown below
            </p>
          </div>
          <OrgHierarchyView
            teamSummaries={teamSummaries}
            onSelectTeam={setSelected}
            selectedTeamId={selectedTeam}
          />
        </div>

        {selectedTeam !== 'all' && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">Showing detail for:</span>
            <span className="text-sm font-semibold text-slate-800">{teamLabel}</span>
            <button
              onClick={() => setSelected('all')}
              className="ml-auto text-xs text-slate-400 hover:text-slate-600 underline"
            >
              Clear selection
            </button>
          </div>
        )}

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
              subtitle={`Senior Manager · ${teamLabel}`}
              title={teamLabel === 'All Teams' ? 'Organisation Overview' : `${teamLabel} Overview`}
              stats={[
                { label: 'Overall score', value: `${avg} / 5`, color: heroColor },
                { label: 'Responded today', value: `${data.todayResponseRate.responded} / ${data.todayResponseRate.total}` },
                ...(lowest  ? [{ label: 'Lowest area',    value: `${lowest.categoryName}: ${lowest.avgScore.toFixed(1)}`,   color: 'text-red-400' }]    : []),
                ...(highest ? [{ label: 'Strongest area', value: `${highest.categoryName}: ${highest.avgScore.toFixed(1)}`, color: 'text-emerald-400' }] : []),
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
                  <h3 className="font-bold text-slate-900 text-sm tracking-tight">
                    Scores by Category
                    {selectedTeam !== 'all' && <span className="ml-2 text-slate-400 font-normal">— {teamLabel}</span>}
                  </h3>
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

      {demoOpen && <DemoControlsPanel onClose={() => setDemoOpen(false)} onReset={() => fetchData(selectedTeam)} />}
    </AppShell>
  );
}
