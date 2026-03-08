import { useState, useEffect } from 'react';
import { useDemoControls } from '../hooks/useDemoControls';
import { api } from '../api/client';
import AppShell from '../components/AppShell';
import PageHero from '../components/PageHero';
import ResponseRateDisplay from '../components/ResponseRateDisplay';
import CategoryScoreCard from '../components/CategoryScoreCard';
import TrendChart from '../components/TrendChart';
import CategoryDrillDown from '../components/CategoryDrillDown';
import TeamToggle from '../components/TeamToggle';
import DemoControlsPanel from '../components/DemoControlsPanel';

export default function SeniorPage() {
  const { isOpen: demoOpen, setIsOpen: setDemoOpen } = useDemoControls();
  const [teams, setTeams]           = useState([]);
  const [selectedTeam, setSelected] = useState('all');
  const [data, setData]             = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  useEffect(() => {
    api.get('/dashboard/teams').then(d => setTeams(d.teams)).catch(() => {});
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
        {/* Team selector — above hero so it feels like a control */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Organisation Dashboard</h2>
            <p className="text-sm text-slate-500 mt-0.5">Select a team to drill down, or view all teams combined</p>
          </div>
          <TeamToggle teams={teams} selected={selectedTeam} onChange={setSelected} />
        </div>

        {loading && (
          <div className="flex items-center justify-center py-32 text-slate-400 text-sm">Loading dashboard…</div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-5 py-4 text-sm">{error}</div>
        )}

        {data && (
          <>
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
            />

            <div>
              <div className="flex items-baseline justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">
                    Scores by Category
                    {selectedTeam !== 'all' && <span className="ml-2 text-slate-400 font-normal">— {teamLabel}</span>}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Click any category to filter the engagement trend · bars show score distribution 1–5
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {data.categoryScores.map(cat => (
                  <CategoryScoreCard
                    key={cat.categoryId}
                    category={cat}
                    isSelected={selectedCategoryId === cat.categoryId}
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

            <CategoryDrillDown
              questionScores={data.questionScores}
              selectedCategoryId={selectedCategoryId}
              selectedCategoryName={data.categoryScores.find(c => c.categoryId === selectedCategoryId)?.categoryName}
              onClose={() => setSelectedCategoryId(null)}
            />
          </>
        )}
      </div>

      {demoOpen && <DemoControlsPanel onClose={() => setDemoOpen(false)} onReset={() => fetchData(selectedTeam)} />}
    </AppShell>
  );
}
