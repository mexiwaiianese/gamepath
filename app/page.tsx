'use client';

import { useEffect, useRef, useState } from 'react';
import TeamSetup from '@/components/team-setup';
import NewMatchDialog from '@/components/new-match-dialog';
import MatchShareDialog from '@/components/match-share-dialog';
import HotspotSetup from '@/components/hotspot-setup';
import { isLibero, migrateAthlete, normalizeSeasonStarters, pointAwardedTo, type Athlete, type Coach, type MatchSetup, type Season, type TeamProfile } from '@/lib/team-data';
import { calculatePlayerStats } from '@/lib/volleyball';
import { deriveAssistEventIds, humanEventLabel, nextInferredEventType, resolveServeStateAfterPoint, type TeamSide } from '@/lib/rally-engine';
import { nextActionGuidance } from '@/lib/rally-state';
import { cameraPositionLabel, cameraSetupUrl, ensureCameras, MATCH_STORAGE_KEY, type MatchCamera } from '@/lib/cameras';
import { followsCommittedScoreboard, liveDeviceEndpoint, liveMatchEndpoint, resolveShareOrigin } from '@/lib/live-report';
import { createDeviceId, loadDevice, saveDevice, type DeviceSession } from '@/lib/device';
import type { PendingStat, StatTouch } from '@/lib/stat-merge';
import DeviceJoin from '@/components/device-join';
import CoachView from '@/components/coach-view';

type View = 'match' | 'roster';
type CourtOrientation = 'bottom' | 'top' | 'left' | 'right';
type Event = { id: string; eventType: string; athleteId: string | null; team: TeamSide };
type Score = { home: number; away: number };
type Rally = { id: string; number: number; set?: number; scoreBefore: Score; scoreAfter: Score; winner: TeamSide; events: Event[]; flagged?: boolean };
type Match = { id: string; team: string; opponent: string; seasonId: string; seasonName: string; numberOfSets: number; scoringType: 'rally' | 'side-out'; pointsToWin: number; startingLineup: Athlete[]; liberos: Athlete[]; cameras: MatchCamera[]; shareToken?: string; set: number; score: Score; serving: TeamSide; serverId: string | null; lineup: string[]; visualLineup: string[]; current: Event[]; rallies: Rally[] };
const editableEventTypes = ['serve_attempt', 'ace', 'serve_error', 'reception_attempt', 'reception_error', 'dig', 'pass', 'set', 'setting_error', 'attack_attempt', 'kill', 'attack_error', 'attack_in_play', 'attack_blocked', 'solo_block', 'block_assist', 'block_error', 'joust', 'point_for', 'point_against', 'substitution'];

const storageKey = MATCH_STORAGE_KEY;
const rosterSeed: Athlete[] = [
  { id: 'a1', jersey: 1, firstName: 'Maya', lastName: 'Chen', positions: ['Libero'], libero: true },
  { id: 'a2', jersey: 3, firstName: 'Jasmine', lastName: 'Ortiz', positions: ['Outside Hitter'] },
  { id: 'a3', jersey: 5, firstName: 'Ava', lastName: 'Brooks', positions: ['Middle Blocker'] },
  { id: 'a4', jersey: 7, firstName: 'Sofia', lastName: 'Reed', positions: ['Setter'] },
  { id: 'a5', jersey: 9, firstName: 'Nia', lastName: 'Patel', positions: ['Opposite'] },
  { id: 'a6', jersey: 11, firstName: 'Lena', lastName: 'Foster', positions: ['Outside Hitter'] },
  { id: 'a7', jersey: 15, firstName: 'Ella', lastName: 'Nguyen', positions: ['Middle Blocker'] },
  { id: 'a8', jersey: 18, firstName: 'Harper', lastName: 'Singh', positions: ['Defensive Specialist'] },
];

function makeId(prefix: string) { return `${prefix}-${Math.random().toString(36).slice(2, 9)}`; }
function makeShareToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
const defaultSeason: Season = { id: 'season-2026-fall', name: '2026 Fall', starters: rosterSeed.filter((athlete) => !isLibero(athlete)).slice(0, 6).map((athlete) => athlete.id) };
const defaultTeam: TeamProfile = { district: '', schoolName: 'North Valley High', level: 'varsity', grade: '' };
function initialMatch(team = defaultTeam, season = defaultSeason): Match {
  const startingLineup = season.starters.map((id) => rosterSeed.find((athlete) => athlete.id === id)).filter((athlete): athlete is Athlete => !!athlete && !isLibero(athlete));
  const lineup = startingLineup.map((athlete) => athlete.id);
  return { id: 'match-initial', team: team.schoolName, opponent: 'Riverton Prep', seasonId: season.id, seasonName: season.name, numberOfSets: 5, scoringType: 'rally', pointsToWin: 25, startingLineup, liberos: rosterSeed.filter(isLibero), cameras: ensureCameras('match-initial'), set: 1, score: { home: 0, away: 0 }, serving: 'home', serverId: lineup[0] ?? null, lineup, visualLineup: lineup, current: [], rallies: [] };
}
type KeeperView = { deviceId: string; label: string; master: boolean; rallies: { number: number; events: StatTouch[] }[]; current: StatTouch[] };
function readStatReport(body: { confidence?: number; confirmed?: number; accepted?: number; pending?: PendingStat[]; masterDeviceId?: string | null; keepers?: KeeperView[] }) {
  return { confidence: body.confidence ?? 0, confirmed: body.confirmed ?? 0, accepted: body.accepted ?? 0, pending: body.pending ?? [], masterDeviceId: body.masterDeviceId ?? null, keepers: body.keepers ?? [] };
}
function compact(events: Event[], lookup: (id: string | null) => number | undefined) {
  const assists = deriveAssistEventIds(events);
  return events.flatMap((event) => {
    const prefix = event.athleteId ? `#${lookup(event.athleteId) ?? '?'} ` : '';
    const item = `${prefix}${humanEventLabel(event.eventType)}`;
    return assists.has(event.id) ? [item, `${prefix}Assist`] : [item];
  }).join(' → ') || 'Nothing Recorded';
}

