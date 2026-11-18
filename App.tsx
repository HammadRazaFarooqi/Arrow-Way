import { SpecialsScreen } from "./src/ui/SpecialsScreen";
import { loadSpecial, specialCatalog } from "./src/specials/runtime.ts";
import {
  completeSpecial,
  restoreSpecialAttempt,
  type SpecialProgress,
} from "./src/specials/progress.ts";
import type { SpecialBoard } from "./src/specials/build.ts";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import React, { Component, type ErrorInfo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  BackHandler,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import type { Arrow } from "./src/game/rules.ts";
import { useAds, wantsInterstitial } from "./src/ads/useAds";
import { generateLevel, type Level } from "./src/game/generator.ts";
import {
  advance,
  startLevel,
  occupiedArrows,
  planMove,
  requestHint,
  resolveMove,
  restart,
  revive,
  status,
  type Progress,
} from "./src/game/session.ts";
import {
  defaultSettings,
  loadSave,
  save,
  type Settings,
} from "./src/storage/local";
import { PlayBoard, type PendingMove } from "./src/ui/Board";
import { useFeedback } from "./src/ui/feedback";
import {
  FailedSheet,
  GameBottomTools,
  GameHeader,
  LevelCompletedScreen,
  MainMenu,
  PauseSheet,
  SettingsScreen,
} from "./src/ui/Screens";
import { ArrowwaySplashScreen } from "./src/ui/ArrowwaySplashScreen";
import { ArrowwayLoadingScreen } from "./src/ui/ArrowwayLoadingScreen";
import { getTheme, type } from "./src/ui/theme";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

type Page = "home" | "playing" | "cleared" | "settings" | "specials";
type Snapshot = {
  board: Level;
  progress: Progress;
  settings: Settings;
  mode: "regular" | "special" | "daily";
  regular: { board: Level; progress: Progress };
  specials: SpecialProgress;
};

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class RootErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || "Startup error" };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("App Root ErrorBoundary caught an exception:", error, errorInfo);
  }

  retry = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={errorStyles.fallbackContainer}>
          <Text style={errorStyles.fallbackTitle}>Arrow Way</Text>
          <Text style={errorStyles.fallbackText}>A startup issue occurred, but your progress is safe.</Text>
          <Pressable style={errorStyles.fallbackButton} onPress={this.retry}>
            <Text style={errorStyles.fallbackButtonText}>Tap to Retry</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

