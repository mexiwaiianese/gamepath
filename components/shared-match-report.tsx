'use client';

import { useEffect, useState } from 'react';
import { liveMatchEndpoint } from '@/lib/live-report';
import { deriveAssistEventIds, humanEventLabel } from '@/lib/rally-engine';
import { calculatePlayerStats, calculateTeamStats } from '@/lib/volleyball';

type ReportEvent = { id?: string; eventType: string; team: string; athleteId?: string | null; rating?: number };
type ReportRally = { id?: string; number: number; set?: number; scoreAfter: { home: number; away: number }; events: ReportEvent[] };
type ReportMatch = {
  team: string;
  opponent: string;
  seasonName: string;
  numberOfSets: number;
  scoringType: 'rally' | 'side-out';
  pointsToWin: number;
  set: number;
  score: { home: number; away: number };
  rallies: ReportRally[];
  current: ReportEvent[];
  startingLineup?: Array<{ id: string; jersey: number; firstName?: string; lastName?: string }>;
  liberos?: Array<{ id: string; jersey: number; firstName?: string; lastName?: string }>;
};
type ShareResponse = { match: ReportMatch; roster?: Array<{ id: string; jersey: number; firstName?: string; lastName?: string }>; updatedAt: string; confidence?: number; confirmed?: number; accepted?: number };

type SharedMatchReportProps = {
  matchId: string;
  token: string;
};

