import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import Svg, {
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import { MenuBanner, type useAds } from "../ads/useAds";
import { getOccupiedBounds, type Arrow } from "../game/rules.ts";
import { maxLives, type Progress } from "../game/session.ts";
import type { Settings } from "../storage/local";
import { getShaftRetractedPoints, SharpArrowHead } from "./ArrowHead";
import {
  BackChevronIcon,
  BulbIcon,
  CalendarCardIcon,
  CalendarTabIcon,
  HeartIcon,
  HomeTabIcon,
  Icon,
  InterlockingAppIcon,
  RulerIcon,
  SettingsGearIcon,
  SettingsTabIcon,
  SunburstBackground,
  type IconName,
} from "./Icons";
import { color, palette, type } from "./theme";

type NativeAds = ReturnType<typeof useAds>["native"];
type ThemeColors = typeof palette.classic;

const appIconMark = require("../../assets/arrowway-startup/splash-mark.png");

import { ArrowwayLoadingScreen } from "./ArrowwayLoadingScreen";

export { ArrowwayLoadingScreen as Loading };

// ==========================================
// MAIN MENU (Matching Image 2)
// ==========================================
export function MainMenu({
  progress,
  untouched,
  ads,
  theme,
  activeTab,
  onTabChange,
  onPlay,
  onDailyPlay,
  onSpecials,
  onOpenSettings,
}: {
  progress: Progress;
  untouched: boolean;
  ads: NativeAds;
  theme: ThemeColors;
  activeTab: "main" | "daily" | "settings";
  onTabChange(tab: "main" | "daily" | "settings"): void;
  onPlay(): void;
  onDailyPlay(): void;
  onSpecials(): void;
  onOpenSettings(): void;
}) {
  const todayFormatted = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <View style={[styles.menuRoot, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.menuScroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top: Compact Daily Challenge Gradient Card */}
        <View style={styles.dailyCardContainer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Play Daily Challenge"
            onPress={onDailyPlay}
            style={({ pressed }) => [
              styles.dailyCard,
              pressed && styles.pressed,
            ]}
          >
            <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="blueCardGrad" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0%" stopColor="#38BDF8" />
                  <Stop offset="100%" stopColor="#2563EB" />
                </LinearGradient>
              </Defs>
              <Rect
                width="100%"
                height="100%"
                rx="18"
                fill="url(#blueCardGrad)"
              />
            </Svg>

            <View style={styles.dailyCardRow}>
              <View style={styles.dailyCardLeft}>
                <View style={styles.dailyIconBadge}>
                  <CalendarCardIcon size={24} />
                </View>
                <View>
                  <Text style={styles.dailyCardTag}>DAILY CHALLENGE</Text>
                  <Text style={styles.dailyCardDate}>{todayFormatted}</Text>
                </View>
              </View>

              <View style={styles.dailyPlayBtn}>
                <Text style={styles.dailyPlayBtnText}>Play</Text>
              </View>
            </View>
          </Pressable>
        </View>

        {/* Center: App Icon (Transparent Background) & Title */}
        <View style={styles.titleContainer}>
          <Image
            source={appIconMark}
            style={styles.mainMenuAppIcon}
            resizeMode="contain"
            accessibilityLabel="Arrow Way App Icon"
          />
        </View>

        {/* Action Buttons: New Game / Continue & Specials */}
        <View style={styles.menuBottomAction}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={untouched ? "Start New Game" : "Continue Game"}
            onPress={onPlay}
            style={({ pressed }) => [
              styles.newGamePillBtn,
              { backgroundColor: theme.accent },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.newGameBtnTitle}>
              {untouched ? "New Game" : "Continue"}
            </Text>
            <Text style={styles.newGameBtnSubtitle}>
              Level {progress.level}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open Special Levels"
            onPress={onSpecials}
            style={({ pressed }) => [
              styles.specialsPillBtn,
              { borderColor: theme.accent },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.specialsBtnTitle, { color: theme.accent }]}>
              Specials
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Bottom Navigation Tab Bar (Main, Daily, Settings) */}
      <View
        style={[
          styles.tabBar,
          { borderTopColor: theme.border, backgroundColor: theme.background },
        ]}
      >
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Main Tab"
          onPress={() => onTabChange("main")}
          style={styles.tabItem}
        >
          <HomeTabIcon active={activeTab === "main"} size={24} />
          <Text
            style={[
              styles.tabLabel,
              {
                color:
                  activeTab === "main" ? theme.accent : theme.textSecondary,
              },
            ]}
          >
            Main
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Daily Tab"
          onPress={() => onTabChange("daily")}
          style={styles.tabItem}
        >
          <CalendarTabIcon active={activeTab === "daily"} size={24} />
          <Text
            style={[
              styles.tabLabel,
              {
                color:
                  activeTab === "daily" ? theme.accent : theme.textSecondary,
              },
            ]}
          >
            Daily
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Settings Tab"
          onPress={() => onOpenSettings()}
          style={styles.tabItem}
        >
          <SettingsTabIcon active={activeTab === "settings"} size={24} />
          <Text
            style={[
              styles.tabLabel,
              {
                color:
                  activeTab === "settings" ? theme.accent : theme.textSecondary,
              },
            ]}
          >
            Settings
          </Text>
        </Pressable>
      </View>

      {/* Bottom Google Test AdMob Banner Ad */}
      <View
        style={[
          styles.bottomBannerContainer,
          { backgroundColor: theme.background },
        ]}
      >
        <MenuBanner native={ads} />
      </View>
    </View>
  );
}

// ==========================================
// GAMEPLAY COMPACT HEADER (Matching Images 3 & 4)
// ==========================================
export function GameHeader({
  special = false,
  daily = false,
  level,
  lives,
  shapeName,
  progressRatio = 0,
  theme,
  onBack,
  onSettings,
}: {
  special?: boolean;
  daily?: boolean;
  level: number;
  lives: number;
  shapeName?: string;
  progressRatio?: number;
  theme: ThemeColors;
  onBack(): void;
  onSettings(): void;
}) {
  const todayFormatted = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <View
      style={[styles.gameHeaderRoot, { backgroundColor: theme.background }]}
    >
      {/* Top Nav: Back <, Level X Normal / Daily Challenge, Settings ⚙️ */}
      <View style={styles.gameNavRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Main Menu"
          onPress={onBack}
          style={({ pressed }) => [
            styles.headerIconBtn,
            pressed && styles.pressed,
          ]}
        >
          <BackChevronIcon size={26} tint={theme.accent} />
        </Pressable>

        <View style={styles.levelTitleCenter}>
          <Text
            accessibilityRole="header"
            style={[styles.gameLevelHeading, { color: theme.textPrimary }]}
          >
            {daily
              ? "Daily Challenge"
              : `${special ? "Special" : "Level"} ${level}`}
          </Text>
          <Text
            style={[
              styles.gameDifficultySubtitle,
              { color: theme.textSecondary },
            ]}
          >
            {daily ? todayFormatted : shapeName || "Normal"}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Settings"
          onPress={onSettings}
          style={({ pressed }) => [
            styles.headerIconBtn,
            pressed && styles.pressed,
          ]}
        >
          <SettingsGearIcon size={26} tint={theme.accent} />
        </Pressable>
      </View>

      {/* Sub-bar: 3 Red Hearts & Progress Bar */}
      <View style={styles.gameSubBar}>
        <View
          style={styles.heartsRow}
          accessible
          accessibilityLabel={`${lives} of ${maxLives} lives remaining`}
        >
          {Array.from({ length: maxLives }, (_, i) => (
            <View key={i} style={styles.heartWrapper}>
              <HeartIcon
                size={22}
                filled={i < lives}
                tint={i < lives ? theme.heart : theme.heartEmpty}
              />
            </View>
          ))}
        </View>

        <View
          style={[
            styles.progressTrack,
            { backgroundColor: theme.progressTrack },
          ]}
        >
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${Math.min(100, Math.max(0, Math.round(progressRatio * 100)))}%`,
                backgroundColor: theme.progressBar,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

// ==========================================
// GAMEPLAY FLOATING BOTTOM TOOLS (Matching Images 3 & 4)
// ==========================================
export function GameBottomTools({
  hints,
  theme,
  onHint,
}: {
  hints: number;
  theme: ThemeColors;
  onHint(): void;
}) {
  return (
    <View style={styles.floatingToolsContainer}>
      {/* Hint Lightbulb Button with Badge */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          hints > 0 ? `Hint, ${hints} available` : "Watch Ad for Hint"
        }
        onPress={onHint}
        style={({ pressed }) => [
          styles.circularToolBtn,
          pressed && styles.pressed,
        ]}
      >
        <BulbIcon size={34} />
        <View
          style={[
            styles.toolBadge,
            { backgroundColor: hints > 0 ? theme.accent : "#F59E0B" },
          ]}
        >
          <Text style={styles.toolBadgeText}>{hints > 0 ? hints : "+1"}</Text>
        </View>
      </Pressable>
    </View>
  );
}

// ==========================================
// LEVEL COMPLETED SCREEN (Matching Image 5)
// ==========================================
export function LevelCompletedScreen({
  returnToSpecials = false,
  isDaily = false,
  level,
  boardArrows,
  boardSize,
  shapeName,
  theme,
  onNext,
  onMenu,
}: {
  returnToSpecials?: boolean;
  isDaily?: boolean;
  level: number;
  boardArrows: readonly Arrow[];
  boardSize: number;
  shapeName?: string;
  theme: ThemeColors;
  onNext(): void;
  onMenu(): void;
}) {
  const cardSize = 220;
  const bounds = getOccupiedBounds(boardArrows, boardSize);
  const cell = 44;
  const baseViewBoxX = bounds.minC * cell;
  const baseViewBoxY = bounds.minR * cell;
  const baseViewBoxW = (bounds.maxC - bounds.minC) * cell;
  const baseViewBoxH = (bounds.maxR - bounds.minR) * cell;

  const strokeWidth = Math.max(3.8, cell * 0.16);
  const headLen = Math.max(10, strokeWidth * 2.3);
  const headBaseWidth = Math.max(9, strokeWidth * 2.1);
  const angles: Record<string, number> = {
    right: 0,
    down: 90,
    left: 180,
    up: 270,
  };

  return (
    <View style={styles.clearScreenRoot}>
      {/* Radiant Sunburst Background */}
      <SunburstBackground />

      <ScrollView
        contentContainerStyle={styles.clearContentScroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <Text accessibilityRole="header" style={styles.clearScreenTitle}>
          {isDaily ? "Daily Challenge Completed!" : "Level Completed!"}
        </Text>
        {isDaily ? (
          <Text style={styles.clearScreenSubtitle}>
            Great job on today's puzzle!
          </Text>
        ) : shapeName ? (
          <Text style={styles.clearScreenSubtitle}>Revealed: {shapeName}</Text>
        ) : null}

        {/* White Solved Puzzle Card */}
        <View style={styles.clearArtCard}>
          <Svg
            width={cardSize}
            height={cardSize}
            viewBox={`${baseViewBoxX} ${baseViewBoxY} ${baseViewBoxW} ${baseViewBoxH}`}
          >
            {boardArrows.map((arrow) => {
              const pts =
                arrow.points && arrow.points.length > 0
                  ? arrow.points
                  : [{ r: arrow.row, c: arrow.column }];
              const half = cell / 2;
              const pixelPts = pts.map((p) => ({
                x: Number.isFinite(p.c * cell + half) ? p.c * cell + half : 0,
                y: Number.isFinite(p.r * cell + half) ? p.r * cell + half : 0,
              }));

              const tip = pixelPts[pixelPts.length - 1];
              const rot = angles[arrow.direction] || 0;
              const shaftPts = getShaftRetractedPoints(
                pixelPts,
                headLen,
                arrow.direction,
              );

              let d = `M ${shaftPts[0].x.toFixed(1)} ${shaftPts[0].y.toFixed(1)}`;
              for (let i = 1; i < shaftPts.length; i++) {
                d += ` L ${shaftPts[i].x.toFixed(1)} ${shaftPts[i].y.toFixed(1)}`;
              }

              return (
                <G key={arrow.id}>
                  {/* Shaft */}
                  <Path
                    d={d}
                    stroke="#0F172A"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  {/* Sharp Solid Triangle Arrowhead */}
                  <SharpArrowHead
                    tipX={tip.x}
                    tipY={tip.y}
                    angle={rot}
                    length={headLen}
                    baseWidth={headBaseWidth}
                    color="#0F172A"
                  />
                </G>
              );
            })}
          </Svg>
        </View>

        {/* Bottom Actions: "Next Game" Pill Button & "Main" Link */}
        <View style={styles.clearActionsArea}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isDaily
                ? "Continue"
                : returnToSpecials
                  ? "Return to Specials"
                  : `Next Game Level ${level + 1}`
            }
            onPress={onNext}
            style={({ pressed }) => [
              styles.nextGamePillBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.nextGameBtnTitle}>
              {isDaily
                ? "Continue"
                : returnToSpecials
                  ? "Specials"
                  : "Next Game"}
            </Text>
            <Text style={styles.nextGameBtnSubtitle}>
              {isDaily
                ? "Return to Menu"
                : returnToSpecials
                  ? "Return to selection"
                  : `Level ${level + 1}`}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Main Menu"
            onPress={onMenu}
            style={({ pressed }) => [
              styles.mainLinkBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.mainLinkBtnText}>Main</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

// ==========================================
// FAILED SHEET
// ==========================================
export function FailedSheet({
  open,
  theme,
  canRevive,
  reviveAvailable,
  showingAd,
  onRetry,
  onRevive,
  onMenu,
}: {
  open: boolean;
  theme: ThemeColors;
  canRevive: boolean;
  reviveAvailable: boolean;
  showingAd: boolean;
  onRetry(): void;
  onRevive(): void;
  onMenu(): void;
}) {
  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={onRetry}
      statusBarTranslucent
    >
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.modalCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={[styles.modalEmblem, { backgroundColor: "#FEE2E2" }]}>
            <Icon name="cross" tint="#EF4444" size={44} />
          </View>
          <Text
            accessibilityRole="header"
            style={[styles.modalTitle, { color: theme.textPrimary }]}
          >
            Out of Lives
          </Text>
          <Text style={[styles.modalSubtitle, { color: theme.textSecondary }]}>
            An arrow collided with a blocking piece. Try again!
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            style={({ pressed }) => [
              styles.modalPrimaryBtn,
              { backgroundColor: theme.accent },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.modalPrimaryBtnText}>Retry Level</Text>
          </Pressable>

          {canRevive && (
            <Pressable
              accessibilityRole="button"
              disabled={showingAd || !reviveAvailable}
              onPress={onRevive}
              style={({ pressed }) => [
                styles.modalSecondaryBtn,
                { borderColor: theme.border },
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.modalSecondaryBtnText,
                  { color: theme.textPrimary },
                ]}
              >
                {showingAd ? "Loading ad…" : "Watch ad for +1 life"}
              </Text>
            </Pressable>
          )}

          <Pressable
            accessibilityRole="button"
            onPress={onMenu}
            style={styles.modalTextLink}
          >
            <Text
              style={[styles.modalTextLinkText, { color: theme.textSecondary }]}
            >
              Main Menu
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ==========================================
// PAUSE SHEET
// ==========================================
export function PauseSheet({
  open,
  theme,
  resume,
  restart,
  menu,
}: {
  open: boolean;
  theme: ThemeColors;
  resume(): void;
  restart(): void;
  menu(): void;
}) {
  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={resume}
      statusBarTranslucent
    >
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.modalCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <Text
            accessibilityRole="header"
            style={[styles.modalTitle, { color: theme.textPrimary }]}
          >
            Paused
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={resume}
            style={({ pressed }) => [
              styles.modalPrimaryBtn,
              { backgroundColor: theme.accent },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.modalPrimaryBtnText}>Resume</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={restart}
            style={({ pressed }) => [
              styles.modalSecondaryBtn,
              { borderColor: theme.border },
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.modalSecondaryBtnText,
                { color: theme.textPrimary },
              ]}
            >
              Restart Level
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={menu}
            style={styles.modalTextLink}
          >
            <Text
              style={[styles.modalTextLinkText, { color: theme.textSecondary }]}
            >
              Main Menu
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ==========================================
// SETTINGS SCREEN
// ==========================================
function SettingItem({
  label,
  detail,
  value,
  theme,
  onChange,
}: {
  label: string;
  detail: string;
  value: boolean;
  theme: ThemeColors;
  onChange(val: boolean): void;
}) {
  return (
    <View style={[styles.settingRow, { borderBottomColor: theme.border }]}>
      <View style={styles.settingTextCol}>
        <Text style={[styles.settingLabel, { color: theme.textPrimary }]}>
          {label}
        </Text>
        <Text style={[styles.settingDetail, { color: theme.textSecondary }]}>
          {detail}
        </Text>
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ false: theme.border, true: theme.accent }}
        thumbColor={value ? "#FFFFFF" : "#F1F5F9"}
      />
    </View>
  );
}

export function SettingsScreen({
  settings,
  theme,
  onBack,
  onChange,
}: {
  settings: Settings;
  theme: ThemeColors;
  onBack(): void;
  onChange(key: keyof Settings, value: boolean): void;
}) {
  return (
    <ScrollView
      contentContainerStyle={[
        styles.settingsScroll,
        { backgroundColor: theme.background },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.settingsHeaderRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={onBack}
        >
          <BackChevronIcon size={26} tint={theme.accent} />
        </Pressable>
        <Text
          accessibilityRole="header"
          style={[styles.settingsTitle, { color: theme.textPrimary }]}
        >
          Settings
        </Text>
        <View style={{ width: 26 }} />
      </View>

      <View style={styles.settingsList}>
        <SettingItem
          label="Sound"
          detail="Audio cues on escape and collision"
          value={settings.sound}
          theme={theme}
          onChange={(v) => onChange("sound", v)}
        />
        <SettingItem
          label="Haptics"
          detail="Vibrations on taps and bumps"
          value={settings.haptics}
          theme={theme}
          onChange={(v) => onChange("haptics", v)}
        />
        <SettingItem
          label="Reduce Motion"
          detail="Simplified animations for high responsiveness"
          value={settings.reduceMotion}
          theme={theme}
          onChange={(v) => onChange("reduceMotion", v)}
        />
        <SettingItem
          label="Eye Comfort Mode"
          detail="Warm paper theme for night play"
          value={settings.eyeComfort}
          theme={theme}
          onChange={(v) => onChange("eyeComfort", v)}
        />
      </View>

      <View style={{ marginTop: 20, gap: 10, width: "100%", maxWidth: 440, alignSelf: "center", paddingHorizontal: 16 }}>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Privacy Policy"
          onPress={() => Linking.openURL("https://arrow-way-legal.vercel.app/privacy-policy.html")}
          style={({ pressed }) => [{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 14,
            paddingHorizontal: 16,
            borderRadius: 14,
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderWidth: 1,
            opacity: pressed ? 0.7 : 1,
          }]}
        >
          <Text style={{ fontSize: 15, fontWeight: "600", color: theme.textPrimary }}>Privacy Policy</Text>
          <Text style={{ fontSize: 13, fontWeight: "600", color: theme.accent }}>View ↗</Text>
        </Pressable>

        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Terms and Conditions"
          onPress={() => Linking.openURL("https://arrow-way-legal.vercel.app/terms-conditions.html")}
          style={({ pressed }) => [{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 14,
            paddingHorizontal: 16,
            borderRadius: 14,
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderWidth: 1,
            opacity: pressed ? 0.7 : 1,
          }]}
        >
          <Text style={{ fontSize: 15, fontWeight: "600", color: theme.textPrimary }}>Terms &amp; Conditions</Text>
          <Text style={{ fontSize: 13, fontWeight: "600", color: theme.accent }}>View ↗</Text>
        </Pressable>
      </View>

      <View style={styles.settingsFooterRow}>
        <Text
          style={[styles.settingsFooterText, { color: theme.textSecondary }]}
        >
          Arrow Way • v1.0.0
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  pressed: {
    opacity: 0.7,
  },

  // Main Menu
  menuRoot: {
    flex: 1,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },
  menuScroll: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
  },
  dailyCardContainer: {
    alignItems: "center",
    marginTop: 4,
  },
  dailyCard: {
    width: "100%",
    maxWidth: 360,
    height: 76,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  dailyCardRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  dailyCardLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dailyIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  dailyCardTag: {
    fontFamily: type.bold,
    fontSize: 10,
    fontWeight: "800",
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 0.8,
  },
  dailyCardDate: {
    fontFamily: type.bold,
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 1,
  },
  dailyPlayBtn: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 7,
    paddingHorizontal: 18,
    borderRadius: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  dailyPlayBtnText: {
    fontFamily: type.bold,
    fontSize: 13,
    fontWeight: "800",
    color: "#2563EB",
  },
  titleContainer: {
    alignItems: "center",
    marginVertical: 10,
  },
  mainMenuAppIcon: {
    width: 120,
    height: 120,
    marginBottom: 4,
  },
  mainGameTitle: {
    fontFamily: type.bold,
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: -0.6,
  },
  menuBottomAction: {
    alignItems: "center",
    marginVertical: 8,
  },
  newGamePillBtn: {
    width: "88%",
    maxWidth: 320,
    paddingVertical: 13,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  newGameBtnTitle: {
    fontFamily: type.bold,
    fontSize: 18,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  newGameBtnSubtitle: {
    fontFamily: type.body,
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
    marginTop: 2,
  },
  specialsPillBtn: {
    width: "88%",
    maxWidth: 320,
    paddingVertical: 11,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    backgroundColor: "transparent",
  },
  specialsBtnTitle: {
    fontFamily: type.bold,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  specialsBtnSubtitle: {
    fontFamily: type.body,
    fontSize: 11,
    marginTop: 1,
  },
  bottomBannerContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(0, 0, 0, 0.06)",
  },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 8,
    paddingBottom: 12,
    justifyContent: "space-around",
    alignItems: "center",
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    gap: 4,
  },
  tabLabel: {
    fontFamily: type.bold,
    fontSize: 11,
    fontWeight: "700",
  },

  // Gameplay Header
  gameHeaderRoot: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 8,
  },
  gameNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  levelTitleCenter: {
    alignItems: "center",
  },
  gameLevelHeading: {
    fontFamily: type.bold,
    fontSize: 18,
    fontWeight: "800",
  },
  gameDifficultySubtitle: {
    fontFamily: type.body,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 1,
  },
  gameSubBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
    gap: 16,
  },
  heartsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  heartWrapper: {
    padding: 1,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },

  // Floating Tools
  floatingToolsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 32,
    paddingVertical: 18,
  },
  circularToolBtn: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  toolInactive: {
    opacity: 0.45,
  },
  toolBadge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  toolBadgeText: {
    fontFamily: type.bold,
    fontSize: 12,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  // Level Clear Screen (Image 5)
  clearScreenRoot: {
    flex: 1,
  },
  clearContentScroll: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 32,
    paddingHorizontal: 20,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },
  clearScreenTitle: {
    fontFamily: type.bold,
    fontSize: 32,
    fontWeight: "900",
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: 10,
  },
  clearScreenSubtitle: {
    fontFamily: type.body,
    fontSize: 15,
    color: "#E0F2FE",
    marginTop: 4,
  },
  clearArtCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 24,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  clearActionsArea: {
    width: "100%",
    alignItems: "center",
    gap: 14,
    marginBottom: 10,
  },
  nextGamePillBtn: {
    width: "85%",
    maxWidth: 300,
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  nextGameBtnTitle: {
    fontFamily: type.bold,
    fontSize: 18,
    fontWeight: "800",
    color: "#007AFF",
  },
  nextGameBtnSubtitle: {
    fontFamily: type.body,
    fontSize: 12,
    color: "#007AFF",
    opacity: 0.85,
    marginTop: 1,
  },
  mainLinkBtn: {
    paddingVertical: 8,
  },
  mainLinkBtnText: {
    fontFamily: type.bold,
    fontSize: 16,
    color: "#FFFFFF",
    opacity: 0.9,
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    width: "90%",
    maxWidth: 360,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  modalEmblem: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  modalTitle: {
    fontFamily: type.bold,
    fontSize: 22,
    fontWeight: "800",
  },
  modalSubtitle: {
    fontFamily: type.body,
    fontSize: 14,
    textAlign: "center",
    marginBottom: 8,
  },
  modalPrimaryBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  modalPrimaryBtnText: {
    fontFamily: type.bold,
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  modalSecondaryBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSecondaryBtnText: {
    fontFamily: type.bold,
    fontSize: 15,
    fontWeight: "700",
  },
  modalTextLink: {
    paddingVertical: 6,
  },
  modalTextLinkText: {
    fontFamily: type.bold,
    fontSize: 14,
  },

  // Settings
  settingsScroll: {
    flexGrow: 1,
    padding: 20,
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
  },
  settingsHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  settingsTitle: {
    fontFamily: type.bold,
    fontSize: 22,
    fontWeight: "800",
  },
  settingsList: {
    gap: 4,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settingTextCol: {
    flex: 1,
    paddingRight: 16,
  },
  settingLabel: {
    fontFamily: type.bold,
    fontSize: 16,
    fontWeight: "700",
  },
  settingDetail: {
    fontFamily: type.body,
    fontSize: 13,
    marginTop: 2,
  },
  settingsFooterRow: {
    marginTop: 36,
    alignItems: "center",
    paddingVertical: 12,
  },
  settingsFooterText: {
    fontFamily: type.body,
    fontSize: 13,
  },
});
