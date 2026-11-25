import { useEffect, useRef } from "react";
import {
  Animated,
  AppState,
  Easing,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

export interface CelebrationOverlayProps {
  reduceMotion?: boolean;
}

interface ParticleConfig {
  id: number;
  type: "arrow" | "dot" | "ribbon";
  color: string;
  size: number;
  burstX: number;
  burstY: number;
  spin: number;
  anim: Animated.Value;
}

const PALETTE = [
  "#FFFFFF", // Crisp white
  "#38BDF8", // Sky blue
  "#FBBF24", // Gold / amber
  "#34D399", // Mint green
  "#F43F5E", // Rose
  "#A78BFA", // Violet
  "#60A5FA", // Royal soft blue
];

export function CelebrationOverlay({ reduceMotion = false }: CelebrationOverlayProps) {
  const { width, height } = useWindowDimensions();
  const reduceMotionAnim = useRef(new Animated.Value(0)).current;

  // Generate a stable pool of 20 GPU-friendly particles once per screen mount
  const particlesRef = useRef<ParticleConfig[] | null>(null);
  if (!particlesRef.current) {
    const list: ParticleConfig[] = [];
    const count = 20;
    for (let i = 0; i < count; i++) {
      // Angle distributed with natural spread and upward bias
      const angle = (i / count) * 2 * Math.PI + (Math.random() - 0.5) * 0.4;
      const speed = 110 + Math.random() * 150;
      const type: ParticleConfig["type"] =
        i % 3 === 0 ? "arrow" : i % 3 === 1 ? "dot" : "ribbon";

      list.push({
        id: i,
        type,
        color: PALETTE[i % PALETTE.length],
        size: type === "arrow" ? 14 : type === "ribbon" ? 10 : 8,
        burstX: Math.cos(angle) * speed,
        burstY: Math.sin(angle) * speed + 20, // slight downward gravity bias
        spin: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 360),
        anim: new Animated.Value(0),
      });
    }
    particlesRef.current = list;
  }

  const particles = particlesRef.current;

  useEffect(() => {
    let animActive = true;
    let parallelAnim: Animated.CompositeAnimation | null = null;

    if (reduceMotion) {
      // Accessible subtle success transition for Reduce Motion
      parallelAnim = Animated.sequence([
        Animated.timing(reduceMotionAnim, {
          toValue: 1,
          duration: 450,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(reduceMotionAnim, {
          toValue: 0,
          duration: 500,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]);
      parallelAnim.start();
    } else {
      // Dynamic celebratory confetti burst
      const animations = particles.map((p, idx) => {
        return Animated.timing(p.anim, {
          toValue: 1,
          duration: 1800 + (idx % 6) * 100,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        });
      });
      parallelAnim = Animated.parallel(animations);
      parallelAnim.start();
    }

    // Safely pause / stop when app is backgrounded
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        parallelAnim?.stop();
      }
    });

    return () => {
      animActive = false;
      parallelAnim?.stop();
      subscription.remove();
    };
  }, [reduceMotion]);

  const originX = width / 2;
  const originY = height * 0.36;

  if (reduceMotion) {
    const scale = reduceMotionAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.92, 1.08],
    });
    const opacity = reduceMotionAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 0.45],
    });

    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Animated.View
          style={[
            styles.reduceMotionGlow,
            {
              left: originX - 140,
              top: originY - 140,
              opacity,
              transform: [{ scale }],
            },
          ]}
        />
      </View>
    );
  }

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {particles.map((p) => {
        // Translation from burst origin
        const translateX = p.anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, p.burstX],
        });
        const translateY = p.anim.interpolate({
          inputRange: [0, 0.4, 1],
          outputRange: [0, p.burstY * 0.7, p.burstY + 50], // gravity arch
        });
        const rotate = p.anim.interpolate({
          inputRange: [0, 1],
          outputRange: ["0deg", `${p.spin}deg`],
        });
        const scale = p.anim.interpolate({
          inputRange: [0, 0.2, 0.8, 1],
          outputRange: [0.4, 1.15, 0.95, 0.75],
        });
        const opacity = p.anim.interpolate({
          inputRange: [0, 0.1, 0.65, 1],
          outputRange: [0, 1, 0.9, 0],
        });

        return (
          <Animated.View
            key={p.id}
            renderToHardwareTextureAndroid
            shouldRasterizeIOS
            style={[
              styles.particleWrapper,
              {
                left: originX,
                top: originY,
                opacity,
                transform: [{ translateX }, { translateY }, { rotate }, { scale }],
              },
            ]}
          >
            {p.type === "arrow" ? (
              // Arrow-inspired celebratory chevron
              <Svg width={p.size} height={p.size} viewBox="0 0 16 16">
                <Path
                  d="M 2 13 L 8 4 L 14 13 L 8 10 Z"
                  fill={p.color}
                />
              </Svg>
            ) : p.type === "ribbon" ? (
              // Rotating rectangular confetti ribbon
              <Svg width={p.size} height={p.size * 1.5} viewBox="0 0 10 15">
                <Rect x="1" y="1" width="8" height="13" rx="2" fill={p.color} />
              </Svg>
            ) : (
              // Dot particle
              <Svg width={p.size} height={p.size} viewBox="0 0 10 10">
                <Circle cx="5" cy="5" r="4.5" fill={p.color} />
              </Svg>
            )}
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  particleWrapper: {
    position: "absolute",
    marginLeft: -8,
    marginTop: -8,
  },
  reduceMotionGlow: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
  },
});

