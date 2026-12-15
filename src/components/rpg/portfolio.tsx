import { Suspense, lazy, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronRight,
  Compass,
  FileText,
  Github,
  Linkedin,
  Mail,
  Map,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/rpg/ui/button';
import {
  findPath,
  getProfile,
  getRooms,
  type Artifact,
  type Book,
  type Point,
  type Room,
  type RoomId,
} from '@/lib/portfolio-data';
import {
  MAP_ENTRANCE,
  MAP_HEIGHT,
  MAP_WIDTH,
  moveBy,
  planRoute,
  ROOM_BOUNDS,
  ROOM_STAND,
  roomAt,
  sampleRoute,
  type PlanRoomId,
} from '@/lib/castle-plan';
import { Crest, Hero, ObjectArt } from './art';
import { CastleView, type CastleMode } from './castle3d/castle-view';
import { RoomScene } from './room-scene';
import { CastleMap } from './map/castle-map';
import { ShelfView } from './shelf-view';
import { ThemeToggle } from './theme-toggle';
import { LangToggle } from './lang-toggle';
import { LangProvider, useLang } from '@/hooks/use-lang';
import { ExplorerAchievement, hasSeenAchievement, markAchievementSeen } from './explorer-achievement';
import { TypewriterDescription } from './typewriter-description';
import { Popup } from './popup';
import { Messenger } from './messenger';
import { TechSearch } from './arsenal/tech-search';
import { fixtureInReach, isRoomWalkable, roomEntrance, roomGrid, roomLayouts } from '@/lib/room-layouts';
import { useGithubBooks } from '@/hooks/use-github-books';
import { parseHash, formatHash } from '@/lib/deep-link';
import { canUse3D } from '@/lib/webgl';
import { scrollToTop, useScrollReveal, useScrolledPast, useTiltCards } from './motion/pointer';
import { RoomsMenu } from './motion/rooms-menu';
import { TravelDock } from './travel-dock';
import { ResumeViewer, type ResumeLang } from './resume-viewer';
import { TechIcon, techColor } from './tech-icon';

const LazyTechSphere = lazy(() => import('./tech-sphere/tech-sphere'));

type Screen = 'castle' | 'map' | 'room' | 'simple';
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const mapPoint = (point: Point) => ({
  left: `${(point.x / MAP_WIDTH) * 100}%`,
  top: `${(point.y / MAP_HEIGHT) * 100}%`,
});
/** Centre of a room on the map, as a CSS transform-origin, so the zoom dives into that room. */
const zoomOrigin = (id: RoomId) => {
  const [x, y, w, h] = ROOM_BOUNDS[id];
  return `${((x + w / 2) / MAP_WIDTH) * 100}% ${((y + h / 2) / MAP_HEIGHT) * 100}%`;
};
const roomBox = (id: RoomId) => {
  const [x, y, w, h] = ROOM_BOUNDS[id];
  return {
    left: `${(x / MAP_WIDTH) * 100}%`,
    top: `${(y / MAP_HEIGHT) * 100}%`,
    width: `${(w / MAP_WIDTH) * 100}%`,
    height: `${(h / MAP_HEIGHT) * 100}%`,
  };
};


export default function Portfolio() {
  return (
    <LangProvider>
      <PortfolioInner />
    </LangProvider>
  );
}

function PortfolioInner() {
  const { t, lang } = useLang();
  const rooms = getRooms(lang);
  const profile = getProfile(lang);
  const planNames: Record<PlanRoomId, string> = {
    ...(Object.fromEntries(rooms.map((r) => [r.id, r.name])) as Record<RoomId, string>),
    H: lang === 'en' ? 'Entrance' : 'Entrada',
  };

  // ── deep-link: resolve initial screen/room from hash ──────────────────────
  const initialTarget = parseHash(window.location.hash);
  const initialRoomId: RoomId =
    initialTarget?.kind === 'room' ? initialTarget.id : rooms[0].id;
  const initialScreen: Screen =
    initialTarget?.kind === 'room'
      ? 'room'
      : initialTarget?.kind === 'simple'
        ? 'simple'
        : 'castle';

  const [screen, setScreen] = useState<Screen>(initialScreen);
  // Store only the id: the Room object is derived from the current language,
  // so names/descriptions never go stale after a language switch or deep link.
  const [roomId, setRoomId] = useState<RoomId>(initialRoomId);
  const room = rooms.find((r) => r.id === roomId) ?? rooms[0];
  const setRoom = (next: Room) => setRoomId(next.id);
  const [visited, setVisited] = useState<string[]>(
    initialTarget?.kind === 'room' ? [initialTarget.id] : [],
  );
  const [position, setPosition] = useState<Point>(MAP_ENTRANCE);
  const [roomPosition, setRoomPosition] = useState<Point>(roomEntrance);
  const [selected, setSelected] = useState<Artifact | null>(null);
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [book, setBook] = useState<Book | null>(null);
  const [busy, setBusy] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  );
  const [webgl3d] = useState(canUse3D);
  const [castleMode, setCastleMode] = useState<CastleMode>('image');
  const [announcement, setAnnouncement] = useState('');
  const [mapPath, setMapPath] = useState<Point[]>([]);
  const [mapTarget, setMapTarget] = useState<string | null>(null);
  const [focusRoom, setFocusRoom] = useState<RoomId | null>(null);
  const [showAchievement, setShowAchievement] = useState(false);
  // Short walk cycle for keyboard steps, which don't go through a busy walk.
  const [stepping, setStepping] = useState(false);
  const [resumeLang, setResumeLang] = useState<ResumeLang | null>(null);
  const stepTimer = useRef<number | undefined>(undefined);
  const operation = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const directory = useTiltCards<HTMLElement>();
  const headerScrolled = useScrolledPast(24);
  const showBackToTop = useScrolledPast(640);
  useScrollReveal(screen);
  const { books: githubBooks, status: githubBooksStatus, user: githubUser } = useGithubBooks();

  function markVisited(id: RoomId) {
    setVisited((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      if (next.length === rooms.length && !hasSeenAchievement()) {
        markAchievementSeen();
        setShowAchievement(true);
      }
      return next;
    });
  }
  const closeAchievement = useCallback(() => setShowAchievement(false), []);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    query.addEventListener('change', update);
    return () => {
      query.removeEventListener('change', update);
      // eslint-disable-next-line react-hooks/exhaustive-deps
      operation.current++;
    };
  }, []);
  useEffect(() => {
    if (screen !== 'castle') heading.current?.focus();
  }, [screen]);

  function closePopup() {
    setSelected(null);
    setSelectedTech(null);
    setBook(null);
  }

  function changeScreen(next: Screen) {
    operation.current++;
    setBook(null);
    setSelected(null);
    setBusy(false);
    setTransitioning(false);
    setMapPath([]);
    setMapTarget(null);
    setScreen(next);
    const hash =
      next === 'simple' ? formatHash({ kind: 'simple' }) : '';
    history.replaceState(null, '', window.location.pathname + hash);
  }
  async function enterCastle() {
    if (busy) return;
    const token = ++operation.current;
    setBusy(true);
    setTransitioning(true);
    if (!reducedMotion) await pause(castleMode === '3d' ? 3100 : 750);
    if (token !== operation.current) return;
    setPosition(MAP_ENTRANCE);
    setScreen('map');
    setTransitioning(false);
    setBusy(false);
  }
  async function pickObject(
    artifact: Artifact,
    index: number,
    currentRoom = room,
  ) {
    const token = ++operation.current;
    const fixture = roomLayouts[currentRoom.id].find((f) => f.object === index);
    if (!fixture?.approach) return;
    const start = screen === 'room' && currentRoom.id === room.id ? roomPosition : roomEntrance;
    const path = findPath(start, fixture.approach, roomGrid(currentRoom.id));
    if (!path.length) {
      setAnnouncement(t.noPathToObject);
      return;
    }
    setBusy(true);
    setSelected(null);
    setSelectedTech(null);
    setBook(null);
    for (const tile of reducedMotion ? [fixture.approach] : path.slice(1)) {
      if (!reducedMotion) await pause(100);
      if (token !== operation.current) return;
      setRoomPosition(tile);
    }
    if (!reducedMotion) await pause(140);
    if (token !== operation.current) return;
    setSelected(artifact);
    setSelectedTech(
      artifact.art === 'orb' ? profile.technologies[0]?.name ?? null : null,
    );
    setBusy(false);
    setAnnouncement(artifact.title);
  }
  async function goToRoom(destination: Room, from: Point = position, delay = 0) {
    const route = planRoute(from, ROOM_STAND[destination.id]);
    if (!route.length) {
      setAnnouncement(t.noPathToRoom);
      return;
    }
    const steps = sampleRoute(route, 22);
    const token = ++operation.current;
    setBusy(true);
    setTransitioning(false);
    setMapTarget(destination.id);
    setMapPath(steps);
    setAnnouncement(t.headingTo(destination.name));
    // Let the map settle in before the walk starts when arriving from a room.
    if (delay && !reducedMotion) await pause(delay);
    if (token !== operation.current) return;
    for (const point of reducedMotion ? steps.slice(-1) : steps) {
      if (!reducedMotion) await pause(80);
      if (token !== operation.current) return;
      setPosition(point);
      setMapPath((prev) => prev.slice(1));
    }
    setTransitioning(true);
    if (!reducedMotion) await pause(350);
    if (token !== operation.current) return;
    setRoom(destination);
    setSelected(null);
    setBook(null);
    setRoomPosition(roomEntrance);
    setScreen('room');
    setTransitioning(false);
    setBusy(false);
    setMapPath([]);
    setMapTarget(null);
    markVisited(destination.id);
    setAnnouncement(destination.name);
    history.replaceState(null, '', window.location.pathname + formatHash({ kind: 'room', id: destination.id }));
    if (destination.id === 'T') void pickObject(destination.objects[0], 0, destination);
  }

  // Simple mode reads like a CV: story, skills, experiments, education, extras.
  const simpleOrder = [rooms[1], rooms[3], rooms[4], rooms[0], rooms[2]];
  // WebGL support never changes during a visit; only the motion preference can.
  const sphereAvailable = !reducedMotion && webgl3d;
  const techItems = profile.technologies.map((tech) => ({
    name: tech.name,
    category: tech.category,
    level: tech.years ?? 1,
    years: tech.years ?? 1,
  }));

  const activeTech =
    selected?.art === 'orb'
      ? profile.technologies.find((tech) => tech.name === selectedTech) ?? profile.technologies[0] ?? null
      : null;

  const matchingGithubRepos = activeTech
    ? githubBooks.filter((book) => {
        const normalizedTitle = (book.subtitle ?? '').trim().toLocaleLowerCase();
        const normalizedTech = activeTech.name.trim().toLocaleLowerCase();
        return normalizedTitle === normalizedTech || normalizedTitle.includes(normalizedTech) || normalizedTech.includes(normalizedTitle);
      })
    : [];

  /** Brings the game stage back into view when the visitor has scrolled past it. */
  function revealStage() {
    requestAnimationFrame(() => {
      const stage = document.querySelector<HTMLElement>('.game-hud');
      if (stage && stage.getBoundingClientRect().top < 0)
        stage.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  }

  /** Back to the map, with the hero standing at the door of the room he left. */
  function returnToMap() {
    const from = screen === 'room' ? ROOM_STAND[room.id] : position;
    changeScreen('map');
    setPosition(from);
    revealStage();
  }

  /** Quick travel: from a room, return to the map and walk to the chosen room. */
  function travelTo(id: RoomId) {
    const destination = rooms.find((r) => r.id === id);
    if (!destination) return;
    if (screen === 'room' && room.id === id) return;
    if (screen === 'map') {
      revealStage();
      void goToRoom(destination);
      return;
    }
    const from = screen === 'room' ? ROOM_STAND[room.id] : MAP_ENTRANCE;
    changeScreen('map');
    setPosition(from);
    revealStage();
    void goToRoom(destination, from, 420);
  }

  /** Opens a room directly (deep link, back/forward or the castle directory). */
  function jumpToRoom(id: RoomId) {
    operation.current++;
    setRoomId(id);
    setRoomPosition(roomEntrance);
    setSelected(null);
    setBook(null);
    setBusy(false);
    setTransitioning(false);
    setMapPath([]);
    setMapTarget(null);
    setScreen('room');
    markVisited(id);
    history.replaceState(null, '', window.location.pathname + formatHash({ kind: 'room', id }));
  }

  // hashchange: navigate when user edits the URL bar or uses back/forward
  useEffect(() => {
    function onHashChange() {
      const target = parseHash(window.location.hash);
      if (!target) return;
      if (target.kind === 'castle') { changeScreen('castle'); return; }
      if (target.kind === 'simple') { changeScreen('simple'); return; }
      jumpToRoom(target.id);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nearFixture = screen === 'room' && !busy ? fixtureInReach(room.id, roomPosition) : undefined;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (selected) {
          event.preventDefault();
          event.stopPropagation();
          closePopup();
          return;
        }
        if (screen === 'room') returnToMap();
        else if (screen === 'map') changeScreen('castle');
        return;
      }
      if (screen !== 'map' && screen !== 'room') return;
      if (selected || resumeLang || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return;
      // Only steer the hero while the stage is on screen; otherwise keys scroll the page.
      const stage = document.querySelector('.map-stage, .room-world')?.getBoundingClientRect();
      if (!stage || stage.bottom < 0 || stage.top > window.innerHeight) return;

      const direction: Record<string, Point> = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },
        w: { x: 0, y: -1 },
        s: { x: 0, y: 1 },
        a: { x: -1, y: 0 },
        d: { x: 1, y: 0 },
      };
      const delta = direction[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (delta) {
        event.preventDefault();
        if (screen === 'map') {
          if (busy) return;
          setPosition(moveBy(position, delta.x * 10, delta.y * 10));
        } else {
          const next = { x: roomPosition.x + delta.x, y: roomPosition.y + delta.y };
          if (!isRoomWalkable(room.id, next)) return;
          if (busy) {
            // a key press takes over from a click-to-walk in progress
            operation.current++;
            setBusy(false);
          }
          setRoomPosition(next);
        }
        setStepping(true);
        window.clearTimeout(stepTimer.current);
        stepTimer.current = window.setTimeout(() => setStepping(false), 220);
        return;
      }
      if (event.key !== 'Enter' || target?.closest('button, a')) return;
      if (screen === 'map') {
        if (busy) return;
        const here = roomAt(position);
        const destination = rooms.find((r) => r.id === here);
        if (destination) void goToRoom(destination);
        return;
      }
      if (nearFixture?.object !== undefined) {
        event.preventDefault();
        void pickObject(room.objects[nearFixture.object], nearFixture.object, room);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  useEffect(() => () => window.clearTimeout(stepTimer.current), []);

  return (
    <div
      className={`portfolio-shell${screen === 'map' || screen === 'room' ? ' has-travel-dock' : ''}${selected ? ' has-popup' : ''}`}
    >
      <header className={`site-header${headerScrolled ? ' is-scrolled' : ''}`}>
        <a href="/" className="brand" aria-label={t.homeLabel}>
          <Crest />
          <span>
            HENRIQUE<span className="brand-sub">{t.brandSub}</span>
          </span>
        </a>
        <div className="header-actions">
          <RoomsMenu
            label={t.roomsMenu}
            items={(screen === 'simple' ? simpleOrder : rooms).map((r) => ({
              id: r.id,
              name: r.name,
              category: r.category,
              art: r.objects[0].art,
            }))}
            onSelect={(id) => {
              if (screen === 'simple') {
                document
                  .getElementById(`simple-${id}`)
                  ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
              } else if (screen === 'castle') {
                jumpToRoom(id as RoomId);
              } else {
                travelTo(id as RoomId);
              }
            }}
          />
          <LangToggle />
          <ThemeToggle />
          <span className="availability">
            <span />
            {t.openToAdventures}
          </span>
          <Button
            variant="parchment"
            onClick={() => changeScreen(screen === 'simple' ? 'castle' : 'simple')}
          >
            {screen === 'simple' ? (
              <>
                <Compass />
                {t.backToGame}
              </>
            ) : (
              <>
                {t.skipGame}
                <ArrowRight />
              </>
            )}
          </Button>
        </div>
      </header>

      <main>
        {screen === 'castle' && (
          <section className="castle-screen">
            <div className="intro">
              <span className="eyebrow">
                <span /> {t.eyebrowCastle} <span />
              </span>
              <h1>
                Henrique Santos <span>de Souza</span>
              </h1>
              <p className="intro-role">
                <strong>{t.heroRole}</strong>
                <span aria-hidden="true">·</span>
                <span className="intro-location">
                  <MapPin size={15} aria-hidden="true" /> {t.heroLocation}
                </span>
              </p>
              <p className="intro-summary">{t.heroSummary}</p>
              <div className="intro-actions">
                <Button
                  variant="pixel"
                  className="magnetic"
                  onClick={() => {
                    changeScreen('simple');
                    requestAnimationFrame(() =>
                      document
                        .getElementById('simple-B')
                        ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' }),
                    );
                  }}
                >
                  {t.viewProjects} <ArrowRight />
                </Button>
                {(lang === 'en' ? profile.cv.en : profile.cv.pt) ? (
                  <button type="button" className="intro-link" onClick={() => setResumeLang(lang === 'en' ? 'en' : 'pt')}>
                    <FileText size={16} aria-hidden="true" /> {t.resume}
                  </button>
                ) : null}
                <span className="intro-socials">
                  <a href={`https://github.com/${profile.github}`} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">
                    <Github size={18} />
                  </a>
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">
                    <Linkedin size={18} />
                  </a>
                  <a href={`mailto:${profile.email}`} aria-label={t.emailMe} title={t.emailMe}>
                    <Mail size={18} />
                  </a>
                </span>
              </div>
            </div>
            <div className="castle-world">
              <CastleView reducedMotion={reducedMotion} entering={transitioning} onEnter={() => void enterCastle()} onModeChange={setCastleMode}/>
              <div className="corner corner-tl" />
              <div className="corner corner-tr" />
              <div className="corner corner-bl" />
              <div className="corner corner-br" />
            </div>
            <div className="world-caption">
              <span>
                <Compass size={16} /> {t.fiveRooms}
              </span>
              <span>{t.devExplorer}</span>
            </div>
            <section className="room-directory" aria-label={t.fiveRoomsLabel} ref={directory}>
              {rooms.map((r, i) => (
                <a
                  className={`directory-item room-${r.id}`}
                  data-tilt
                  key={r.id}
                  href={formatHash({ kind: 'room', id: r.id })}
                  style={{ '--i': i } as CSSProperties}
                  onClick={(event) => {
                    event.preventDefault();
                    jumpToRoom(r.id);
                  }}
                >
                  <ObjectArt kind={r.objects[0].art} />
                  <div>
                    <span className="directory-number">
                      0{i + 1} / {r.category}
                    </span>
                    <h2>{r.name}</h2>
                  </div>
                </a>
              ))}
            </section>
          </section>
        )}

        {(screen === 'map' || screen === 'room') && (
          <section className="adventure-screen">
            <div className="game-heading">
              <div>
                <span className="eyebrow">{t.eyebrowJourney}</span>
                <h1 ref={heading} tabIndex={-1}>
                  {screen === 'map' ? t.insideCastle : room.name}
                </h1>
                <p>
                  {screen === 'map' ? t.castleDesc : room.subtitle}
                </p>
              </div>
              <Button
                variant="parchment"
                onClick={() => (screen === 'room' ? returnToMap() : changeScreen('castle'))}
              >
                <ArrowLeft />
                {screen === 'room' ? t.backToMap : t.leaveCastle}
              </Button>
            </div>
            <div className="game-hud">
              <span>
                <Map size={16} /> {t.castle} <ChevronRight size={14} />
                {screen === 'map' ? t.map : room.name.toUpperCase()}
              </span>
              <div className="hud-progress" aria-label={t.roomsVisited(visited.length)} role="img">
                {rooms.map((r) => (
                  <span key={r.id} className={visited.includes(r.id) ? 'is-found' : ''} />
                ))}
                <span className="hud-progress-count">
                  {visited.length}/{rooms.length}
                </span>
              </div>
            </div>
            {screen === 'map' ? (
              <div className="map-layout screen-enter">
                <div className="map-stage">
                <div
                  className={`map-world ${transitioning ? 'map-zoom' : ''}`}
                  style={mapTarget ? ({ '--zoom-origin': zoomOrigin(mapTarget as RoomId) } as CSSProperties) : undefined}
                >
                  <CastleMap
                    names={planNames}
                    mapCaption={t.mapCaption}
                    activeRoom={rooms.find((r) => r.id === mapTarget)?.id ?? null}
                    focusRoom={focusRoom}
                    visited={visited}
                    onSelectRoom={(id) => {
                      const target = rooms.find((r) => r.id === id);
                      if (target && !busy) void goToRoom(target);
                    }}
                  />
                  <svg
                    className="map-route"
                    viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                    aria-hidden="true"
                  >
                    {mapPath
                      .filter((_, i) => i % 2 === 0)
                      .map((p) => (
                        <circle
                          key={`${p.x}-${p.y}`}
                          cx={p.x}
                          cy={p.y}
                          r="2.6"
                          className="fill-gold stroke-ink"
                          strokeWidth="1"
                        />
                      ))}
                  </svg>
                  {rooms.map((r) => (
                    <button
                      type="button"
                      key={r.id}
                      aria-label={r.name}
                      aria-pressed={mapTarget === r.id}
                      className="map-room-hit"
                      style={roomBox(r.id)}
                      onFocus={() => setFocusRoom(r.id)}
                      onBlur={() => setFocusRoom(null)}
                      onClick={() => void goToRoom(r)}
                    >
                      <span className="sr-only">{r.name}</span>
                    </button>
                  ))}
                  <div className="map-hero" style={mapPoint(position)}>
                    <Hero walking={(busy && !transitioning) || stepping} />
                  </div>
                </div>
                </div>
                <aside className="exploration-log">
                  <span className="eyebrow">
                    <Compass size={15} /> {t.yourMap}
                  </span>
                  <h2>
                    {t.explorationDiary.split('\n').map((line, i) => (
                      <span key={i}>{i > 0 && ' '}{line}{i === 0 && <br />}</span>
                    ))}
                  </h2>
                  <div className="exploration-progress">
                    <span>{t.roomsDiscovered}</span>
                    <strong>
                      {visited.length}
                      <span> / 5</span>
                    </strong>
                    <div
                      className="exploration-progressbar"
                      role="progressbar"
                      aria-label={t.explorationProgress}
                      aria-valuemin={0}
                      aria-valuemax={5}
                      aria-valuenow={visited.length}
                    >
                      <span style={{ width: `${(visited.length / 5) * 100}%` }} />
                    </div>
                  </div>
                  <ul>
                    {rooms.map((r) => (
                      <li key={r.id} className={visited.includes(r.id) ? 'discovered' : ''}>
                        <button
                          type="button"
                          className="log-travel"
                          aria-current={mapTarget === r.id || undefined}
                          onClick={() => travelTo(r.id)}
                        >
                          <span className="log-mark">
                            {visited.includes(r.id) ? <Check size={12} /> : '◇'}
                          </span>
                          <div>
                            <strong>{r.name}</strong>
                            <span>{r.category}</span>
                          </div>
                          <ChevronRight className="log-go" size={16} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="journal-end">
                    <Sparkles size={17} />
                    <span>
                      {visited.length === rooms.length
                        ? t.allPathsFound
                        : t.eachRoomHolds}
                    </span>
                  </div>
                </aside>
              </div>
            ) : (
              <>
                <div
                  key={room.id}
                  className="room-scene-zoom room-enter"
                  style={{
                    transition: reducedMotion ? 'none' : 'transform 450ms ease-in-out',
                    transform: selected?.art === 'orb' ? `scale(${reducedMotion ? 1 : 1.35})` : 'scale(1)',
                    transformOrigin: '50% 48%',
                  }}
                >
                  <RoomScene
                    room={room}
                    position={roomPosition}
                    selected={selected}
                    walking={busy || stepping}
                    reducedMotion={reducedMotion}
                    nearObject={nearFixture?.object ?? null}
                    onPick={(obj, i) => void pickObject(obj, i, room)}
                  />
                </div>
                {selected && (
                  <Popup
                    title={selected.art === 'letter' ? selected.name : selected.books || selected.art === 'books' ? `${t.shelfPrefix} ${selected.name}` : selected.title}
                    onClose={closePopup}
                    width={selected.art === 'letter' ? 480 : selected.art === 'orb' ? (sphereAvailable ? 720 : 520) : selected.books || selected.art === 'books' ? 760 : 560}
                    footer={
                      selected.art === 'books' ? (
                        <span>
                          {t.autoUpdatedGitHub}{' '}
                          <a href={`https://github.com/${profile.github}`} target="_blank" rel="noopener noreferrer">
                            {t.profile}
                          </a>
                        </span>
                      ) : undefined
                    }
                  >
                    {selected.art === 'letter' ? (
                      <Messenger profile={profile} />
                    ) : selected.books || selected.art === 'books' ? (
                      <ShelfView
                        artifact={selected}
                        book={book}
                        onBook={setBook}
                        onClose={closePopup}
                        showClose={false}
                        books={selected.art === 'books' ? githubBooks : selected.books ?? []}
                        status={selected.art === 'books' ? githubBooksStatus : 'ready'}
                        githubUser={selected.art === 'books' ? githubUser : undefined}
                        roomName={room.name}
                      />
                    ) : selected.art === 'scroll' && room.id === 'T' ? (
                      <div className="popup-detail-content">
                        <span className="eyebrow">
                          {room.name} / {selected.name}
                        </span>
                        <h3>{selected.title}</h3>
                        <TypewriterDescription text={selected.description} reducedMotion={reducedMotion} />
                        <div className="tags">
                          {selected.tags.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </div>
                        {(profile.cv.pt || profile.cv.en) && (
                          <div className="book-actions" style={{ marginTop: 16 }}>
                            {profile.cv.pt ? (
                              <button type="button" className="book-link" onClick={() => setResumeLang('pt')}>
                                {t.openCvPt}
                              </button>
                            ) : null}
                            {profile.cv.en ? (
                              <button type="button" className="book-link" onClick={() => setResumeLang('en')}>
                                {t.openCvEn}
                              </button>
                            ) : null}
                          </div>
                        )}
                      </div>
                    ) : selected.art === 'orb' ? (
                      <div className={`tech-sphere-popup${sphereAvailable ? '' : ' is-list-only'}`}>
                        {sphereAvailable && (
                          <div className="tech-sphere-column">
                            <Suspense fallback={<div className="tech-sphere-loading" aria-hidden="true" />}>
                              <LazyTechSphere
                                items={techItems}
                                selectedName={selectedTech ?? undefined}
                                reducedMotion={reducedMotion}
                                onSelect={(name) => {
                                  setSelectedTech(name);
                                  setAnnouncement(t.techSelected(name));
                                }}
                              />
                            </Suspense>
                          </div>
                        )}
                        <div className="tech-sphere-column tech-sphere-sidebar">
                          <TechSearch
                            items={techItems}
                            selectedName={selectedTech ?? undefined}
                            onSelect={(name) => {
                              setSelectedTech(name);
                              setAnnouncement(t.techSelected(name));
                            }}
                          />
                          {activeTech ? (
                            <div className="tech-sphere-detail">
                              <h3 className="tech-detail-title">
                                <TechIcon name={activeTech.name} size={36} />
                                {activeTech.name}
                              </h3>
                              <dl>
                                <div>
                                  <dt>{t.level}</dt>
                                  <dd>{t.yearsUnit(Math.max(1, Math.round(activeTech.years ?? 1)))}</dd>
                                </div>
                                <div>
                                  <dt>{t.category}</dt>
                                  <dd>{t.techCategories[activeTech.category]}</dd>
                                </div>
                                <div>
                                  <dt>{t.years}</dt>
                                  <dd>{activeTech.years ?? 1}</dd>
                                </div>
                              </dl>
                              {matchingGithubRepos.length > 0 ? (
                                <div className="tech-sphere-repos">
                                  <h4>{t.repositories}</h4>
                                  <ul>
                                    {matchingGithubRepos.map((repo) => (
                                      <li key={repo.url ?? repo.title}>
                                        <a href={repo.url ?? '#'} target="_blank" rel="noreferrer noopener">
                                          {repo.title}
                                        </a>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              ) : (
                                <p className="tech-sphere-empty">{t.noRepos}</p>
                              )}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    ) : selected.categories ? (
                      <div className="popup-detail-content">
                        <span className="eyebrow">
                          {room.name} / {selected.name}
                        </span>
                        <h3>{selected.title}</h3>
                        <TypewriterDescription text={selected.description} reducedMotion={reducedMotion} />
                        <div className="tags" style={{ marginBottom: 16 }}>
                          {selected.tags.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </div>
                        <ul className="tech-search-results">
                          {profile.technologies
                            .filter((t) => selected.categories!.includes(t.category))
                            .sort((a, b) => (b.years ?? 0) - (a.years ?? 0))
                            .map((tech) => {
                              const value = Math.min(100, Math.max(20, (tech.years ?? 1) * 22));
                              return (
                                <li
                                  key={tech.name}
                                  className="tech-search-item"
                                  style={{ '--tech': techColor(tech.name) } as CSSProperties}
                                >
                                  <div className="tech-search-item-header">
                                    <TechIcon name={tech.name} />
                                    <strong>{tech.name}</strong>
                                    <span>
                                      {t.yearsUnit(tech.years ?? 1)} · {t.techCategories[tech.category]}
                                    </span>
                                  </div>
                                  <div
                                    className="tech-search-progress"
                                    role="progressbar"
                                    aria-label={t.domainPct(tech.name, value)}
                                    aria-valuenow={value}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                  >
                                    <span style={{ width: `${value}%` }} />
                                  </div>
                                </li>
                              );
                            })}
                        </ul>
                      </div>
                    ) : (
                      <div className="popup-detail-content">
                        <span className="eyebrow">
                          {room.name} / {selected.name}
                        </span>
                        <h3>{selected.title}</h3>
                        <TypewriterDescription text={selected.description} reducedMotion={reducedMotion} />
                        <div className="tags">
                          {selected.tags.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </Popup>
                )}
              </>
            )}
            <div className="game-bottom">
              <span>
                <Hero /> HENRIQUE <span className="status-dot" />
                {busy ? t.exploring : t.readyNext}
              </span>
              <span className="key-hint" aria-hidden="true">
                <kbd>W</kbd>
                <kbd>A</kbd>
                <kbd>S</kbd>
                <kbd>D</kbd> {t.keyMove} · <kbd>Enter</kbd> {screen === 'map' ? t.keyEnterRoom : t.keyUse}
              </span>
              <span>{screen === 'map' ? `01 / ${t.castle}` : `02 / ${room.name.toUpperCase()}`}</span>
            </div>
          </section>
        )}

        {screen === 'simple' && (
          <section className="simple-screen">
            <div className="game-heading">
              <div>
                <span className="eyebrow">{t.eyebrowSimple}</span>
                <h1 ref={heading} tabIndex={-1}>
                  Henrique Santos de Souza
                </h1>
                <p>{t.heroSubtitle}</p>
              </div>
              <Crest />
            </div>
            <nav className="simple-nav" aria-label={t.portfolioSections}>
              {simpleOrder.map((r) => (
                <a
                  key={r.id}
                  href={`#simple-${r.id}`}
                  onClick={(event) => {
                    // Keep #simples in the URL: scroll in place instead of changing the hash.
                    event.preventDefault();
                    document
                      .getElementById(`simple-${r.id}`)
                      ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
                  }}
                >
                  {r.name}
                  <ChevronRight size={14} />
                </a>
              ))}
            </nav>
            {simpleOrder.map((r) => (
              <section className={`simple-section room-${r.id}`} id={`simple-${r.id}`} key={r.id} data-reveal>
                <div className="simple-section-heading">
                  <ObjectArt kind={r.objects[0].art} />
                  <div>
                    <span className="eyebrow">{r.category}</span>
                    <h2>{r.name}</h2>
                  </div>
                </div>
                <div className="simple-objects">
                  {r.objects.map((obj) => (
                    <article key={obj.name}>
                      <h3>{obj.title}</h3>
                      <p>{obj.description}</p>
                      <div className="tags">
                        {obj.tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                      {obj.books || obj.art === 'books' ? (
                        <ul className="simple-books">
                          {(obj.art === 'books' ? githubBooks : obj.books ?? []).map((b) => (
                            <li key={b.title}>
                              <a href={b.url ?? '#'} target={b.url ? '_blank' : undefined} rel={b.url ? 'noopener noreferrer' : undefined}>
                                <strong>{b.title}</strong>
                              </a>
                              : {b.description}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </section>
        )}
      </main>
      <footer className="site-footer" data-reveal>
        <span>
          <Crest /> {t.madeOf}
        </span>
        <span>
          HENRIQUE SANTOS DE SOUZA <span>{t.copyright}</span>
        </span>
        <span className="site-footer-links">
          <a href={`https://github.com/${profile.github}`} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">
            <Github size={16} />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">
            <Linkedin size={16} />
          </a>
          <a href={`mailto:${profile.email}`} aria-label={t.emailMe} title={t.emailMe}>
            <Mail size={16} />
          </a>
          <a href="/design" className="site-footer-design-link" aria-label={t.designSystem}>
            Design
          </a>
        </span>
      </footer>
      {(screen === 'map' || screen === 'room') && (
        <TravelDock
          label={t.quickTravel}
          mapLabel={t.mapShort}
          youAreHere={t.youAreHere}
          travelTo={t.travelTo}
          rooms={rooms.map((r) => ({ id: r.id, name: r.name, art: r.objects[0].art }))}
          current={screen === 'room' ? room.id : null}
          onMap={screen === 'map'}
          visited={visited}
          onMapClick={returnToMap}
          onTravel={travelTo}
        />
      )}
      <button
        type="button"
        className="back-to-top"
        data-visible={showBackToTop || undefined}
        aria-label={t.backToTop}
        title={t.backToTop}
        tabIndex={showBackToTop ? 0 : -1}
        onClick={() => {
          scrollToTop();
          document.querySelector<HTMLElement>('.brand')?.focus({ preventScroll: true });
        }}
      >
        <ArrowUp size={18} />
      </button>
      <span className="sr-only" role="status">
        {announcement}
      </span>
      {resumeLang && (
        <ResumeViewer files={profile.cv} initial={resumeLang} onClose={() => setResumeLang(null)} />
      )}
      {showAchievement && (
        <ExplorerAchievement onClose={closeAchievement} />
      )}
    </div>
  );
}
