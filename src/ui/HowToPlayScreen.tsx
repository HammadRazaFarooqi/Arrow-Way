import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { BackChevronIcon, BulbIcon, HeartIcon } from "./Icons";
import { palette, type } from "./theme";

type ThemeColors = typeof palette.classic;

export function HowToPlayScreen({
  theme,
  onBack,
  onPlay,
}: {
  theme: ThemeColors;
  onBack(): void;
  onPlay(): void;
}) {
  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      {/* Top Header */}
      <View style={styles.headerRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <BackChevronIcon size={26} tint={theme.accent} />
        </Pressable>

        <Text
          accessibilityRole="header"
          style={[styles.headerTitle, { color: theme.textPrimary }]}
        >
          How to Play
        </Text>

        <View style={styles.placeholderBtn} />
      </View>

      {/* Instruction Cards Scroll */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Step 1: Tap to Release */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={[styles.stepBadge, { backgroundColor: "#E0F2FE" }]}>
            <Text style={[styles.stepBadgeText, { color: theme.accent }]}>
              1
            </Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              Tap to Free Arrows
            </Text>
            <Text style={[styles.cardBody, { color: theme.textSecondary }]}>
              Tap an arrow to send it gliding in the direction of its pointed
              tip. Free all arrows from the board to win!
            </Text>
          </View>
        </View>

        {/* Step 2: Follow Bends */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={[styles.stepBadge, { backgroundColor: "#FEF3C7" }]}>
            <Text style={[styles.stepBadgeText, { color: "#D97706" }]}>
              2
            </Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              Follow the Bends
            </Text>
            <Text style={[styles.cardBody, { color: theme.textSecondary }]}>
              Arrows aren't always straight! Many have L-bends, U-turns, or
              loops. Follow the path from tail to tip to see where it escapes.
            </Text>
          </View>
        </View>

        {/* Step 3: Collisions & Lives */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={[styles.stepBadge, { backgroundColor: "#FEE2E2" }]}>
            <HeartIcon size={20} filled tint="#EF4444" />
          </View>
          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              Avoid Collisions
            </Text>
            <Text style={[styles.cardBody, { color: theme.textSecondary }]}>
              You have 3 hearts. If an arrow hits another piece before leaving the
              board, you lose 1 life. Clear blocking arrows first!
            </Text>
          </View>
        </View>

        {/* Step 4: Hints */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={[styles.stepBadge, { backgroundColor: "#FEF9C3" }]}>
            <BulbIcon size={22} />
          </View>
          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              Use Hints Anytime
            </Text>
            <Text style={[styles.cardBody, { color: theme.textSecondary }]}>
              Stuck on a tricky board? Tap the lightbulb icon to highlight a
              safe, unblocked arrow that is ready to fly.
            </Text>
          </View>
        </View>

        {/* Step 5: Daily Mission & Specials */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={[styles.stepBadge, { backgroundColor: "#EDE9FE" }]}>
            <Text style={[styles.stepBadgeText, { color: "#7C3AED" }]}>
              ★
            </Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              Daily Missions &amp; Specials
            </Text>
            <Text style={[styles.cardBody, { color: theme.textSecondary }]}>
              Take on the fresh Daily Challenge each day, or explore over 100
              creative shape puzzles in Specials!
            </Text>
          </View>
        </View>

        {/* Action Button */}
        <View style={styles.actionContainer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Got it, play now"
            onPress={onPlay}
            style={({ pressed }) => [
              styles.playBtn,
              { backgroundColor: theme.accent },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.playBtnText}>Got It — Let's Play!</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderBtn: {
    width: 44,
    height: 44,
  },
  headerTitle: {
    fontFamily: type.bold,
    fontSize: 22,
    fontWeight: "800",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
    gap: 14,
  },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  stepBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  stepBadgeText: {
    fontFamily: type.bold,
    fontSize: 16,
    fontWeight: "800",
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: type.bold,
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 4,
  },
  cardBody: {
    fontFamily: type.body,
    fontSize: 14,
    lineHeight: 20,
  },
  actionContainer: {
    marginTop: 10,
    alignItems: "center",
  },
  playBtn: {
    width: "100%",
    maxWidth: 320,
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  playBtnText: {
    fontFamily: type.bold,
    fontSize: 17,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  pressed: {
    opacity: 0.7,
  },
});