export default function SharedMatchReport({ matchId, token }: SharedMatchReportProps) {
  const [match, setMatch] = useState<ReportMatch | null>(null);
  const [statsSet, setStatsSet] = useState<number | 'all'>('all');
  const [statsExpanded, setStatsExpanded] = useState(true);
  const [historyExpanded, setHistoryExpanded] = useState(true);
  const [historyQuery, setHistoryQuery] = useState('');
  const [historyPlayers, setHistoryPlayers] = useState<string[]>([]);
  const [historyStats, setHistoryStats] = useState<string[]>([]);
  const [historySet, setHistorySet] = useState<number | 'all'>('all');
  const [statsSort, setStatsSort] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'kills', direction: 'desc' });
  const [roster, setRoster] = useState<Array<{ id: string; jersey: number; firstName?: string; lastName?: string }>>([]);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [status, setStatus] = useState<'loading' | 'live' | 'offline' | 'unavailable'>('loading');

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch(liveMatchEndpoint(matchId, token), { cache: 'no-store' });
        if (!response.ok) {
          if (active) setStatus(response.status === 404 || response.status === 403 ? 'unavailable' : 'offline');
          return;
        }
        const data = await response.json() as ShareResponse;
        if (active) {
          setMatch(data.match);
          setRoster(data.roster ?? []);
          setUpdatedAt(data.updatedAt);
          setConfidence(typeof data.confidence === 'number' ? data.confidence : null);
          setStatus('live');
        }
      } catch {
        if (active) setStatus('offline');
      }
    };

    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, 1000);
    return () => { active = false; window.clearInterval(timer); };
  }, [matchId, token]);

  if (!match) {
  return <main className="mx-auto min-h-screen w-full max-w-5xl min-w-0 space-y-3 overflow-x-clip px-3 py-3 text-slate-100 sm:space-y-4 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-widest text-sky-300">GamePath · Live report</p>
      <h1 className="text-xl font-semibold">{status === 'loading' ? 'Connecting to match…' : status === 'offline' ? 'Report host unavailable' : 'Match report unavailable'}</h1>
      <p className="text-sm text-slate-400">{status === 'offline' ? 'Reconnect to the team network and this page will retry automatically.' : status === 'unavailable' ? 'This link is invalid or the match has not synced to its host yet.' : 'Waiting for the host to publish this match.'}</p>
      <p className="text-xs text-slate-500">The match host must be running and reachable on the same local network.</p>
    </main>;
  }

  const events = [...match.rallies.flatMap((rally) => rally.events), ...match.current].map((event) => ({
    eventType: event.eventType,
    team: event.team,
    athleteId: event.athleteId ?? undefined,
  }));
  const stats = calculateTeamStats(events);
  // A libero can also appear in the starting lineup; render each athlete once.
  const reportPlayers = Array.from(
    new Map(
      [...(match.startingLineup ?? []), ...(match.liberos ?? [])].map((athlete) => [athlete.id, athlete] as const),
    ).values(),
  );

    const statRallies = match.rallies.filter((rally) => statsSet === 'all' || (rally.set ?? 1) === statsSet);
  const statEvents = statRallies.flatMap((rally) => {
    const assists = deriveAssistEventIds(rally.events.map((event) => ({ ...event, id: event.id ?? '' })));
    return rally.events.flatMap((event) => {
      const item = { ...event, athleteId: event.athleteId ?? undefined };
      return assists.has(event.id ?? '') ? [item, { ...item, eventType: 'assist' }] : [item];
    });
  });
  const statPlayers = Array.from(new Map([...roster, ...reportPlayers].map((player) => [player.id, player])).values());
  const statRows = statPlayers.map((player) => {
    const stats = calculatePlayerStats(statEvents, player.id);
    const own = statEvents.filter((event) => event.athleteId === player.id);
    const count = (type: string) => own.filter((event) => event.eventType === type).length;
    return { ...stats, id: player.id, jersey: player.jersey, name: [player.firstName, player.lastName].filter(Boolean).join(' ') || `#${player.jersey}`,
      soloBlocks: count('solo_block'), blockAssists: count('block_assist'), blockErrors: count('block_error') };
  });
  const sum = (key: 'kills' | 'attackAttempts' | 'attackErrors' | 'assists' | 'digs' | 'serveAttempts' | 'aces' | 'serveErrors' | 'receptionAttempts' | 'receptionErrors') =>
    statRows.reduce((total, row) => total + row[key], 0);
  const attacks = sum('attackAttempts'), serves = sum('serveAttempts'), receptions = sum('receptionAttempts');
  const statColumns = [
    ['jersey', '#'], ['name', 'Player'], ['kills', 'K'], ['attackAttempts', 'TA'], ['attackErrors', 'AE'], ['hittingPercentage', 'HIT%'],
    ['assists', 'AST'], ['digs', 'DIG'], ['serveAttempts', 'SA'], ['aces', 'ACE'], ['serveErrors', 'SE'], ['serveInPercentage', 'IN%'],
    ['receptionAttempts', 'REC'], ['receptionErrors', 'RE'], ['averageReceptionRating', 'REC AVG'], ['soloBlocks', 'BS'], ['blockAssists', 'BA'], ['blockErrors', 'BE'],
  ] as const;
  const fmt = (key: string, value: number | string) => {
    if (typeof value !== 'number') return value;
    if (key === 'hittingPercentage') return value.toFixed(3);
    if (key === 'averageReceptionRating') return value.toFixed(2);
    if (key === 'serveInPercentage') return `${value.toFixed(1)}%`;
    return value;
  };
  const sortedStats = [...statRows].sort((a, b) => {
    const key = statsSort.key as keyof typeof a;
    const av = a[key], bv = b[key];
    const result = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), undefined, { numeric: true });
    return (statsSort.direction === 'asc' ? 1 : -1) * result || a.jersey - b.jersey;
  });
  const historyTypes = Array.from(new Set(match.rallies.flatMap((r) => r.events.map((e) => e.eventType)))).sort();
  const filteredRallies = [...match.rallies].reverse().filter((rally) => {
    if (historySet !== 'all' && (rally.set ?? 1) !== historySet) return false;
    if (historyPlayers.length && !rally.events.some((event) => event.athleteId && historyPlayers.includes(event.athleteId))) return false;
    if (historyStats.length && !rally.events.some((event) => historyStats.includes(event.eventType))) return false;
    const query = historyQuery.trim().toLowerCase();
    if (!query) return true;
    const text = `r${rally.number} set ${rally.set ?? 1} ${rally.scoreAfter.home}-${rally.scoreAfter.away} ${rallyLine(rally.events, statPlayers)} ${rally.events.map((event) => event.eventType.replaceAll('_', ' ')).join(' ')}`.toLowerCase();
    return text.includes(query);
  });
  const teamTotals: Record<string, string | number> = {
    jersey: '—', name: 'TEAM TOTAL', kills: sum('kills'), attackAttempts: attacks, attackErrors: sum('attackErrors'),
    hittingPercentage: attacks ? (sum('kills') - sum('attackErrors')) / attacks : 0,
    assists: sum('assists'), digs: sum('digs'), serveAttempts: serves, aces: sum('aces'), serveErrors: sum('serveErrors'),
    serveInPercentage: serves ? (serves - sum('serveErrors')) / serves * 100 : 0,
    receptionAttempts: receptions, receptionErrors: sum('receptionErrors'),
    averageReceptionRating: receptions ? statEvents.filter((e) => e.eventType === 'reception_attempt').reduce((s, e) => s + (e.rating ?? 0), 0) / receptions : 0,
    soloBlocks: statEvents.filter((e) => e.eventType === 'solo_block' && e.team === 'home').length,
    blockAssists: statEvents.filter((e) => e.eventType === 'block_assist' && e.team === 'home').length,
    blockErrors: statEvents.filter((e) => e.eventType === 'block_error' && e.team === 'home').length,
  };

  return <main className="mx-auto box-border min-h-screen w-full max-w-5xl min-w-0 space-y-3 overflow-x-clip px-3 py-3 text-slate-100 sm:space-y-4 sm:p-6">
    <header className="min-w-0 border-b border-slate-700 pb-2 sm:pb-4">
      <p className="text-xs font-bold uppercase tracking-widest text-sky-300">GamePath · Live report</p>
      <h1 className="mt-1 break-words text-base font-semibold sm:mt-2 sm:text-xl">{match.team} vs {match.opponent}</h1>
      <p className="mt-1 text-sm text-slate-400">{match.seasonName} · Set {match.set} of {match.numberOfSets} · {match.scoringType === 'rally' ? 'Rally' : 'Side-out'} scoring to {match.pointsToWin}</p>
      <p className="mt-2 text-xs text-emerald-300">{status === 'live' ? 'LIVE' : 'Reconnecting…'}{updatedAt ? ` · Updated ${new Date(updatedAt).toLocaleTimeString()}` : ''}{confidence !== null ? ` · Stat confidence ${Math.round(confidence * 100)}%` : ''}</p>
    </header>

    <section className="sticky top-0 z-20 flex min-w-0 items-end justify-between gap-2 rounded border border-slate-700 bg-slate-900/95 p-3 shadow-lg backdrop-blur sm:p-4">
      <div className="min-w-0 flex-1"><p className="truncate text-[10px] uppercase tracking-wider text-slate-400 sm:text-xs">{match.team}</p><strong className="text-2xl tabular-nums sm:text-3xl">{match.score.home}</strong></div>
      <span className="shrink-0 pb-1 text-xs text-slate-400 sm:text-sm">SET {match.set}</span>
      <div className="min-w-0 flex-1 text-right"><p className="truncate text-[10px] uppercase tracking-wider text-slate-400 sm:text-xs">{match.opponent}</p><strong className="text-2xl tabular-nums sm:text-3xl">{match.score.away}</strong></div>
    </section>

    <section>
      <h2 className="mb-2 text-sm font-semibold">Team stats</h2>
      <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4">
        <Metric label="Aces" value={stats.aces} />
        <Metric label="Digs" value={stats.digs} />
        <Metric label="Reception errors" value={stats.receptionErrors} />
        <Metric label="Avg. reception" value={stats.averageReceptionRating.toFixed(2)} />
      </div>
    </section>

    <section className="min-w-0 border-t border-slate-800 pt-3 sm:pt-4">
      <button type="button" aria-expanded={statsExpanded} onClick={() => setStatsExpanded((value) => !value)}
        className="flex min-h-11 w-full items-center justify-between rounded px-1 text-left text-sm font-semibold hover:bg-slate-900">
        <span>Live player statistics</span><span className="text-xs text-sky-300">{statsExpanded ? 'Hide stats ▲' : 'Show stats ▼'}</span>
      </button>
      {statsExpanded && <>
      <div className="mb-3 flex flex-wrap gap-2">
        {(['all', ...Array.from(new Set([...match.rallies.map((r) => r.set ?? 1), match.set])).sort((a, b) => a - b)] as Array<number | 'all'>).map((value) =>
          <button key={value} type="button" aria-pressed={statsSet === value} onClick={() => setStatsSet(value)}
            className={`rounded border px-3 py-2 text-xs ${statsSet === value ? 'border-sky-400 bg-sky-950 text-sky-100' : 'border-slate-700 text-slate-300'}`}>
            {value === 'all' ? 'Match Total' : `Set ${value}`}
          </button>)}
      </div>
      <p className="mb-2 max-w-full break-words text-xs text-slate-400">Tap a heading to sort; tap again to reverse. Swipe the table sideways for more columns.</p>
      <div className="relative block min-w-0 w-full max-w-full overflow-x-auto overflow-y-hidden overscroll-x-contain rounded border border-slate-700 [touch-action:pan-x_pan-y] [-webkit-overflow-scrolling:touch] sm:max-h-[60vh]" role="region" aria-label="Sortable live match statistics" tabIndex={0}>
        <table className="w-max min-w-full border-separate border-spacing-0 text-right text-xs tabular-nums">
          <thead className="sticky top-0 z-10 bg-slate-900">
            <tr>{statColumns.map(([key, label]) =>
              <th key={key} scope="col" className={`whitespace-nowrap border-b border-slate-700 px-2 py-3 ${key === 'jersey' ? 'sticky left-0 z-20 bg-slate-900' : key === 'name' ? 'sticky left-[48px] z-20 max-w-[108px] bg-slate-900 text-left sm:max-w-none' : ''}`}>
                <button type="button" className="min-h-9 whitespace-nowrap px-1 hover:text-sky-300" onClick={() => setStatsSort((old) => ({
                  key, direction: old.key === key && old.direction === 'desc' ? 'asc' : 'desc',
                }))}>{label}{statsSort.key === key ? (statsSort.direction === 'desc' ? ' ↓' : ' ↑') : ' ↕'}</button>
              </th>)}</tr>
          </thead>
          <tbody>
            {sortedStats.map((row, i) => <tr key={row.id} className={i % 2 ? 'bg-slate-900/60' : 'bg-slate-950/60'}>
              {statColumns.map(([key]) => <td key={key} className={`whitespace-nowrap border-b border-slate-800 px-2 py-2 ${key === 'jersey' ? `sticky left-0 z-10 min-w-[48px] ${i % 2 ? 'bg-slate-900' : 'bg-slate-950'}` : key === 'name' ? `sticky left-[48px] z-10 max-w-[108px] truncate text-left font-medium sm:max-w-none ${i % 2 ? 'bg-slate-900' : 'bg-slate-950'}` : ''}`}>
                {fmt(key, row[key as keyof typeof row] as string | number)}
              </td>)}
            </tr>)}
            <tr className="sticky bottom-0 border-t-2 border-sky-600 bg-slate-800 font-bold text-sky-100">
              {statColumns.map(([key]) => <td key={key} className={`whitespace-nowrap px-2 py-3 ${key === 'jersey' ? 'sticky left-0 z-10 min-w-[48px] bg-slate-800' : key === 'name' ? 'sticky left-[48px] z-10 max-w-[108px] truncate bg-slate-800 text-left sm:max-w-none' : ''}`}>
                {fmt(key, teamTotals[key])}
              </td>)}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 max-w-full break-words text-xs text-slate-500">K kills · TA attacks · AE attack errors · HIT% hitting percentage · AST assists · DIG digs · SA serves · SE serve errors · BS solo blocks · BA block assists · BE block errors. Swipe sideways to see additional statistics; jersey and player stay visible.</p>
      </>}
    </section>
    <section className="border-t border-slate-800 pt-4">
      <h2 className="text-sm font-semibold">Insights and video evidence</h2>
      <p className="mt-1 text-sm text-slate-400">Automated recommendations and linked video snippets are not connected yet. This report currently shows live score and recorded team stats only.</p>
    </section>
    <section className="min-w-0 border-t border-slate-800 pt-4">
      <button type="button" aria-expanded={historyExpanded} onClick={() => setHistoryExpanded((v) => !v)}
        className="flex min-h-11 w-full items-center justify-between rounded px-1 text-left text-sm font-semibold hover:bg-slate-900">
        <span>Rally history <span className="text-xs font-normal text-slate-400">({filteredRallies.length}/{match.rallies.length})</span></span>
        <span className="text-xs text-sky-300">{historyExpanded ? 'Hide ▲' : 'Show ▼'}</span>
      </button>
      {historyExpanded && <>
        <div className="mt-2 grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4">
          <label className="col-span-2 text-xs text-slate-300 sm:col-span-4">Search rallies
            <input type="search" value={historyQuery} onChange={(e) => setHistoryQuery(e.target.value)}
              placeholder="Rally #, score, action, jersey…" aria-label="Search rally history"
              className="mt-1 min-h-11 w-full rounded border border-slate-600 bg-slate-950 px-3 text-sm text-white" />
          </label>
          <details className="relative min-w-0 text-xs text-slate-300">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-1 rounded border border-slate-600 bg-slate-950 px-2 text-sm text-white">
              <span className="truncate">{historyPlayers.length ? `Players (${historyPlayers.length})` : 'All players'}</span><span aria-hidden="true">▾</span>
            </summary>
            <div className="absolute left-0 top-full z-30 mt-1 max-h-64 w-max min-w-full max-w-[min(85vw,320px)] overflow-y-auto rounded border border-slate-600 bg-slate-900 p-2 shadow-xl">
              <button type="button" className="mb-2 w-full rounded border border-slate-700 px-2 py-2 text-left text-xs" onClick={() => setHistoryPlayers([])}>All players / Clear</button>
              {statPlayers.map((player) => <label key={player.id} className="flex min-h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded px-2 hover:bg-slate-800">
                <input type="checkbox" checked={historyPlayers.includes(player.id)} onChange={(e) => setHistoryPlayers((old) => e.target.checked ? [...old, player.id] : old.filter((id) => id !== player.id))} />
                <span>#{player.jersey} {[player.firstName, player.lastName].filter(Boolean).join(' ')}</span>
              </label>)}
            </div>
          </details>
          <details className="relative min-w-0 text-xs text-slate-300">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-1 rounded border border-slate-600 bg-slate-950 px-2 text-sm text-white">
              <span className="truncate">{historyStats.length ? `Actions (${historyStats.length})` : 'All actions'}</span><span aria-hidden="true">▾</span>
            </summary>
            <div className="absolute left-0 top-full z-30 mt-1 max-h-64 w-max min-w-full max-w-[min(85vw,320px)] overflow-y-auto rounded border border-slate-600 bg-slate-900 p-2 shadow-xl">
              <button type="button" className="mb-2 w-full rounded border border-slate-700 px-2 py-2 text-left text-xs" onClick={() => setHistoryStats([])}>All actions / Clear</button>
              {historyTypes.map((type) => <label key={type} className="flex min-h-10 cursor-pointer items-center gap-2 whitespace-nowrap rounded px-2 hover:bg-slate-800">
                <input type="checkbox" checked={historyStats.includes(type)} onChange={(e) => setHistoryStats((old) => e.target.checked ? [...old, type] : old.filter((value) => value !== type))} />
                <span>{humanEventLabel(type)}</span>
              </label>)}
            </div>
          </details>
          <label className="min-w-0 text-xs text-slate-300">Set
            <select value={historySet} onChange={(e) => setHistorySet(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="mt-1 min-h-11 w-full min-w-0 rounded border border-slate-600 bg-slate-950 px-2 text-sm text-white">
              <option value="all">All sets</option>
              {Array.from(new Set([...match.rallies.map((r) => r.set ?? 1), match.set])).sort((a, b) => a - b).map((set) => <option key={set} value={set}>Set {set}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => { setHistoryQuery(''); setHistoryPlayers([]); setHistoryStats([]); setHistorySet('all'); }}
            className="min-h-11 self-end rounded border border-slate-600 px-3 text-xs text-slate-200 hover:bg-slate-800">Clear filters</button>
        </div>
        <p className="mt-2 text-xs text-slate-500">Select multiple players or actions to match any selected item within that filter. Different filters combine to narrow results.</p>
        {match.current.length > 0 && <p className="mt-3 break-words text-xs text-slate-300">In progress: {rallyLine(match.current, statPlayers)}</p>}
        <div className="mt-3 max-h-80 space-y-1 overflow-y-auto overscroll-contain" aria-live="polite">
          {filteredRallies.length === 0 && <p className="py-3 text-sm text-slate-400">No rallies match these filters.</p>}
          {filteredRallies.map((rally) => <p key={rally.id ?? rally.number}
            className="break-words rounded border border-slate-800 bg-slate-950 px-2 py-2 text-xs leading-relaxed sm:text-sm">
            <span className="font-semibold text-sky-300">Set {rally.set ?? 1} · R{rally.number} · {rally.scoreAfter.home}-{rally.scoreAfter.away}</span>
            {' · '}{rallyLine(rally.events, statPlayers)}
          </p>)}
        </div>
      </>}
    </section>
    <p className="text-xs text-slate-500">Private team link. Anyone who has this link can view the match report while the host is available.</p>
  </main>;
}

function rallyLine(events: ReportEvent[], roster: Array<{ id: string; jersey: number }>) {
  const assists = deriveAssistEventIds(events.map((event) => ({ ...event, id: event.id ?? '' })));
  return events.flatMap((event) => {
    const jersey = roster.find((athlete) => athlete.id === event.athleteId)?.jersey;
    const prefix = jersey ? `#${jersey} ` : '';
    const item = `${prefix}${humanEventLabel(event.eventType)}`;
    return assists.has(event.id ?? '') ? [item, `${prefix}Assist`] : [item];
  }).join(' → ') || 'Nothing recorded';
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded border border-slate-800 bg-slate-900 p-3"><p className="text-xs text-slate-400">{label}</p><strong className="mt-1 block text-xl tabular-nums">{value}</strong></div>;
}
