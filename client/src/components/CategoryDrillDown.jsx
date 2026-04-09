import { useEffect, useRef, useState, useContext, createContext } from 'react';
import { STATUS_CONFIG } from '../hooks/useActionLog';
import { computeTrendDir } from './InsightPanel';

// Context so QuestionCard can reach the action log without prop-drilling
const ActionLogCtx = createContext(null);

const BAR_COLOR  = ['bg-red-500', 'bg-red-300', 'bg-amber-400', 'bg-teal-400', 'bg-teal-600'];
const TEXT_COLOR = ['text-red-600', 'text-red-400', 'text-amber-600', 'text-teal-600', 'text-teal-700'];

// Actionable suggestions keyed by question text
const SUGGESTIONS = {
  // Manager Support
  'My manager provides the support I need to do my job effectively.': [
    'Schedule regular 1-to-1 check-ins and make them a protected priority, not the first thing cancelled.',
    'Ask team members directly what support looks like to them — it varies by person.',
    'Create an open-door norm so people feel able to raise blockers before they escalate.',
  ],
  'My manager gives me useful feedback that helps me grow.': [
    'Move feedback out of annual reviews — build it into project closes and regular catch-ups.',
    'Use the SBI model (Situation, Behaviour, Impact) to make feedback specific and actionable.',
    'Ask for feedback in return: it signals openness and builds psychological safety.',
  ],
  'I feel comfortable raising concerns with my manager.': [
    'Address concerns promptly and visibly — nothing erodes trust faster than silence after someone speaks up.',
    'Create a structured channel for anonymous concerns, such as a team suggestion box or survey.',
    'Train managers to respond to difficult conversations without defensiveness.',
  ],
  'My manager recognises my contributions appropriately.': [
    'Build recognition into team meetings — a 2-minute shout-out costs nothing and means a great deal.',
    'Tailor recognition to the individual: some prefer public praise, others a private thank-you.',
    'Ensure recognition reaches senior leadership so it is visible beyond the immediate team.',
  ],

  // Training & Development
  'I have access to the training I need to perform my role well.': [
    'Conduct a skills-gap audit and map training provision against current role requirements.',
    'Allocate a ring-fenced training budget per person, not just firm-wide CPD hours.',
    'Include training needs in every performance review conversation, not just at appraisal time.',
  ],
  'My organisation invests in my professional development.': [
    'Sponsor external courses, professional qualifications, and conference attendance proactively.',
    'Create individual development plans (IDPs) and revisit them at least twice a year.',
    'Link development investment to retention messaging — show staff their growth is valued here.',
  ],
  'I have opportunities to learn new skills in my current role.': [
    'Introduce stretch assignments that expose people to work slightly above their current level.',
    'Encourage cross-practice secondments or job-shadowing, even if only for a day or two.',
    'Frame complex new matters as development opportunities rather than just workload.',
  ],
  'I can see a clear path for career progression here.': [
    'Publish transparent career frameworks so people know what is expected at each level.',
    'Hold dedicated career conversations — separate from performance discussions — at least once a year.',
    'Pair junior staff with senior mentors and make sponsorship a deliberate leadership responsibility.',
  ],

  // Company Values & Culture
  "I understand and connect with the company's mission and values.": [
    'Communicate strategy updates in plain language — avoid corporate jargon that feels detached from daily work.',
    'Connect individual matters and client outcomes explicitly to the firm\'s broader mission.',
    'Involve staff in shaping team goals so they feel ownership, not just compliance.',
  ],
  'Our company culture makes me feel included and valued.': [
    'Run targeted inclusion listening sessions and act visibly on what you hear.',
    'Review promotion and assignment patterns for equity — data often reveals what culture surveys miss.',
    'Celebrate the contributions of people at all levels, not only those billing the most.',
  ],
  'Leadership demonstrates the values they expect from employees.': [
    'Make values part of leadership behaviour reviews, not just staff appraisals.',
    'Address visible breaches of values at seniority — inconsistency destroys credibility fast.',
    'Senior leaders should share their own development goals publicly to model a growth mindset.',
  ],
  'I am proud to work for this organisation.': [
    'Share client wins, pro bono work, and community impact stories more widely across the firm.',
    'Publicise award nominations, rankings, and firm milestones — staff pride is built on visibility.',
    'Celebrate long service and loyalty; people who stay are your strongest culture carriers.',
  ],

  // Role Clarity
  'I have a clear understanding of what is expected of me in my role.': [
    'Ensure job descriptions reflect actual day-to-day responsibilities and are reviewed annually.',
    'Set clear role expectations during onboarding and revisit them at 30, 60, and 90 days.',
    'When a role evolves, document the change formally rather than letting expectations drift informally.',
  ],
  'My goals and objectives are clearly defined.': [
    'Use SMART goal-setting at the start of each appraisal cycle — vague objectives produce vague results.',
    'Review objectives quarterly so they remain relevant as matters and priorities shift.',
    'Make sure individual goals are visibly linked to team and firm-wide targets.',
  ],
  "I know how my work contributes to the team's success.": [
    'Hold brief team alignment sessions when taking on major new matters — explain the full picture.',
    'Share team performance metrics openly so everyone can see the collective impact.',
    'Recognise individual contributions in the context of team outcomes, not just standalone tasks.',
  ],
  'I have the resources and tools I need to do my job well.': [
    'Run an annual tools and resources audit — ask what slows people down and fix the top three.',
    'Create a clear process for requesting new tools or equipment so staff do not work around problems.',
    'Prioritise technology upgrades that reduce administrative burden on fee-earners.',
  ],

  // Wellbeing
  'I feel that my workload is manageable.': [
    'Review matter allocation regularly — uneven distribution is often invisible until someone breaks.',
    'Empower staff to raise workload concerns without fear of appearing unable to cope.',
    'Set realistic deadlines collectively, rather than accepting all client timelines without question.',
  ],
  'I am able to maintain a healthy work-life balance.': [
    'Model boundaries from the top: if leadership sends emails at midnight, others feel they must respond.',
    'Introduce protected time — no-meeting blocks, quiet hours — to give people space to focus.',
    'Review expectations around out-of-hours availability and communicate clear norms.',
  ],
  'I feel my mental health and wellbeing are supported at work.': [
    'Promote your Employee Assistance Programme actively — many staff do not know it exists.',
    'Train all managers in mental health awareness so they can spot early signs and respond well.',
    'Normalise wellbeing conversations by having them regularly, not only in a crisis.',
  ],
  'I rarely feel burned out or overwhelmed by work pressure.': [
    'Monitor workloads proactively during high-pressure periods — check in before burnout occurs.',
    'Review staffing levels against pipeline to ensure capacity is not consistently under-resourced.',
    'Debrief after intense matters: what worked, what would reduce pressure next time.',
  ],

  // Team Collaboration
  'My team communicates openly and effectively.': [
    'Establish clear communication norms — response times, preferred channels, meeting rhythms.',
    'Run brief daily or weekly stand-ups to keep everyone aligned without heavy email overhead.',
    'Address information silos between sub-teams or seat groups: visibility improves trust.',
  ],
  'I trust my teammates to do their part.': [
    'Clarify roles and accountability on each matter so there is no ambiguity about who owns what.',
    'Celebrate reliability and delivery — reinforce the behaviours you want to see more of.',
    'Address underperformance early; allowing it to persist signals it is acceptable to the whole team.',
  ],
  'We work well together to solve problems as a team.': [
    'Run structured problem-solving sessions when matters get complex — two brains are better than one.',
    'Encourage junior members to contribute ideas in meetings; diverse input improves outcomes.',
    'Hold brief retrospectives after difficult matters: what can the team learn for next time.',
  ],
  'I feel a sense of belonging within my team.': [
    'Build intentional social time into the team calendar — informal connection is not trivial.',
    'Ensure new joiners are properly onboarded into the team culture, not just the technical role.',
    'Check in individually with quieter team members — belonging issues are often invisible in group settings.',
  ],
};

