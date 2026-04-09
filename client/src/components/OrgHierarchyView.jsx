import { useState } from 'react';

// Demo hierarchy: 2 groups report to the Managing Partner,
// each group contains 2 practice groups.
const ORG_GROUPS = [
  {
    id: 'transactional',
    name: 'Transactional',
    description: 'Corporate & Real Estate',
    teamIds: [1, 4], // Corporate Finance, Real Estate
  },
  {
    id: 'disputes',
    name: 'Disputes & Advisory',
    description: 'Litigation & Employment',
    teamIds: [2, 3], // Disputes & Litigation, Employment & HR
  },
];

function scoreColor(score) {
  if (score == null) return 'text-slate-400';
  if (score >= 4) return 'text-emerald-600';
  if (score >= 3) return 'text-amber-500';
  return 'text-red-500';
}

function scoreBorder(score, selected) {
  if (selected) return 'border-blue-400 bg-blue-50';
  if (score == null) return 'border-slate-200 bg-slate-50';
  if (score >= 4) return 'border-emerald-200 bg-emerald-50';
  if (score >= 3) return 'border-amber-200 bg-amber-50';
  return 'border-red-200 bg-red-50';
}

function avgOf(scores) {
  const valid = scores.filter(s => s != null);
  if (!valid.length) return null;
  return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 10) / 10;
}

function ScoreBadge({ score, size = 'lg', selected }) {
  const color = selected ? 'text-blue-600' : scoreColor(score);
  return (
    <div className="text-right shrink-0">
      <span className={`font-black leading-none ${size === 'xl' ? 'text-4xl' : size === 'lg' ? 'text-2xl' : 'text-xl'} ${color}`}>
        {score != null ? score.toFixed(1) : '—'}
      </span>
      <span className="text-xs text-slate-400 font-medium ml-0.5">/ 5</span>
    </div>
  );
}

export default function OrgHierarchyView({ teamSummaries, onSelectTeam, selectedTeamId }) {
  const [expandedGroup, setExpandedGroup] = useState(null);

  const teamMap = {};
  for (const t of (teamSummaries || [])) teamMap[t.id] = t;

  const orgScore = avgOf((teamSummaries || []).map(t => t.avgScore));

  const totalEmployees = (teamSummaries || []).reduce((s, t) => s + t.totalEmployees, 0);
  const totalResponded = (teamSummaries || []).reduce((s, t) => s + t.responseRate.responded, 0);

  return (
    <div className="space-y-3">
      {/* ── Org level ── */}
      <div className={`rounded-2xl border-2 px-5 py-4 flex items-center justify-between gap-4 ${scoreBorder(orgScore, false)}`}>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Organisation</p>
          <p className="text-lg font-black text-slate-900 mt-0.5">All Practice Groups</p>
          <p className="text-xs text-slate-500 mt-1">
            {totalResponded} / {totalEmployees} responded today
          </p>
        </div>
        <ScoreBadge score={orgScore} size="xl" />
      </div>

      {/* ── Group level ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {ORG_GROUPS.map(group => {
          const groupScore = avgOf(group.teamIds.map(id => teamMap[id]?.avgScore ?? null));
          const isExpanded = expandedGroup === group.id;
          const groupResponded = group.teamIds.reduce((s, id) => s + (teamMap[id]?.responseRate.responded ?? 0), 0);
          const groupTotal    = group.teamIds.reduce((s, id) => s + (teamMap[id]?.responseRate.total ?? 0), 0);

          return (
            <div key={group.id} className="space-y-2">
              <button
                onClick={() => setExpandedGroup(isExpanded ? null : group.id)}
                className={`w-full rounded-2xl border-2 px-5 py-4 flex items-center justify-between gap-4 transition-all duration-150 hover:shadow-md ${scoreBorder(groupScore, false)}`}
              >
                <div className="text-left">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Practice Group</p>
                  <p className="text-base font-black text-slate-900 mt-0.5">{group.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{group.description}</p>
                  <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
                    <span>{groupResponded}/{groupTotal} responded</span>
                    <span className="text-slate-300">·</span>
                    <span className={`font-semibold ${isExpanded ? 'text-slate-600' : 'text-slate-400'}`}>
                      {isExpanded ? '▲ hide teams' : '▼ view teams'}
                    </span>
                  </p>
                </div>
                <ScoreBadge score={groupScore} size="lg" />
              </button>

              {/* ── Team level (inside group) ── */}
              {isExpanded && (
                <div className="ml-4 pl-3 border-l-2 border-slate-200 space-y-2">
                  {group.teamIds.map(teamId => {
                    const team = teamMap[teamId];
                    if (!team) return null;
                    const isSelected = selectedTeamId === String(teamId);

                    return (
                      <button
                        key={teamId}
                        onClick={() => onSelectTeam(isSelected ? 'all' : String(teamId))}
                        className={`w-full rounded-xl border-2 px-4 py-3 flex items-center justify-between gap-3 transition-all duration-150 hover:shadow-md ${scoreBorder(team.avgScore, isSelected)}`}
                      >
                        <div className="text-left">
                          <p className="text-sm font-bold text-slate-900">{team.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {team.responseRate.responded} / {team.responseRate.total} responded today
                            {isSelected && <span className="ml-2 text-blue-500 font-semibold">· viewing</span>}
                          </p>
                        </div>
                        <ScoreBadge score={team.avgScore} size="md" selected={isSelected} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