const errorStyles = StyleSheet.create({
  fallbackContainer: {
    flex: 1,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  fallbackTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  fallbackText: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  fallbackButton: {
    backgroundColor: "#3B82F6",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  fallbackButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
});

export default function App() {
  return (
    <SafeAreaProvider>
      <RootErrorBoundary>
        <ArrowWay />
      </RootErrorBoundary>
    </SafeAreaProvider>
  );
}

function ArrowWay() {
  const insets = useSafeAreaInsets();
  const [fonts] = useFonts({
    [type.bold]: require("./assets/DMSans-Bold.ttf"),
    [type.body]: require("./assets/DMSans-Medium.ttf"),
  });

  const [data, setData] = useState<Snapshot | null>(null);
  const latest = useRef<Snapshot | null>(null);
  const [splashDone, setSplashDone] = useState(false);
  const [loadingDone, setLoadingDone] = useState(false);

  // 1. Native splash screen delay: exactly 1.5 seconds
  useEffect(() => {
    const splashTimer = setTimeout(() => {
      void SplashScreen.hideAsync().catch(() => undefined);
      setSplashDone(true);
    }, 2000);

    return () => clearTimeout(splashTimer);
  }, []);

  // 2. In-app loading screen delay: exactly 2.0 seconds after splash screen
  useEffect(() => {
    if (!splashDone) return;
    const loadingTimer = setTimeout(() => {
      setLoadingDone(true);
    }, 2000);

    return () => clearTimeout(loadingTimer);
  }, [splashDone]);

  const [page, setPage] = useState<Page>("home");
  const pageRef = useRef<Page>("home");
  const [activeTab, setActiveTab] = useState<"main" | "daily" | "settings">(
    "main",
  );

  const [escapingList, setEscapingList] = useState<PendingMove[]>([]);
  const escapingMoves = useRef<Map<number, PendingMove>>(new Map());
  const [blockedMove, setBlockedMove] = useState<PendingMove | null>(null);
  const blockedMoveRef = useRef<PendingMove | null>(null);
  const tokenRef = useRef(0);

  const [hintArrowId, setHintArrowId] = useState<number | null>(null);
  const hintTimeout = useRef<NodeJS.Timeout | null>(null);
  const [hints, setHints] = useState(3);

  const [pauseOpen, setPauseOpen] = useState(false);
  const [failedOpen, setFailedOpen] = useState(false);

  const [showingAd, setShowingAd] = useState(false);
  const [showingAdType, setShowingAdType] = useState<
    "rewarded" | "interstitial"
  >("rewarded");
  const clearsSinceAd = useRef(0);
  const adInFlight = useRef(false);
  const [systemReduceMotion, setSystemReduceMotion] = useState(false);

  const settings = data?.settings ?? defaultSettings;
  const theme = useMemo(
    () => getTheme(settings.eyeComfort),
    [settings.eyeComfort],
  );
  const reduced = settings.reduceMotion || systemReduceMotion;
  const ads = useAds(Boolean(data) && !settings.adsDisabled);
  const feedback = useFeedback(settings);

  const occupied = useMemo(
    () => (data ? occupiedArrows(data.board, data.progress) : new Map()),
    [data],
  );

  // Load saved progress
  useEffect(() => {
    let active = true;
    void loadSave().then((loaded) => {
      if (!active) return;
      latest.current = loaded;
      setData(loaded);
    });

    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (active) setSystemReduceMotion(value);
      })
      .catch(() => undefined);

    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setSystemReduceMotion,
    );

    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  function go(destination: Page) {
    if (destination !== "playing") {
      escapingMoves.current.clear();
      setEscapingList([]);
      blockedMoveRef.current = null;
      setBlockedMove(null);
    }
    pageRef.current = destination;
    setPage(destination);
    setPauseOpen(false);
    setFailedOpen(false);
    setHintArrowId(null);
  }

  function commit(snapshot: Snapshot) {
    if (snapshot.mode === "regular")
      snapshot = {
        ...snapshot,
        regular: { board: snapshot.board, progress: snapshot.progress },
      };
    if (snapshot.mode === "special") {
      const board = snapshot.board as SpecialBoard;
      const specials = completeSpecial(
        snapshot.specials,
        board.number,
        snapshot.progress,
      );
      snapshot = {
        ...snapshot,
        specials: {
          ...specials,
          attempts: {
            ...specials.attempts,
            [board.specialId]: {
              generator: board.generator,
              progress: snapshot.progress,
            },
          },
        },
      };
    }
    latest.current = snapshot;
    setData(snapshot);
    void save(
      snapshot.regular.progress,
      snapshot.settings,
      snapshot.specials,
    ).catch(() => undefined);
  }

  function openSpecial(number: number) {
    const snapshot = latest.current;
    if (!snapshot || blockedMoveRef.current || escapingMoves.current.size > 0)
      return;
    const board = loadSpecial(number, snapshot.specials);
    let progress = restoreSpecialAttempt(board, snapshot.specials);
    if (status(progress) === "cleared") progress = startLevel(board);
    commit({
      ...snapshot,
      mode: "special",
      board,
      progress,
      specials: { ...snapshot.specials, lastViewed: number },
    });
    go("playing");
    if (status(progress) === "failed") setFailedOpen(true);
  }

  function playRegular() {
    const snapshot = latest.current;
    if (!snapshot) return;
    commit({ ...snapshot, ...snapshot.regular, mode: "regular" });
    go(status(snapshot.regular.progress) === "cleared" ? "cleared" : "playing");
    if (status(snapshot.regular.progress) === "failed") setFailedOpen(true);
  }

  // Piece selection with rapid tapping and concurrent escape animation support
  function select(id: number) {
    const snapshot = latest.current;
    if (
      !snapshot ||
      pageRef.current !== "playing" ||
      adInFlight.current ||
      pauseOpen ||
      failedOpen ||
      snapshot.progress.lives <= 0
    ) {
      return;
    }

    // Ignore if this piece is already escaping or currently playing its blocked bounce
    if (escapingMoves.current.has(id)) return;
    if (blockedMoveRef.current?.arrow.id === id) return;

    // Available occupied arrows (excluding pieces already in flight / escaping)
    const baseOccupied =
      snapshot === data
        ? occupied
        : occupiedArrows(snapshot.board, snapshot.progress);
    const liveArrows = new Map<number, Arrow>();
    for (const [aId, arrow] of baseOccupied.entries()) {
      if (!escapingMoves.current.has(aId)) {
        liveArrows.set(aId, arrow);
      }
    }

    const move = planMove(
      snapshot.board.size,
      id,
      liveArrows,
      snapshot.progress,
    );
    if (!move) return;

    if (hintArrowId !== null) {
      setHintArrowId(null);
      if (hintTimeout.current) clearTimeout(hintTimeout.current);
    }

    const chosen = { ...move, token: ++tokenRef.current };

    if (move.route.blocker) {
      blockedMoveRef.current = chosen;
      setBlockedMove(chosen);
      feedback("blocked");
      // Deduct exactly 1 life per accepted blocked tap
      const progress = {
        ...snapshot.progress,
        lives: Math.max(0, snapshot.progress.lives - 1),
      };
      commit({ ...snapshot, progress });
    } else {
      escapingMoves.current.set(id, chosen);
      setEscapingList(Array.from(escapingMoves.current.values()));
      feedback("exit");
      // Immediately logically remove piece from active list so subsequent rapid taps evaluate against updated board
      const progress = {
        ...snapshot.progress,
        active: snapshot.progress.active.filter((aId) => aId !== id),
      };
      commit({ ...snapshot, progress });
    }
  }

  // Trigger interstitial ad if due (every 2 clears / levels)
  async function triggerInterstitialIfDue(levelNum: number): Promise<boolean> {
    const isDue = clearsSinceAd.current >= 2 || wantsInterstitial(levelNum);
    if (!isDue) return false;

    const slot = ads.interstitial;
    if (!slot || adInFlight.current) return false;

    adInFlight.current = true;
    setShowingAdType("interstitial");
    setShowingAd(true);
    try {
      clearsSinceAd.current = 0;
      await slot.show();
      return true;
    } catch {
      return false;
    } finally {
      adInFlight.current = false;
      setShowingAd(false);
    }
  }

  // Handle completion of an escaping arrow animation
  function handleEscapeResolved(token: number, id: number) {
    if (
      escapingMoves.current.has(id) &&
      escapingMoves.current.get(id)?.token === token
    ) {
      escapingMoves.current.delete(id);
      setEscapingList(Array.from(escapingMoves.current.values()));
    }

    const snapshot = latest.current;
    if (
      snapshot &&
      snapshot.progress.active.length === 0 &&
      escapingMoves.current.size === 0
    ) {
      feedback("clear");
      clearsSinceAd.current += 1;

      const finishAndClear = async () => {
        if (
          clearsSinceAd.current >= 2 ||
          wantsInterstitial(snapshot.progress.level)
        ) {
          await triggerInterstitialIfDue(snapshot.progress.level);
        }
        go("cleared");
      };
      void finishAndClear();
    }
  }

  // Handle completion of a blocked arrow bounce animation
  function handleBlockedResolved(token: number) {
    if (blockedMoveRef.current?.token === token) {
      blockedMoveRef.current = null;
      setBlockedMove(null);
    }
    const snapshot = latest.current;
    if (snapshot && snapshot.progress.lives <= 0) {
      setFailedOpen(true);
    }
  }

  // Hint execution: triggers legal piece highlight for 2.6s
  function triggerHintHighlight() {
    const snapshot = latest.current;
    if (!snapshot) return;
    const baseOccupied =
      snapshot === data
        ? occupied
        : occupiedArrows(snapshot.board, snapshot.progress);
    const liveArrows = new Map<number, Arrow>();
    for (const [aId, arrow] of baseOccupied.entries()) {
      if (!escapingMoves.current.has(aId)) {
        liveArrows.set(aId, arrow);
      }
    }
    const foundId = requestHint(
      snapshot.board.size,
      liveArrows,
      snapshot.progress,
    );

    if (foundId !== null) {
      setHintArrowId(foundId);
      feedback("exit");
      if (hintTimeout.current) clearTimeout(hintTimeout.current);
      hintTimeout.current = setTimeout(() => {
        setHintArrowId(null);
      }, 2600);
    }
  }

  // Hint button: 3 free hints available; when 0, watching a rewarded ad gives an extra hint
  function handleHint() {
    const snapshot = latest.current;
    if (!snapshot || pageRef.current !== "playing" || blockedMoveRef.current)
      return;

    if (hints > 0) {
      setHints((prev) => Math.max(0, prev - 1));
      triggerHintHighlight();
      return;
    }

    // Out of hints -> watch rewarded ad for +1 hint
    const slot = ads.rewarded;
    if (!slot || adInFlight.current) return;

    adInFlight.current = true;
    setShowingAdType("rewarded");
    setShowingAd(true);

    void slot.show().then(
      (result) => {
        adInFlight.current = false;
        setShowingAd(false);
        if (result === "earned") {
          setHints(1);
          triggerHintHighlight();
        }
      },
      () => {
        adInFlight.current = false;
        setShowingAd(false);
      },
    );
  }

  // Grid/Ruler toggle button
  function toggleGrid() {
    const snapshot = latest.current;
    if (!snapshot) return;
    const nextSettings = {
      ...snapshot.settings,
      showDots: !snapshot.settings.showDots,
    };
    commit({ ...snapshot, settings: nextSettings });
  }

  // Settings change
  function handleSettingChange(key: keyof Settings, value: boolean) {
    const snapshot = latest.current;
    if (!snapshot) return;
    const nextSettings = { ...snapshot.settings, [key]: value };
    commit({ ...snapshot, settings: nextSettings });
  }

  // Next level
  async function nextLevel() {
    const snapshot = latest.current;
    if (!snapshot || status(snapshot.progress) !== "cleared") return;

    if (clearsSinceAd.current >= 2) {
      await triggerInterstitialIfDue(snapshot.progress.level);
    }

    if (snapshot.mode === "special") {
      if (snapshot.progress.level >= specialCatalog.length) go("specials");
      else openSpecial(snapshot.progress.level + 1);
      return;
    }
    const nextBoard = generateLevel(snapshot.progress.level + 1);
    const progress = advance(snapshot.progress, () => nextBoard);
    commit({ ...snapshot, board: nextBoard, progress });
    setHintArrowId(null);
    go("playing");
  }

  // Restart level
  function restartLevel() {
    const snapshot = latest.current;
    if (!snapshot) return;
    const progress = restart(snapshot.board, snapshot.progress);
    commit({ ...snapshot, progress });
    setPauseOpen(false);
    setFailedOpen(false);
    setHintArrowId(null);
    go("playing");
  }

  // Daily Challenge mode
  function handleDailyPlay() {
    // Generates a daily themed level based on day of year
    const now = new Date();
    const dayOfYear = Math.floor(
      (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000,
    );
    const dailyBoard = generateLevel(100 + (dayOfYear % 30));
    const progress = restart(dailyBoard, {
      level: 100 + (dayOfYear % 30),
      active: dailyBoard.arrows.map((a) => a.id),
      lives: 3,
      reviveUsed: false,
    });
    if (data) {
      commit({ ...data, mode: "daily", board: dailyBoard, progress });
    }
    go("playing");
  }

  // Rewarded revive (+1 life)
  function handleRevive() {
    const slot = ads.rewarded;
    const snapshot = latest.current;
    if (!slot || !snapshot || adInFlight.current) return;

    adInFlight.current = true;
    setShowingAdType("rewarded");
    setShowingAd(true);

    void slot.show().then(
      (result) => {
        adInFlight.current = false;
        setShowingAd(false);
        if (result === "earned") {
          const current = latest.current;
          if (!current) return;
          const progress = revive(current.progress, true);
          commit({ ...current, progress });
          setFailedOpen(false);
        }
      },
      () => {
        adInFlight.current = false;
        setShowingAd(false);
      },
    );
  }

  // Hardware back button
  const handleBack = useCallback(() => {
    if (pauseOpen || failedOpen) {
      setPauseOpen(false);
      setFailedOpen(false);
      return true;
    }
    if (
      pageRef.current === "playing" ||
      pageRef.current === "settings" ||
      pageRef.current === "cleared" ||
      pageRef.current === "specials"
    ) {
      go("home");
      setActiveTab("main");
      return true;
    }
    return false;
  }, [pauseOpen, failedOpen]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", handleBack);
    return () => sub.remove();
  }, [handleBack]);

  // Phase 1: Pure Splash Screen (1.5 seconds) - centered mark only, NO text, NO spinner
  if (!splashDone) {
    return <ArrowwaySplashScreen />;
  }

  // Phase 2: In-App Loading Screen (2.0 seconds) - brand mark + "Arrow Way" title + animated spinner
  if (!loadingDone || !data || !fonts) {
    return (
      <ArrowwayLoadingScreen status="Loading puzzle…" reduceMotion={reduced} />
    );
  }

  // Progress bar ratio (cleared arrows / total arrows in level)
  const totalArrows = data.board.arrows.length;
  const remainingArrows = data.progress.active.length;
  const progressRatio =
    totalArrows > 0 ? (totalArrows - remainingArrows) / totalArrows : 0;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: page === "cleared" ? "#007AFF" : theme.background,
          paddingTop: page === "cleared" ? 0 : insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
      onLayout={() => void SplashScreen.hideAsync().catch(() => undefined)}
    >
      <StatusBar
        barStyle={page === "cleared" ? "light-content" : "dark-content"}
      />

      {/* Main Menu Screen (Image 2) */}
      {page === "home" && (
        <MainMenu
          progress={data.regular.progress}
          untouched={
            data.regular.progress.active.length ===
            data.regular.board.arrows.length
          }
          ads={ads.native}
          theme={theme}
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            if (tab === "settings") go("settings");
            if (tab === "daily") handleDailyPlay();
          }}
          onPlay={playRegular}
          onSpecials={() => go("specials")}
          onDailyPlay={handleDailyPlay}
          onOpenSettings={() => {
            setActiveTab("settings");
            go("settings");
          }}
        />
      )}

      {page === "specials" && (
        <SpecialsScreen
          state={data.specials}
          theme={theme}
          onOpen={openSpecial}
          onBack={() => go("home")}
        />
      )}
      {/* Settings Screen */}
      {page === "settings" && (
        <SettingsScreen
          settings={settings}
          theme={theme}
          onBack={() => {
            setActiveTab("main");
            go("home");
          }}
          onChange={handleSettingChange}
        />
      )}

      {/* Gameplay Screen (Images 3 & 4) */}
      {page === "playing" && (
        <View style={styles.playLayout}>
          <GameHeader
            special={data.mode === "special"}
            daily={data.mode === "daily"}
            level={data.progress.level}
            lives={data.progress.lives}
            shapeName={data.board.shapeName}
            progressRatio={progressRatio}
            theme={theme}
            onBack={() => {
              setActiveTab("main");
              go("home");
            }}
            onSettings={() => {
              setActiveTab("settings");
              go("settings");
            }}
          />

          <PlayBoard
            key={`${data.mode}-${data.board.number}`}
            size={data.board.size}
            arrows={occupied}
            initialArrows={data.board.arrows}
            escapingList={escapingList}
            blockedMove={blockedMove}
            hintArrowId={hintArrowId}
            reduced={reduced}
            locked={
              showingAd || pauseOpen || failedOpen || data.progress.lives <= 0
            }
            showDots={settings.showDots}
            theme={theme}
            onPick={select}
            onEscapeResolved={handleEscapeResolved}
            onBlockedResolved={handleBlockedResolved}
          />

          <GameBottomTools hints={hints} theme={theme} onHint={handleHint} />
        </View>
      )}

      {/* Level Completed Screen (Image 5) */}
      {page === "cleared" && (
        <LevelCompletedScreen
          returnToSpecials={
            data.mode === "special" &&
            data.progress.level >= specialCatalog.length
          }
          isDaily={data.mode === "daily"}
          level={data.progress.level}
          boardArrows={data.board.arrows}
          boardSize={data.board.size}
          shapeName={data.mode === "daily" ? undefined : data.board.shapeName}
          theme={theme}
          onNext={() => {
            if (data.mode === "daily") {
              setActiveTab("main");
              go("home");
            } else {
              nextLevel();
            }
          }}
          onMenu={() => {
            setActiveTab("main");
            go("home");
          }}
        />
      )}

      {/* Pause Modal */}
      <PauseSheet
        open={pauseOpen}
        theme={theme}
        resume={() => setPauseOpen(false)}
        restart={restartLevel}
        menu={() => {
          setActiveTab("main");
          go("home");
        }}
      />

      {/* Failed Modal */}
      <FailedSheet
        open={failedOpen}
        theme={theme}
        canRevive={!data.progress.reviveUsed}
        reviveAvailable={Boolean(ads.rewarded?.ready)}
        showingAd={showingAd}
        onRetry={restartLevel}
        onRevive={handleRevive}
        onMenu={() => {
          setActiveTab("main");
          go("home");
        }}
      />

      {/* Simulation / Development Ad Playing Overlay */}
      {showingAd && !ads.native && (
        <View style={styles.simAdOverlay}>
          <View style={styles.simAdCard}>
            <View style={styles.simAdBadge}>
              <Text style={styles.simAdBadgeText}>Test Ad</Text>
            </View>
            <Text style={styles.simAdTitle}>Google AdMob Test Ad</Text>
            <Text style={styles.simAdSubtitle}>
              {showingAdType === "interstitial"
                ? "Simulating interstitial ad playback…"
                : "Simulating rewarded ad playback…"}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  playLayout: {
    flex: 1,
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 540,
    alignSelf: "center",
  },
  simAdOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 99999,
  },
  simAdCard: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 18,
    alignItems: "center",
    width: "82%",
    maxWidth: 320,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  simAdBadge: {
    backgroundColor: "#F59E0B",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 4,
  },
  simAdBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  simAdTitle: {
    fontFamily: type.bold,
    fontSize: 17,
    fontWeight: "800",
    color: "#1E293B",
    textAlign: "center",
  },
  simAdSubtitle: {
    fontFamily: type.body,
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
  },
});