function SuggestionsPanel({ questionId, questionText, suggestions }) {
  const actionLog = useContext(ActionLogCtx);

  return (
    <div className="px-4 pb-4 border-t border-blue-100 bg-blue-50/60 rounded-b-2xl">
      <p className="text-xs font-semibold text-blue-700 tracking-[0.1em] uppercase mt-3 mb-2">
        Suggested actions
      </p>
      <ul className="space-y-2">
        {suggestions.map((tip, i) => {
          const id     = `q${questionId}-t${i}`;
          const status = actionLog?.getStatus(id) ?? null;
          const cfg    = status ? STATUS_CONFIG[status] : null;

          return (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-blue-400" />
              <span className="text-xs text-slate-700 leading-relaxed flex-1">{tip}</span>
              {actionLog && (
                <span className="shrink-0 ml-1">
                  {status ? (
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold border rounded px-1.5 py-0.5 cursor-pointer ${cfg.color}`}
                      onClick={e => {
                        e.stopPropagation();
                        const next = { planned: 'in_progress', in_progress: 'done', done: null }[status];
                        actionLog.setStatus({ id, questionId, questionText, categoryName: actionLog.categoryName, tip }, next);
                      }}
                      title="Click to advance status"
                    >
                      {cfg.label}
                    </span>
                  ) : (
                    <button
                      className="text-xs text-blue-600 border border-blue-200 rounded px-1.5 py-0.5 hover:bg-blue-100 transition-colors"
                      onClick={e => {
                        e.stopPropagation();
                        actionLog.setStatus({ id, questionId, questionText, categoryName: actionLog.categoryName, tip }, 'planned');
                      }}
                    >
                      + Track
                    </button>
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function scoreBadge(avg) {
  if (avg >= 4) return { ring: 'border-teal-200 bg-teal-50 text-teal-700',   bar: 'bg-teal-500',  label: 'Strong' };
  if (avg >= 3) return { ring: 'border-amber-200 bg-amber-50 text-amber-700', bar: 'bg-amber-400', label: 'Moderate' };
  return          { ring: 'border-red-200 bg-red-50 text-red-700',            bar: 'bg-red-400',   label: 'Needs attention' };
}

const TREND_PILL = {
  up:      { arrow: '↑', label: 'Improving', cls: 'bg-teal-50 border-teal-200 text-teal-700' },
  down:    { arrow: '↓', label: 'Declining', cls: 'bg-red-50 border-red-200 text-red-600'   },
  neutral: { arrow: '→', label: 'Stable',    cls: 'bg-slate-50 border-slate-200 text-slate-500' },
};

function QuestionCard({ question, index, trend = 'neutral' }) {
  const { questionText, avgScore, totalResponses, distribution } = question;
  const dist     = [0, 1, 2, 3, 4].map(i => (distribution?.[i] != null ? Number(distribution[i]) : 0));
  const total    = dist.reduce((s, n) => s + n, 0) || 1;
  const maxCount = Math.max(...dist, 1);
  const style    = scoreBadge(avgScore);
  const trendCfg = TREND_PILL[trend] ?? TREND_PILL.neutral;
  const [expanded, setExpanded] = useState(false);
  const suggestions = SUGGESTIONS[questionText] || [];

  return (
    <div
      className={`bg-white rounded-2xl border flex flex-col gap-3 transition-all duration-200 cursor-pointer
        ${expanded ? 'border-blue-400 ring-2 ring-blue-500/10 shadow-md' : 'border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200'}`}
      onClick={() => setExpanded(e => !e)}
    >
      <div className="p-4 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="shrink-0 w-5 h-5 rounded bg-slate-100 text-slate-500 text-xs font-bold flex items-center justify-center mt-0.5">
              {index + 1}
            </span>
            <p className="text-sm text-slate-700 leading-snug">{questionText}</p>
          </div>
          <div className="shrink-0 flex flex-col items-end gap-1.5">
            <span className={`text-sm font-bold px-2 py-1 rounded-full border ${style.ring}`}>
              {avgScore.toFixed(1)}<span className="font-normal opacity-60 text-xs"> /5</span>
            </span>
            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${trendCfg.cls}`}>
              {trendCfg.arrow} {trendCfg.label}
            </span>
          </div>
        </div>

        {/* Distribution bars */}
        <div>
          <div className="flex items-end gap-1.5" style={{ height: '48px' }}>
            {dist.map((count, i) => {
              const pct  = Math.round((count / maxCount) * 100);
              const barH = count > 0 ? Math.max(pct, 10) : 3;
              return (
                <div key={i} className="flex-1 flex flex-col items-center justify-end gap-0.5 h-full">
                  <span className={`text-xs font-semibold leading-none ${count > 0 ? TEXT_COLOR[i] : 'text-slate-300'}`}>
                    {count > 0 ? `${Math.round((count / total) * 100)}%` : '0%'}
                  </span>
                  <div
                    className={`w-full rounded-sm transition-all ${count > 0 ? BAR_COLOR[i] : 'bg-slate-100'}`}
                    style={{ height: `${barH}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex gap-1.5 mt-1.5">
            {[1, 2, 3, 4, 5].map(n => (
              <div key={n} className="flex-1 text-center text-xs font-semibold text-slate-400">{n}</div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-slate-300 mt-0.5">
            <span>Strongly disagree</span>
            <span>Strongly agree</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-400">
          <span>{totalResponses.toLocaleString()} responses</span>
          <div className="flex items-center gap-2">
            <div className="w-14 h-1 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${style.bar}`}
                style={{ width: `${((avgScore - 1) / 4) * 100}%` }}
              />
            </div>
            <span>avg</span>
          </div>
        </div>
      </div>

      {/* Suggestions panel */}
      {expanded && suggestions.length > 0 && (
        <SuggestionsPanel
          questionId={question.questionId}
          questionText={questionText}
          suggestions={suggestions}
        />
      )}
    </div>
  );
}

export default function CategoryDrillDown({
  questionScores,
  questionTrends,
  selectedCategoryId,
  selectedCategoryName,
  onClose,
  actionLog,
}) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (selectedCategoryId && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selectedCategoryId]);

  if (!selectedCategoryId) return null;

  const questions = (questionScores || []).filter(q => q.categoryId === selectedCategoryId);
  if (questions.length === 0) return null;

  // Enrich actionLog context with current category name
  const ctxValue = actionLog ? { ...actionLog, categoryName: selectedCategoryName } : null;

  return (
    <ActionLogCtx.Provider value={ctxValue}>
      <div ref={panelRef} className="bg-white rounded-2xl border border-slate-200 shadow-md p-6">

        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-[10px] font-semibold text-slate-400 tracking-[0.12em] uppercase mb-1">
              Question Breakdown
            </p>
            <h3 className="font-bold text-slate-900 tracking-tight">
              {selectedCategoryName}
              <span className="ml-2 text-slate-400 font-normal text-sm">
                — {questions.length} questions
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 font-medium">Click a question to see suggested actions.</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all text-lg leading-none"
            aria-label="Close drill-down"
          >
            ×
          </button>
        </div>

        {/* Question cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {questions.map((q, i) => (
            <QuestionCard
              key={q.questionId}
              question={q}
              index={i}
              trend={computeTrendDir(questionTrends?.[q.questionId])}
            />
          ))}
        </div>
      </div>
    </ActionLogCtx.Provider>
  );
}