export default function Home() {
  const [view, setView] = useState<View>('match');
  const [roster, setRoster] = useState<Athlete[]>(rosterSeed);
  const [match, setMatch] = useState<Match>(initialMatch);
  const [team, setTeam] = useState<TeamProfile>(defaultTeam);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [seasons, setSeasons] = useState<Season[]>([defaultSeason]);
  const [selectedSeasonId, setSelectedSeasonId] = useState(defaultSeason.id);
  const [archivedMatches, setArchivedMatches] = useState<Match[]>([]);
  const [newMatchOpen, setNewMatchOpen] = useState(false);
  const [matchesOpen, setMatchesOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [hotspotOpen, setHotspotOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareOrigin, setShareOrigin] = useState('');
  const [shareSyncStatus, setShareSyncStatus] = useState<{ matchId: string; status: 'pending' | 'ready' | 'failed' } | null>(null);
  const [statReport, setStatReport] = useState<{ confidence: number; confirmed: number; accepted: number; pending: PendingStat[]; masterDeviceId: string | null; keepers: KeeperView[] } | null>(null);
  const [clientHost, setClientHost] = useState('');
  const shareSyncQueue = useRef<Promise<void>>(Promise.resolve());
  const matchRef = useRef(match);
  const rosterRef = useRef(roster);
  const skipNextPublish = useRef(false);
  matchRef.current = match;
  rosterRef.current = roster;
  const [pendingServerId, setPendingServerId] = useState<string | null>(null);
  const [override, setOverride] = useState<string | null>(null);
  const [blockers, setBlockers] = useState<string[]>([]);
  const [subIn, setSubIn] = useState<string | null>(null);
  const [selectingSubOut, setSelectingSubOut] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'flagged'>('all');
  const [editingRallyId, setEditingRallyId] = useState<string | null>(null);
  const [editedEvents, setEditedEvents] = useState<Event[]>([]);
  const [statsOpen, setStatsOpen] = useState(false);
  const [statSet, setStatSet] = useState<number | 'all'>('all');
  const [statSort, setStatSort] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'kills', direction: 'desc' });
  const [courtDisplay, setCourtDisplay] = useState<'static' | 'rotate'>('static');
  const [courtOrientation, setCourtOrientation] = useState<CourtOrientation>('bottom');
  const [storageReady, setStorageReady] = useState(false);
  const [device, setDevice] = useState<DeviceSession | null>(null);
  const [deviceReady, setDeviceReady] = useState(false);
  const [choosingMode, setChoosingMode] = useState(false);
  const [joinTarget, setJoinTarget] = useState<{ matchId: string; token: string } | null>(null);
  const syncRetry = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [syncAttempt, setSyncAttempt] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (!saved) {
      setStorageReady(true);
      return;
    }
    try {
      const parsed = JSON.parse(saved) as { roster?: unknown[]; match?: Partial<Match>; team?: TeamProfile; coaches?: Coach[]; seasons?: Season[]; selectedSeasonId?: string; archivedMatches?: Match[]; courtDisplay?: 'static' | 'rotate'; courtOrientation?: CourtOrientation };
      if (parsed.roster && parsed.match) {
        const migratedRoster = parsed.roster.map((athlete) => migrateAthlete(athlete as Parameters<typeof migrateAthlete>[0]));
        const savedLineup = parsed.match.lineup ?? rosterSeed.slice(0, 6).map((athlete) => athlete.id);
        const loadedTeam = parsed.team ?? { ...defaultTeam, schoolName: parsed.match.team ?? defaultTeam.schoolName };
        const loadedSeasons = (parsed.seasons?.length ? parsed.seasons : [{
          ...defaultSeason,
          starters: parsed.match.startingLineup?.map((athlete) => athlete.id) ?? savedLineup,
        }]).map((season) => normalizeSeasonStarters(season, migratedRoster));
        const loadedSeasonId = loadedSeasons.some((season) => season.id === parsed.selectedSeasonId)
          ? parsed.selectedSeasonId!
          : loadedSeasons[0].id;
        const loadedSeason = loadedSeasons.find((season) => season.id === (parsed.match?.seasonId ?? loadedSeasonId)) ?? loadedSeasons[0];
        const defaultLoadedMatch = initialMatch(loadedTeam, loadedSeason);
        const startingLineup = parsed.match.startingLineup?.map((athlete) => migrateAthlete(athlete))
          ?? migratedRoster.filter((athlete) => savedLineup.includes(athlete.id));
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate browser-only match data once
        setRoster(migratedRoster);
        setTeam(loadedTeam);
        setCoaches(parsed.coaches ?? []);
        setSeasons(loadedSeasons);
        setSelectedSeasonId(loadedSeasonId);
        setArchivedMatches((parsed.archivedMatches ?? []).map((archivedMatch) => ({
          ...archivedMatch,
          cameras: ensureCameras(archivedMatch.id, archivedMatch.cameras),
          startingLineup: (archivedMatch.startingLineup ?? archivedMatch.lineup.map((id) => migratedRoster.find((athlete) => athlete.id === id)).filter((athlete): athlete is Athlete => !!athlete)).map((athlete) => migrateAthlete(athlete)),
          liberos: (archivedMatch.liberos ?? migratedRoster.filter(isLibero)).map((athlete) => migrateAthlete(athlete)),
        })));
        const loadedMatchId = parsed.match.id ?? makeId('match');
        setMatch({ ...defaultLoadedMatch, ...parsed.match, id: loadedMatchId, seasonId: parsed.match.seasonId ?? loadedSeason.id, seasonName: parsed.match.seasonName ?? loadedSeason.name, numberOfSets: parsed.match.numberOfSets ?? 5, scoringType: parsed.match.scoringType ?? 'rally', pointsToWin: parsed.match.pointsToWin ?? 25, startingLineup, liberos: (parsed.match.liberos ?? migratedRoster.filter(isLibero)).map((athlete) => migrateAthlete(athlete)), cameras: ensureCameras(loadedMatchId, parsed.match.cameras), lineup: savedLineup, visualLineup: parsed.match.visualLineup ?? savedLineup });
        setCourtDisplay(parsed.courtDisplay ?? 'static');
        setCourtOrientation(['bottom', 'top', 'left', 'right'].includes(parsed.courtOrientation ?? '') ? parsed.courtOrientation! : 'bottom');
      }
    } catch { localStorage.removeItem(storageKey); }
    setStorageReady(true);
  }, []);
  useEffect(() => {
    if (!storageReady) return;
    localStorage.setItem(storageKey, JSON.stringify({ roster, match, team, coaches, seasons, selectedSeasonId, archivedMatches, courtDisplay, courtOrientation }));
  }, [storageReady, roster, match, team, coaches, seasons, selectedSeasonId, archivedMatches, courtDisplay, courtOrientation]);
  useEffect(() => { setClientHost(window.location.hostname); void resolveShareOrigin(window.location).then(setShareOrigin); }, []);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('join') ?? '';
    const joinedMatch = params.get('match') ?? '';
    const joining = Boolean(token && joinedMatch);
    const saved = loadDevice();
    if (saved) setDevice({ ...saved, joined: saved.joined || joining, master: saved.master ?? (!joining && !saved.joined) });
    if (joining) {
      setJoinTarget({ matchId: joinedMatch, token });
      if (params.get('change') === '1' || !saved || saved.matchId !== joinedMatch || saved.token !== token) setChoosingMode(true);
    }
    setDeviceReady(true);
  }, []);
  useEffect(() => {
    if (!storageReady || !deviceReady || choosingMode || joinTarget || !match.shareToken) return;
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') return;
    if (device) return;
    const session: DeviceSession = { id: createDeviceId(), role: 'stat', label: 'Scorer', matchId: match.id, token: match.shareToken, master: true };
    saveDevice(session);
    setDevice(session);
  }, [storageReady, deviceReady, choosingMode, joinTarget, match.shareToken, match.id, device]);
  useEffect(() => {
    if (!storageReady || !deviceReady || choosingMode || joinTarget || !match.shareToken) return;
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') return;
    if (device?.joined || (device && device.role !== 'stat')) return;
    if (device?.matchId === match.id && device.token === match.shareToken) return;
    const next: DeviceSession = { id: device?.id ?? createDeviceId(), role: 'stat', label: device?.label ?? 'Scorer',
      matchId: match.id, token: match.shareToken, master: true, joined: false };
    saveDevice(next);
    setDevice(next);
  }, [storageReady, deviceReady, choosingMode, joinTarget, match.id, match.shareToken, device]);
  useEffect(() => {
    if (!device) return;
    void fetch(liveDeviceEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId: device.id, role: device.role, label: device.label, matchId: device.matchId, token: device.token, cameraId: device.cameraId }),
    }).catch(() => undefined);
  }, [device]);
  useEffect(() => {
    if (choosingMode || device?.role !== 'camera' || !device.cameraId) return;
    if (!shareOrigin) return;
    window.location.assign(cameraSetupUrl(shareOrigin, device.matchId, device.cameraId, device.token));
  }, [device, choosingMode, shareOrigin]);
  useEffect(() => {
    if (!device || device.role !== 'stat') return;
    let active = true;
    const pull = async () => {
      try {
        const response = await fetch(liveMatchEndpoint(device.matchId, device.token), { cache: 'no-store' });
        if (!response.ok || !active) return;
        const data = await response.json() as { match?: Match; roster?: Athlete[]; confidence?: number; confirmed?: number; accepted?: number; pending?: PendingStat[]; masterDeviceId?: string | null; keepers?: KeeperView[]; revision?: number };
        if (!active) return;
        setStatReport(readStatReport(data));
        if (followsCommittedScoreboard({ deviceMaster: device.master, deviceId: device.id, masterDeviceId: data.masterDeviceId }) && data.match?.score && Array.isArray(data.match.rallies) && Array.isArray(data.match.lineup)) {
          const remote = { ...data.match, cameras: ensureCameras(data.match.id, data.match.cameras) };
          const local = matchRef.current;
          const sameSpine = local.set === remote.set && local.score.home === remote.score.home && local.score.away === remote.score.away && local.rallies.length === remote.rallies.length && local.serving === remote.serving;
          const next = sameSpine && local.current.length > remote.current.length ? { ...remote, current: local.current } : remote;
          const scoreboard = (item: Match) => JSON.stringify({ set: item.set, score: item.score, serving: item.serving, serverId: item.serverId, lineup: item.lineup, rallies: item.rallies, current: item.current });
          if (scoreboard(local) !== scoreboard(next)) {
            skipNextPublish.current = true;
            setMatch(next);
          }
          const liveRoster = (data.roster ?? []).flatMap((athlete) => athlete?.id && typeof athlete.jersey === 'number' ? [{ id: athlete.id, jersey: athlete.jersey, firstName: athlete.firstName ?? '', lastName: athlete.lastName ?? '', positions: athlete.positions ?? [], libero: athlete.libero }] : []);
          if (liveRoster.length && JSON.stringify(rosterRef.current) !== JSON.stringify(liveRoster)) {
            skipNextPublish.current = true;
            setRoster(liveRoster);
          }
        }
        if (device.master && data.masterDeviceId && data.masterDeviceId !== device.id) {
          const next = { ...device, master: false };
          saveDevice(next);
          setDevice(next);
        }
      } catch { /* this device keeps its own stat book */ }
    };
    void pull();
    const timer = window.setInterval(() => { void pull(); }, 1000);
    return () => { active = false; window.clearInterval(timer); };
  }, [device]);
  useEffect(() => {
    if (!storageReady || match.shareToken) return;
    setMatch((current) => current.shareToken ? current : { ...current, shareToken: makeShareToken() });
  }, [storageReady, match.shareToken]);
  useEffect(() => {
    const refreshCameras = () => {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return;
      try {
        const parsed = JSON.parse(saved) as { match?: Partial<Match>; archivedMatches?: Match[] };
        if (parsed.match?.id) {
          const cameras = ensureCameras(parsed.match.id, parsed.match.cameras);
          setMatch((current) => current.id === parsed.match?.id ? { ...current, cameras } : current);
        }
        setArchivedMatches((current) => current.map((archived) => {
          const stored = parsed.archivedMatches?.find((item) => item.id === archived.id);
          return stored ? { ...archived, cameras: ensureCameras(archived.id, stored.cameras) } : archived;
        }));
      } catch { /* keep the match already on screen */ }
    };
    window.addEventListener('focus', refreshCameras);
    return () => window.removeEventListener('focus', refreshCameras);
  }, []);
  useEffect(() => {
    if (!storageReady) return;
    if (skipNextPublish.current) {
      skipNextPublish.current = false;
      return;
    }
    const statDevice = device?.role === 'stat' ? device : null;
    if (device && !statDevice) return;
    const remote = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
    if (remote && !statDevice?.joined) return;
    const publishMatchId = statDevice?.matchId ?? match.id;
    const publishToken = statDevice?.token ?? match.shareToken ?? '';
    if (!publishToken) return;
    if (syncRetry.current) {
      clearTimeout(syncRetry.current);
      syncRetry.current = null;
    }
    const snapshot = match;
    const rosterSnapshot = roster;
    const retryLater = () => {
      if (syncRetry.current) return;
      syncRetry.current = setTimeout(() => {
        syncRetry.current = null;
        setSyncAttempt((attempt) => attempt + 1);
      }, 2000);
    };
    shareSyncQueue.current = shareSyncQueue.current.catch(() => undefined).then(async () => {
      try {
        const response = await fetch(liveMatchEndpoint(publishMatchId, publishToken), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: publishToken,
            match: snapshot,
            roster: rosterSnapshot.map((athlete) => ({ id: athlete.id, jersey: athlete.jersey, firstName: athlete.firstName, lastName: athlete.lastName, positions: athlete.positions, libero: athlete.libero })),
            deviceId: statDevice?.id,
            label: statDevice?.label,
            master: statDevice?.master === true,
          }),
        });
        const body = await response.json().catch(() => ({})) as { revision?: number; confidence?: number; confirmed?: number; accepted?: number; pending?: PendingStat[]; masterDeviceId?: string | null; keepers?: KeeperView[] };
        if (!response.ok) {
          setShareSyncStatus({ matchId: publishMatchId, status: 'failed' });
          retryLater();
          return;
        }
        setStatReport(readStatReport(body));
        setShareSyncStatus({ matchId: publishMatchId, status: 'ready' });
        if (statDevice?.master && body.masterDeviceId && body.masterDeviceId !== statDevice.id) {
          const next = { ...statDevice, master: false };
          saveDevice(next);
          setDevice(next);
        }
      } catch {
        setShareSyncStatus({ matchId: publishMatchId, status: 'failed' });
        retryLater();
      }
    });
  }, [storageReady, match, roster, device, syncAttempt]);

  const jerseyFor = (id: string | null) => roster.find((athlete) => athlete.id === id)?.jersey;
  const courtIds = courtDisplay === 'rotate'
    ? [match.lineup[0], match.lineup[5], match.lineup[4], match.lineup[1], match.lineup[2], match.lineup[3]].filter((id): id is string => !!id)
    : match.visualLineup;
  const courtSlots = courtIds.map((id, index) => ({ athlete: roster.find((athlete) => athlete.id === id), position: index + 1 })).filter((slot): slot is { athlete: Athlete; position: number } => !!slot);
  // Grid cells are filled in reading order; indices below select from courtSlots (index = position - 1)
  // so the numbers always trace the same clockwise cycle (4-3-2-1-6-5) no matter which edge the net is on.
  const orientationOrder: Record<CourtOrientation, number[]> = {
    top: [3, 2, 1, 4, 5, 0],
    right: [4, 3, 5, 2, 0, 1],
    bottom: [0, 5, 4, 1, 2, 3],
    left: [1, 0, 2, 5, 3, 4],
  };
  const court = orientationOrder[courtOrientation].map((index) => courtSlots[index]).filter((slot): slot is { athlete: Athlete; position: number } => !!slot);
  const courtIsVertical = courtOrientation === 'left' || courtOrientation === 'right';
  const netLineClass = {
    bottom: 'absolute bottom-1 left-2 right-2 h-0.5',
    top: 'absolute left-2 right-2 top-1 h-0.5',
    left: 'absolute bottom-2 left-1 top-2 w-0.5',
    right: 'absolute bottom-2 right-1 top-2 w-0.5',
  }[courtOrientation];
  const bench = roster.filter((athlete) => !isLibero(athlete) && !match.lineup.includes(athlete.id));
  const liberoPlayers = roster.filter(isLibero);
  const selectedSeason = seasons.find((season) => season.id === selectedSeasonId) ?? seasons[0];
  const activeServerId = pendingServerId ?? match.serverId;
  const guidance = nextActionGuidance(match.current, match.serving, jerseyFor(activeServerId) ?? null, !!pendingServerId);
  const liveNotation = `R${match.rallies.length + 1} ${match.score.home}-${match.score.away} ${compact(match.current, jerseyFor)}`;
  const historyRallies = [...match.rallies].reverse().filter((rally) => historyFilter === 'all' || rally.flagged);
  const matchStatEvents = match.rallies.filter((rally) => statSet === 'all' || (rally.set ?? 1) === statSet).flatMap((rally) => {
    const assistIds = deriveAssistEventIds(rally.events);
    return rally.events.flatMap((event) => {
      const statEvent = { ...event, athleteId: event.athleteId ?? undefined };
      return assistIds.has(event.id) ? [statEvent, { ...statEvent, eventType: 'assist' }] : [statEvent];
    });
  });
  const updateEditedEvent = (eventId: string, changes: Partial<Event>) => setEditedEvents((events) => events.map((event) => event.id === eventId ? { ...event, ...changes } : event));
  const beginRallyEdit = (rally: Rally) => { setEditingRallyId(rally.id); setEditedEvents(rally.events.map((event) => ({ ...event }))); };
  const saveRallyEdit = () => {
    if (!editingRallyId) return;
    setMatch((current) => ({ ...current, rallies: current.rallies.map((rally) => rally.id === editingRallyId ? { ...rally, events: editedEvents } : rally) }));
    setEditingRallyId(null);
    setEditedEvents([]);
  };
  const cancelRallyEdit = () => { setEditingRallyId(null); setEditedEvents([]); };

  const addEvent = (eventType: string, athleteId: string | null) => setMatch((previous) => ({ ...previous, current: [...previous.current, { id: makeId('event'), eventType, athleteId, team: 'home' }] }));
  const endRally = (eventType: string, athleteId: string | null, winner: TeamSide, additionalEvents: Event[] = []) => {
    setMatch((previous) => {
      const scoreBefore = previous.score;
      const pointWinner = pointAwardedTo(previous.scoringType, previous.serving, winner);
      const scoreAfter = { home: pointWinner === 'home' ? scoreBefore.home + 1 : scoreBefore.home, away: pointWinner === 'away' ? scoreBefore.away + 1 : scoreBefore.away };
      const events = [...previous.current, ...additionalEvents, { id: makeId('event'), eventType, athleteId, team: winner }];
      const serve = resolveServeStateAfterPoint({ servingTeam: previous.serving, lineup: previous.lineup, currentServerId: previous.serverId }, winner);
      return { ...previous, score: scoreAfter, serving: serve.servingTeam, serverId: serve.currentServerId, lineup: serve.lineup, current: [], rallies: [...previous.rallies, { id: makeId('rally'), number: previous.rallies.length + 1, set: previous.set, scoreBefore, scoreAfter, winner, events }] };
    });
    setPendingServerId(null); setOverride(null); setBlockers([]); setSubIn(null); setSelectingSubOut(false);
  };
  const tapPlayer = (athleteId: string) => {
    if (selectingSubOut && subIn) { substitute(athleteId, subIn); return; }
    if (override === 'block') { setBlockers((items) => items.includes(athleteId) ? items.filter((id) => id !== athleteId) : [...items, athleteId]); return; }
    if (override) { addEvent(override, athleteId); setOverride(null); return; }
    const next = nextInferredEventType(match.current, match.serving);
    if (next === 'select_server') { setPendingServerId(athleteId); return; }
    if (match.current.at(-1)?.eventType === 'attack_attempt') addEvent('attack_in_play', match.current.at(-1)?.athleteId ?? null);
    addEvent(next, athleteId);
  };
  const action = (name: string) => {
    const last = match.current.at(-1);
    if (name === 'serve') { if (activeServerId) { addEvent('serve_attempt', activeServerId); setPendingServerId(null); } return; }
    if (name === 'ace' && last?.eventType === 'serve_attempt') return endRally('ace', last.athleteId, 'home');
    if (name === 'kill' && last?.eventType === 'attack_attempt') return endRally('kill', last.athleteId, 'home');
    if (name === 'dug' && last?.eventType === 'attack_attempt') { addEvent('attack_in_play', last.athleteId ?? null); setOverride(null); return; }
    if (name === 'blocked' && last?.eventType === 'attack_attempt') { addEvent('attack_blocked', last.athleteId ?? null); setOverride(null); return; }
    if (name === 'error') { const type = override === 'block' ? 'block_error' : last?.eventType === 'serve_attempt' ? 'serve_error' : last?.eventType === 'reception_attempt' ? 'reception_error' : last?.eventType === 'set' ? 'setting_error' : 'attack_error'; return endRally(type, blockers[0] ?? last?.athleteId ?? null, 'away'); }
    if (name === 'point-for') {
      if (override === 'block' && blockers.length) {
        const blockType = blockers.length === 1 ? 'solo_block' : 'block_assist';
        const blockEvents: Event[] = blockers.map((id) => ({ id: makeId('event'), eventType: blockType, athleteId: id, team: 'home' }));
        return endRally('point_for', null, 'home', blockEvents);
      }
      return endRally('point_for', last?.athleteId ?? null, 'home');
    }
    if (name === 'point-against') return endRally('point_against', last?.athleteId ?? null, 'away');
    if (name === 'confirm-block' && blockers.length) { blockers.forEach((id) => addEvent(blockers.length === 1 ? 'solo_block' : 'block_assist', id)); setBlockers([]); setOverride(null); return; }
    if (name === 'block') { setOverride('block'); setBlockers([]); return; }
    setOverride(name);
  };
  const substitute = (outId: string, inId: string) => {
    if (!match.lineup.includes(outId) || match.lineup.includes(inId)) return;
    addEvent('substitution', inId);
    setMatch((previous) => {
      const lineup = previous.lineup.map((id) => id === outId ? inId : id);
      return { ...previous, lineup, serverId: previous.serving === 'home' ? lineup[0] ?? null : null, visualLineup: previous.visualLineup.map((id) => id === outId ? inId : id) };
    });
    setSubIn(null);
    setSelectingSubOut(false);
  };
  const addSeason = (name: string) => {
    const season = { id: makeId('season'), name, starters: [] };
    setSeasons((items) => [...items, season]);
    setSelectedSeasonId(season.id);
  };
  const toggleStarter = (athleteId: string) => {
    if (roster.some((athlete) => athlete.id === athleteId && isLibero(athlete))) return;
    setSeasons((items) => items.map((season) => {
      if (season.id !== selectedSeasonId) return season;
      const starters = season.starters.includes(athleteId)
        ? season.starters.filter((id) => id !== athleteId)
        : season.starters.length < 6 ? [...season.starters, athleteId] : season.starters;
      return { ...season, starters };
    }));
  };
  const updateRoster = (nextRoster: Athlete[]) => {
    const activeIds = new Set(nextRoster.map((athlete) => athlete.id));
    setRoster(nextRoster);
    setSeasons((items) => items.map((season) => normalizeSeasonStarters({ ...season, starters: season.starters.filter((id) => activeIds.has(id)) }, nextRoster)));
  };
  const createMatch = (setup: MatchSetup) => {
    if (!selectedSeason || selectedSeason.starters.length !== 6 || !setup.liberoIds.length || team.level === 'grade' && !team.grade) return;
    const startingLineup = selectedSeason.starters.map((id) => roster.find((athlete) => athlete.id === id)).filter((athlete): athlete is Athlete => !!athlete && !isLibero(athlete)).map((athlete) => ({ ...athlete, positions: [...athlete.positions] }));
    const startingLiberos = setup.liberoIds.map((id) => liberoPlayers.find((athlete) => athlete.id === id)).filter((athlete): athlete is Athlete => !!athlete).map((athlete) => ({ ...athlete, positions: [...athlete.positions] }));
    if (startingLineup.length !== 6 || startingLiberos.length !== setup.liberoIds.length) return;
    if (match.current.length || match.rallies.length) setArchivedMatches((items) => [match, ...items.filter((item) => item.id !== match.id)]);
    const lineup = startingLineup.map((athlete) => athlete.id);
    const nextMatch: Match = { id: makeId('match'), team: team.schoolName, opponent: setup.opponent, seasonId: selectedSeason.id, seasonName: selectedSeason.name, numberOfSets: setup.numberOfSets, scoringType: setup.scoringType, pointsToWin: setup.pointsToWin, startingLineup, liberos: startingLiberos, cameras: setup.cameras.map((camera) => ({ ...camera })), shareToken: makeShareToken(), set: 1, score: { home: 0, away: 0 }, serving: 'home', serverId: lineup[0] ?? null, lineup, visualLineup: lineup, current: [], rallies: [] };
    void resolveShareOrigin(window.location).then(setShareOrigin);
    setShareSyncStatus({ matchId: nextMatch.id, status: 'pending' });
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      const nextDevice: DeviceSession = { id: device?.id ?? createDeviceId(), role: 'stat', label: 'Scorer',
        matchId: nextMatch.id, token: nextMatch.shareToken!, master: true, joined: false };
      saveDevice(nextDevice);
      setDevice(nextDevice);
      setStatReport(null);
    }
    setMatch(nextMatch);
    setShareDialogOpen(true);
    setNewMatchOpen(false);
    setView('match');
  };
  const openArchivedMatch = (archivedMatch: Match) => {
    if (match.id !== archivedMatch.id && (match.current.length || match.rallies.length)) {
      setArchivedMatches((items) => [match, ...items.filter((item) => item.id !== match.id && item.id !== archivedMatch.id)]);
    }
    setMatch(archivedMatch);
    setSelectedSeasonId(archivedMatch.seasonId);
    setMatchesOpen(false);
  };

  const chooseMode = (role: DeviceSession['role'], cameraId?: string) => {
    const target = joinTarget ?? (match.shareToken ? { matchId: match.id, token: match.shareToken } : null);
    if (!target) return;
    const joined = Boolean(joinTarget);
    const session: DeviceSession = { id: device?.id ?? createDeviceId(), role, label: role === 'stat' ? 'Stat keeper' : role === 'coach' ? 'Coach' : 'Camera', matchId: target.matchId, token: target.token, cameraId, joined, master: joined ? false : device?.master !== false };
    saveDevice(session);
    setDevice(session);
    setChoosingMode(false);
  };
  const modeTarget = joinTarget ?? (match.shareToken ? { matchId: match.id, token: match.shareToken } : null);
  if (deviceReady && choosingMode && modeTarget) return <DeviceJoin matchId={modeTarget.matchId} token={modeTarget.token} onChoose={chooseMode} onClose={device ? () => setChoosingMode(false) : undefined} />;
  if (deviceReady && joinTarget && (!device || device.matchId !== joinTarget.matchId || device.token !== joinTarget.token)) return <DeviceJoin matchId={joinTarget.matchId} token={joinTarget.token} onChoose={chooseMode} />;
  const remoteClient = clientHost !== '' && clientHost !== 'localhost' && clientHost !== '127.0.0.1';
  if (remoteClient && !joinTarget && !device?.joined) return <main className="min-h-screen bg-slate-950 p-4 text-slate-50"><section className="mx-auto max-w-lg space-y-3 rounded-lg border border-slate-800 bg-slate-900 p-4"><p className="text-xs uppercase tracking-wider text-sky-300">Team network</p><h1 className="text-lg font-semibold">Join the game on the computer</h1><p className="text-sm text-slate-300">This phone is on the team Wi-Fi, but it is not in the game being scored on the computer. On the computer, tap SHARE and scan the join code. Then choose Stat keeping.</p></section></main>;
  if (device?.role === 'coach') return <CoachView matchId={device.matchId} token={device.token} onChangeMode={() => setChoosingMode(true)} />;
  if (device?.role === 'camera') return <main className="min-h-screen bg-slate-950 p-6 text-slate-300">Opening camera setup.</main>;

  return <main className="min-h-screen bg-slate-950 p-3 text-slate-50 sm:p-4"><div className="mx-auto max-w-7xl space-y-3">
    <header className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2">
      <div className="min-w-0">
        <span className="mr-2 text-[10px] font-bold uppercase tracking-[.18em] text-sky-400">GamePath</span>
        <strong>SET {match.set} | {match.score.home}-{match.score.away} | LIVE</strong>
        <p className="text-xs text-slate-400">{team.district && `${team.district} · `}{team.schoolName} ({team.level === 'grade' ? team.grade : team.level.toUpperCase()}) vs {match.opponent} · {match.seasonName} · {match.numberOfSets} sets · {match.scoringType === 'rally' ? 'Rally' : 'Side-out'} to {match.pointsToWin}</p>
      </div>
      <div className="flex items-center gap-1.5 text-xs">
        <span className="hidden text-slate-400 xl:inline">{match.team} vs {match.opponent}</span>
        <select aria-label="Serving team" value={match.serving} onChange={(event) => setMatch((current) => ({ ...current, serving: event.target.value as TeamSide, serverId: event.target.value === 'home' ? current.serverId ?? current.lineup[0] : null, current: [] }))} className="rounded border border-slate-600 bg-slate-950 px-2 py-1">
          <option value="home">OUR SERVE{match.serverId ? ` • #${jerseyFor(match.serverId)}` : ''}</option>
          <option value="away">THEIR SERVE</option>
        </select>
        <button type="button" className="rounded border border-slate-600 px-2 py-1 lg:hidden" aria-expanded={menuOpen} aria-controls="match-actions" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? 'CLOSE' : 'MENU'}</button>
      </div>
      <div id="match-actions" className={`${menuOpen ? 'grid grid-cols-2' : 'hidden'} w-full gap-1.5 text-xs lg:flex lg:w-auto lg:items-center`}>{([
        ['HISTORY', () => setHistoryOpen(true), 'border-violet-600 text-violet-200'],
        ['GAMES', () => setMatchesOpen(true), 'border-amber-600 text-amber-200'],
        ['STATS', () => setStatsOpen(true), 'border-emerald-600 text-emerald-200'],
        ...(match.shareToken ? [['SHARE', () => { void resolveShareOrigin(window.location).then((origin) => { setShareOrigin(origin); setShareDialogOpen(true); }); }, 'border-emerald-600 text-emerald-200'] as const] : []),
        ['MODE', () => setChoosingMode(true), 'border-slate-600 text-slate-200'],
        ['NETWORK', () => setHotspotOpen(true), 'border-sky-600 text-sky-200'],
        ['NEW GAME', () => setNewMatchOpen(true), 'border-sky-600 text-sky-200'],
        [view === 'match' ? 'TEAM / ROSTER' : 'MATCH', () => setView(view === 'match' ? 'roster' : 'match'), 'border-sky-600 text-sky-200'],
      ] as Array<[string, () => void, string]>).map(([label, action, color]) => <button key={label} type="button" onClick={() => { action(); setMenuOpen(false); }} className={`rounded border px-2 py-1 ${color}`}>{label}</button>)}</div>
    </header>
    {shareSyncStatus?.status === 'failed' && <p className="rounded border border-amber-700 bg-amber-950/40 px-3 py-2 text-xs text-amber-200">Stats on this screen are not reaching the other devices yet. Retrying.</p>}
    {device?.role === 'stat' && statReport?.masterDeviceId && statReport.masterDeviceId !== device.id && <section className="rounded border border-amber-600 bg-amber-950/50 px-3 py-3 text-sm text-amber-100" role="status">
      <strong>SECONDARY STAT KEEPER — NOT THE OFFICIAL SCOREBOARD</strong>
      <p className="mt-1 text-xs">Your rallies are saved as a separate stat book, but they do not update the official score until this device becomes the master. The live scoreboard may revert to the current master.</p>
      <button type="button" className="mt-2 rounded border border-amber-400 px-3 py-2 font-semibold hover:bg-amber-900" onClick={() => {
        if (!window.confirm('Make this device the master stat keeper? Its local rally history and score will become the official record. Only do this if it has the correct match history.')) return;
        const next = { ...device, master: true };
        saveDevice(next);
        setDevice(next);
      }}>MAKE THIS DEVICE MASTER</button>
    </section>}
    {statReport && statReport.pending.length > 0 && <section className="rounded border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300"><strong className="text-slate-100">Secondary stat entries — not yet in the official scoreboard.</strong> {statReport.pending.map((row) => <span key={`${row.deviceId}-${row.rallyNumber}-${row.events.length}`} className="mt-1 block">R{row.rallyNumber} from {row.keeper}: {row.events.map((event) => humanEventLabel(event.eventType)).join(' → ')}</span>)}</section>}
    {view === 'roster' ? <TeamSetup team={team} onTeamChange={setTeam} coaches={coaches} onCoachesChange={setCoaches} seasons={seasons} selectedSeasonId={selectedSeasonId} onSelectedSeasonChange={setSelectedSeasonId} onAddSeason={addSeason} roster={roster} onRosterChange={updateRoster} onToggleStarter={toggleStarter} /> : <>
      <section className="flex items-center gap-2 overflow-x-auto rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs"><strong className="shrink-0 uppercase tracking-[.15em] text-slate-400">Current</strong><span className="whitespace-nowrap">{liveNotation}</span><span className="ml-auto shrink-0 text-sky-300">NEXT: {guidance}</span></section>
      {shareOrigin && <section className="flex items-center gap-2 overflow-x-auto rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs"><strong className="shrink-0 uppercase tracking-[.15em] text-slate-400">Cameras</strong>{match.cameras.map((camera, index) => <a key={camera.id} className="whitespace-nowrap text-sky-300" href={cameraSetupUrl(shareOrigin, match.id, camera.id, match.shareToken)} target="_blank" rel="noreferrer">Camera {index + 1}: {cameraPositionLabel(camera.position)}</a>)}</section>}
      <section className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] gap-2 sm:gap-3"><div className="flex h-full min-h-0 flex-col rounded-xl border border-slate-800 bg-slate-900 p-2 sm:p-3">
        <div className="mb-2 flex justify-between text-xs"><strong>Court</strong><div className="flex gap-1"><select aria-label="Player layout" value={courtDisplay} onChange={(e) => setCourtDisplay(e.target.value as 'static' | 'rotate')} className="border border-slate-700 bg-slate-950"><option value="static">STATIC</option><option value="rotate">ROTATE</option></select><select aria-label="Net location" value={courtOrientation} onChange={(e) => setCourtOrientation(e.target.value as CourtOrientation)} className="border border-slate-700 bg-slate-950"><option value="bottom">NET: BOTTOM</option><option value="top">NET: TOP</option><option value="left">NET: LEFT</option><option value="right">NET: RIGHT</option></select></div></div>
        <div className={`relative grid min-h-0 flex-1 ${courtIsVertical ? 'grid-cols-2 grid-rows-3' : 'grid-cols-3 grid-rows-2'} gap-2 rounded-lg border border-slate-700 bg-slate-950 p-2`}>
          {court.map(({ athlete, position }) => <button key={athlete.id} onClick={() => tapPlayer(athlete.id)} className={`h-full w-full min-h-11 rounded-full border text-sm font-bold sm:text-xl ${athlete.id === match.serverId && match.serving === 'home' ? 'border-emerald-400 bg-emerald-500/15' : blockers.includes(athlete.id) ? 'border-sky-400 bg-sky-500/15' : 'border-slate-600 bg-slate-900'}`}>
            #{athlete.jersey}<small className="block text-[8px] font-normal text-slate-400">{position}{athlete.libero ? ' L' : ''}</small></button>)}<span aria-hidden="true" className={`${netLineClass} pointer-events-none bg-emerald-400`} /></div>
      </div><div className="rounded-xl border border-slate-800 bg-slate-900 p-2 sm:p-3"><h2 className="mb-2 text-xs font-semibold">Action / Result</h2><div className="grid grid-cols-2 gap-1.5 text-[11px] sm:text-sm"><button onClick={() => action('serve')} className="button">SERVE</button><button onClick={() => action('ace')} className="button green">ACE</button><button onClick={() => action('receive')} className="button col-span-2">RECEIVE</button><button onClick={() => action('dig')} className="button">DIG</button><button onClick={() => action('pass')} className="button">PASS</button><button onClick={() => action('set')} className="button col-span-2">SET</button><button onClick={() => action('attack_attempt')} className="button">ATTACK</button><button onClick={() => action('kill')} className="button green">KILL</button><button onClick={() => action('dug')} className="button col-span-2 amber">DUG</button><button onClick={() => action('block')} className="button col-span-2 amber">{override === 'block' ? `BLOCK: ${blockers.length} SELECTED` : 'BLOCK'}</button><button onClick={() => action('error')} className="button col-span-2 red">ERROR</button><button onClick={() => action('blocked')} className="button col-span-2 amber">BLOCKED</button></div></div></section>
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-2 sm:p-3"><div className="mb-2 flex items-center justify-between"><strong className="text-xs uppercase tracking-[.15em] text-slate-400">Rally tools</strong><div className="flex gap-1 overflow-x-auto">{bench.map((a) => <button key={a.id} aria-label={`Select #${a.jersey} to sub in`} aria-pressed={subIn === a.id} onClick={() => { setSubIn(a.id); setSelectingSubOut(false); }} className={`rounded border px-2 py-1 text-xs ${subIn === a.id ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200' : 'border-slate-700'}`}>#{a.jersey}</button>)}</div></div><div className="grid grid-cols-3 gap-1.5 text-[10px] sm:grid-cols-5 sm:text-xs"><button onClick={() => action('point-for')} className="tool">POINT FOR</button><button onClick={() => action('point-against')} className="tool">POINT AGAINST</button><button onClick={() => action('joust')} className="tool">JOUST</button><button onClick={() => subIn && setSelectingSubOut((active) => !active)} disabled={!subIn} aria-label={selectingSubOut ? 'Cancel substitution' : subIn ? `Sub in #${jerseyFor(subIn)}` : 'Select a bench player first'} className={`tool ${selectingSubOut ? 'amber' : ''}`}>
  {selectingSubOut ? 'PICK PLAYER OUT' : subIn ? `SUB #${jerseyFor(subIn)}` : 'SUB'}
</button><button className="tool">LIBERO</button><button onClick={() => setHistoryOpen(true)} className="tool">CHALLENGE</button><button onClick={() => setMatch((m) => ({ ...m, current: m.current.slice(0, -1) }))} className="tool">UNDO</button><button onClick={() => setHistoryOpen(true)} className="tool">FLAG</button><button onClick={() => { if (confirm('End match now?')) alert('Match marked complete.'); }} className="tool red">END MATCH</button></div></section>
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-2 sm:p-3"><div className="mb-2 flex justify-between"><strong className="text-xs uppercase tracking-[.15em] text-slate-400">Recent rallies</strong><button onClick={() => setHistoryOpen(true)} className="text-xs text-violet-300">VIEW ALL</button></div><div className="max-h-40 space-y-1 overflow-y-auto">{[...match.rallies].reverse().slice(0, 5).map((r) => <button key={r.id} onClick={() => setHistoryOpen(true)} className="block w-full truncate rounded border border-slate-800 bg-slate-950 px-2 py-1 text-left text-xs">R{r.number} {r.scoreAfter.home}-{r.scoreAfter.away} {compact(r.events, jerseyFor)}</button>)}{(statReport?.keepers ?? []).filter((keeper) => !keeper.master).flatMap((keeper) => [...keeper.rallies].reverse().map((rally) => <p key={`${keeper.deviceId}-${rally.number}`} className="truncate rounded border border-sky-900 bg-slate-950 px-2 py-1 text-xs text-sky-100">R{rally.number} · {keeper.label}: {rally.events.map((event) => `${event.athleteId && jerseyFor(event.athleteId) ? `#${jerseyFor(event.athleteId)} ` : ''}${humanEventLabel(event.eventType)}`).join(' → ') || 'Nothing recorded'}</p>))}{!remoteClient && statReport && !(statReport.keepers ?? []).some((keeper) => !keeper.master) && <p className="px-1 text-xs text-slate-400">No phone has joined this game. Put the phone on the same Wi-Fi as this computer, tap SHARE, and scan the join code. Then choose Stat keeping.{shareOrigin ? ` Phone address: ${shareOrigin}` : ''}</p>}</div></section>
    </>}
    {historyOpen && <Drawer title="Rally History" close={() => { setHistoryOpen(false); cancelRallyEdit(); }}>
      <div className="mb-3 flex border-b border-slate-800 pb-3" role="group" aria-label="Filter rallies">
        <button aria-pressed={historyFilter === 'all'} onClick={() => setHistoryFilter('all')} className={`rounded-l border px-3 py-1.5 text-sm ${historyFilter === 'all' ? 'border-sky-500 bg-sky-500/15 text-sky-200' : 'border-slate-700 text-slate-300'}`}>All ({match.rallies.length})</button>
        <button aria-pressed={historyFilter === 'flagged'} onClick={() => setHistoryFilter('flagged')} className={`rounded-r border border-l-0 px-3 py-1.5 text-sm ${historyFilter === 'flagged' ? 'border-amber-500 bg-amber-500/15 text-amber-200' : 'border-slate-700 text-slate-300'}`}>Flagged ({match.rallies.filter((rally) => rally.flagged).length})</button>
      </div>
      {historyRallies.length === 0 && <p className="py-8 text-center text-sm text-slate-400">{historyFilter === 'flagged' ? 'No rallies flagged for review.' : 'No rallies recorded yet.'}</p>}
      {historyRallies.map((rally) => <div key={rally.id} className="mb-2 rounded border border-slate-800 bg-slate-900 p-3 text-sm">
        <strong>R{rally.number} • {rally.scoreBefore.home}-{rally.scoreBefore.away} → {rally.scoreAfter.home}-{rally.scoreAfter.away}</strong>
        {editingRallyId === rally.id ? <div className="mt-3 space-y-2">
          {editedEvents.map((event, index) => <div key={event.id} className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <label className="text-xs text-slate-400">Event {index + 1}<select aria-label={`R${rally.number} event ${index + 1} stat`} value={event.eventType} onChange={(change) => updateEditedEvent(event.id, { eventType: change.target.value })} className="mt-1 block w-full rounded border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-slate-100">{editableEventTypes.map((eventType) => <option key={eventType} value={eventType}>{humanEventLabel(eventType)}</option>)}</select></label>
            <label className="text-xs text-slate-400">Credited player<select aria-label={`R${rally.number} event ${index + 1} player`} value={event.athleteId ?? ''} onChange={(change) => updateEditedEvent(event.id, { athleteId: change.target.value || null })} className="mt-1 block w-full rounded border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-slate-100"><option value="">No player</option>{roster.map((athlete) => <option key={athlete.id} value={athlete.id}>#{athlete.jersey} {athlete.firstName} {athlete.lastName}</option>)}</select></label>
          </div>)}
          <div className="flex gap-2 pt-1"><button onClick={saveRallyEdit} className="rounded border border-emerald-600 px-3 py-1.5 text-xs text-emerald-200">SAVE CHANGES</button><button onClick={cancelRallyEdit} className="rounded border border-slate-700 px-3 py-1.5 text-xs">CANCEL</button></div>
        </div> : <>
          <p className="mt-1 text-slate-300">{compact(rally.events, jerseyFor)}</p>
          <div className="mt-2 flex gap-2"><button onClick={() => beginRallyEdit(rally)} className="rounded border border-sky-700 px-2 py-1 text-xs text-sky-200">EDIT STATS</button><button onClick={() => setMatch((current) => ({ ...current, rallies: current.rallies.map((item) => item.id === rally.id ? { ...item, flagged: !item.flagged } : item) }))} className="rounded border border-amber-600 px-2 py-1 text-xs text-amber-200">{rally.flagged ? 'UNFLAG' : 'FLAG'}</button></div>
        </>}
      </div>)}
    </Drawer>}
    {statsOpen && <Drawer title="Match Stats" close={() => setStatsOpen(false)}><div className="mb-4 rounded border border-slate-800 p-3 text-sm">
      <div className="flex items-center justify-between gap-2"><span>Stat confidence</span><strong>{statReport ? `${Math.round(statReport.confidence * 100)}%` : '—'}</strong></div>
      <p className="mt-1 text-xs text-slate-400">{statReport ? `${statReport.confirmed} confirmed · ${statReport.accepted} accepted` : 'Confidence appears after this device reaches the main computer.'}</p>
      <p className="mt-2 text-xs text-slate-500">Two keepers recording the same touch confirm it. A difference keeps the master label as accepted, weighted by that keeper's past accuracy. Other keepers' extra touches stay here until the master records that rally.</p>
      {device?.role === 'stat' && <button type="button" onClick={() => { const next = { ...device, master: true }; saveDevice(next); setDevice(next); }} className="mt-3 rounded border border-sky-700 px-2 py-1 text-xs text-sky-200">{device.master ? 'This device is the master record' : 'Make this device the master'}</button>}
    </div>
    <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
      <span className="font-semibold text-slate-300">Show:</span>
      {(['all', ...Array.from(new Set([...match.rallies.map((r) => r.set ?? 1), match.set])).sort((a, b) => a - b)] as Array<number | 'all'>).map((setValue) => (
        <button key={setValue} type="button" onClick={() => setStatSet(setValue)}
          aria-pressed={statSet === setValue}
          className={`rounded border px-3 py-2 ${statSet === setValue ? 'border-sky-400 bg-sky-950 text-sky-100' : 'border-slate-700 text-slate-300'}`}>
          {setValue === 'all' ? 'Match Total' : `Set ${setValue}`}
        </button>
      ))}
    </div>
    <p className="mb-2 text-xs text-slate-400">Tap any column heading to sort. Tap again to reverse the order. Statistics reflect completed rallies in the selected set(s). Legacy rallies without a set number are assigned to Set 1.</p>
    <div className="max-h-[65vh] overflow-auto rounded border border-slate-700" role="region" aria-label="Sortable match player statistics" tabIndex={0}>
      <table className="w-full min-w-[1080px] border-collapse text-right text-xs tabular-nums">
        <thead className="sticky top-0 z-10 bg-slate-900 text-slate-200"><tr>
          {([
            ['jersey', '#'], ['name', 'Player'], ['kills', 'K'], ['attackAttempts', 'TA'], ['attackErrors', 'AE'], ['hittingPercentage', 'HIT%'],
            ['assists', 'AST'], ['digs', 'DIG'], ['serveAttempts', 'SA'], ['aces', 'ACE'], ['serveErrors', 'SE'], ['serveInPercentage', 'IN%'],
            ['receptionAttempts', 'REC'], ['receptionErrors', 'RE'], ['averageReceptionRating', 'REC AVG'], ['soloBlocks', 'BS'], ['blockAssists', 'BA'], ['blockErrors', 'BE'],
          ] as const).map(([key, label]) => <th key={key} scope="col" className={`whitespace-nowrap border-b border-slate-700 px-2 py-3 ${key === 'name' ? 'text-left' : ''}`}>
            <button type="button" className="w-full whitespace-nowrap text-inherit hover:text-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400" aria-label={`Sort by ${label}`} aria-sort={undefined} onClick={() => setStatSort((old) => ({ key, direction: old.key === key && old.direction === 'desc' ? 'asc' : 'desc' }))}>
              {label}{statSort.key === key ? (statSort.direction === 'desc' ? ' ↓' : ' ↑') : ' ↕'}
            </button>
          </th>)}
        </tr></thead>
        <tbody>
          {roster.map((a) => {
            const stats = calculatePlayerStats(matchStatEvents, a.id);
            const own = matchStatEvents.filter((e) => e.athleteId === a.id);
            const count = (type: string) => own.filter((e) => e.eventType === type).length;
            return { id: a.id, jersey: a.jersey, name: `${a.firstName} ${a.lastName}`, ...stats, soloBlocks: count('solo_block'), blockAssists: count('block_assist'), blockErrors: count('block_error') };
          }).sort((a, b) => {
            const key = statSort.key as keyof typeof a;
            const av = a[key], bv = b[key];
            const comparison = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), undefined, { numeric: true });
            return (statSort.direction === 'asc' ? 1 : -1) * comparison || a.jersey - b.jersey;
          }).map((row, index) => <tr key={row.id} className={index % 2 ? 'bg-slate-900/60' : 'bg-slate-950/60'}>
            <td className="border-b border-slate-800 px-2 py-2">{row.jersey}</td>
            <td className="whitespace-nowrap border-b border-slate-800 px-2 py-2 text-left font-medium">{row.name}</td>
            <td className="px-2 py-2">{row.kills}</td><td className="px-2 py-2">{row.attackAttempts}</td><td className="px-2 py-2">{row.attackErrors}</td><td className="px-2 py-2">{row.hittingPercentage.toFixed(3)}</td>
            <td className="px-2 py-2">{row.assists}</td><td className="px-2 py-2">{row.digs}</td><td className="px-2 py-2">{row.serveAttempts}</td><td className="px-2 py-2">{row.aces}</td><td className="px-2 py-2">{row.serveErrors}</td><td className="px-2 py-2">{row.serveInPercentage.toFixed(1)}%</td>
            <td className="px-2 py-2">{row.receptionAttempts}</td><td className="px-2 py-2">{row.receptionErrors}</td><td className="px-2 py-2">{row.averageReceptionRating.toFixed(2)}</td>
            <td className="px-2 py-2">{row.soloBlocks}</td><td className="px-2 py-2">{row.blockAssists}</td><td className="px-2 py-2">{row.blockErrors}</td>
          </tr>)}
          {(() => {
            const totals = roster.map((a) => calculatePlayerStats(matchStatEvents, a.id));
            const sum = (key: 'kills' | 'attackAttempts' | 'attackErrors' | 'assists' | 'digs' | 'serveAttempts' | 'aces' | 'serveErrors' | 'receptionAttempts' | 'receptionErrors') => totals.reduce((acc, s) => acc + s[key], 0);
            const ownEvents = matchStatEvents.filter((e) => e.team === 'home');
            const count = (type: string) => ownEvents.filter((e) => e.eventType === type).length;
            const attacks = sum('attackAttempts'), serves = sum('serveAttempts'), receptions = sum('receptionAttempts');
            const ratingSum = ownEvents.filter((e) => e.eventType === 'reception_attempt').reduce((acc, e) => acc + (('rating' in e && typeof e.rating === 'number') ? e.rating : 0), 0);
            return <tr className="sticky bottom-0 border-t-2 border-sky-600 bg-slate-800 font-bold text-sky-100">
              <td className="px-2 py-3">—</td><td className="whitespace-nowrap px-2 py-3 text-left">TEAM TOTAL</td>
              <td>{sum('kills')}</td><td>{attacks}</td><td>{sum('attackErrors')}</td><td>{attacks ? ((sum('kills') - sum('attackErrors')) / attacks).toFixed(3) : '0.000'}</td>
              <td>{sum('assists')}</td><td>{sum('digs')}</td><td>{serves}</td><td>{sum('aces')}</td><td>{sum('serveErrors')}</td>
              <td>{serves ? ((serves - sum('serveErrors')) / serves * 100).toFixed(1) : '0.0'}%</td>
              <td>{receptions}</td><td>{sum('receptionErrors')}</td><td>{receptions ? (ratingSum / receptions).toFixed(2) : '0.00'}</td>
              <td>{count('solo_block')}</td><td>{count('block_assist')}</td><td>{count('block_error')}</td>
            </tr>;
          })()}
        </tbody>
      </table>
    </div>
    <p className="mt-2 text-xs text-slate-500">K kills · TA attack attempts · AE attack errors · HIT% hitting percentage · AST assists · DIG digs · SA serve attempts · SE service errors · BS solo blocks · BA block assists · BE block errors. Horizontal scrolling is confined to the table on narrow screens.</p>
    </Drawer>}
    {matchesOpen && <Drawer title="Games" close={() => setMatchesOpen(false)}><div className="space-y-2"><button className="block w-full rounded border border-sky-700 bg-slate-900 p-3 text-left text-sm" onClick={() => setMatchesOpen(false)}><strong>{match.team} vs {match.opponent}</strong><p className="mt-1 text-xs text-slate-400">{match.seasonName} · {match.numberOfSets} sets · {match.scoringType} to {match.pointsToWin} · Current game</p><p className="mt-1 text-xs text-slate-400">Court starters: {match.startingLineup.map((athlete) => `#${athlete.jersey} ${athlete.firstName} ${athlete.lastName}`).join(', ') || 'No lineup snapshot'}</p><p className="mt-1 text-xs text-slate-400">Libero(s): {match.liberos.map((athlete) => `#${athlete.jersey} ${athlete.firstName} ${athlete.lastName}`).join(', ') || 'None recorded'}</p></button>{archivedMatches.map((archivedMatch) => <button key={archivedMatch.id} className="block w-full rounded border border-slate-800 bg-slate-900 p-3 text-left text-sm" onClick={() => openArchivedMatch(archivedMatch)}><strong>{archivedMatch.team} vs {archivedMatch.opponent}</strong><p className="mt-1 text-xs text-slate-400">{archivedMatch.seasonName} · {archivedMatch.numberOfSets} sets · {archivedMatch.scoringType} to {archivedMatch.pointsToWin} · {archivedMatch.score.home}-{archivedMatch.score.away}</p><p className="mt-1 text-xs text-slate-400">Court starters: {archivedMatch.startingLineup.map((athlete) => `#${athlete.jersey} ${athlete.firstName} ${athlete.lastName}`).join(', ') || 'No lineup snapshot'}</p><p className="mt-1 text-xs text-slate-400">Libero(s): {archivedMatch.liberos.map((athlete) => `#${athlete.jersey} ${athlete.firstName} ${athlete.lastName}`).join(', ') || 'None recorded'}</p></button>)}</div></Drawer>}
    <NewMatchDialog key={liberoPlayers.map((athlete) => `${athlete.id}:${athlete.positions.join(',')}`).join('|')} open={newMatchOpen} seasonName={selectedSeason?.name ?? ''} starterCount={selectedSeason?.starters.length ?? 0} liberos={liberoPlayers} canCreate={team.level !== 'grade' || !!team.grade} onClose={() => setNewMatchOpen(false)} onCreate={createMatch} />
    {match.shareToken && <MatchShareDialog key={match.id} open={shareDialogOpen} matchId={match.id} token={match.shareToken} defaultOrigin={shareOrigin} cameras={match.cameras} syncStatus={shareSyncStatus?.matchId === match.id ? shareSyncStatus.status : 'pending'} onClose={() => setShareDialogOpen(false)} />}
    <HotspotSetup open={hotspotOpen} onClose={() => setHotspotOpen(false)} />
  </div><style jsx>{`.button,.tool{border:1px solid #475569;background:#020617;border-radius:6px;padding:.45rem;color:#e2e8f0;min-height:32px}.green{border-color:#10b981;background:#064e3b33}.amber{border-color:#f59e0b;background:#78350f22}.red{border-color:#ef4444;background:#7f1d1d33}`}</style></main>;
}
function Drawer({ title, close, children }: { title: string; close: () => void; children: React.ReactNode }) { return <div className="fixed inset-0 z-50 flex justify-end bg-black/60"><aside className="h-full w-full max-w-xl overflow-y-auto border-l border-slate-800 bg-slate-950 p-4"><div className="mb-4 flex justify-between"><h2 className="text-lg font-semibold">{title}</h2><button onClick={close} className="rounded border border-slate-700 px-2 py-1 text-sm">Close</button></div>{children}</aside></div>; }
