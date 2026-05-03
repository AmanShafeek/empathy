import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useSecurity } from "@/context/SecurityContext";
import { useColors } from "@/hooks/useColors";

const PIN_LENGTH = 4;

const PAD: Array<{ label: string; value: string } | null> = [
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "4", value: "4" },
  { label: "5", value: "5" },
  { label: "6", value: "6" },
  { label: "7", value: "7" },
  { label: "8", value: "8" },
  { label: "9", value: "9" },
  null,
  { label: "0", value: "0" },
  { label: "⌫", value: "del" },
];

export default function LockScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { unlock, verifyPin, authenticateWithBiometrics, isBiometricEnabled, biometricType } =
    useSecurity();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const topPad = Platform.OS === "web" ? 60 : insets.top;
  const bottomPad = Platform.OS === "web" ? 40 : insets.bottom;

  const shake = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setError(true);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start(() => {
      setPin("");
      setTimeout(() => setError(false), 500);
    });
  }, [shakeAnim]);

  const tryUnlock = useCallback(
    (candidate: string) => {
      if (verifyPin(candidate)) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        unlock();
      } else {
        shake();
      }
    },
    [verifyPin, unlock, shake]
  );

  const handleKey = useCallback(
    (value: string) => {
      if (error) return;
      if (value === "del") {
        setPin((p) => p.slice(0, -1));
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      }
      if (pin.length >= PIN_LENGTH) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const next = pin + value;
      setPin(next);
      if (next.length === PIN_LENGTH) {
        setTimeout(() => tryUnlock(next), 80);
      }
    },
    [pin, error, tryUnlock]
  );

  const tryBiometrics = useCallback(async () => {
    const ok = await authenticateWithBiometrics();
    if (ok) unlock();
  }, [authenticateWithBiometrics, unlock]);

  // Auto-trigger biometrics on mount
  useEffect(() => {
    if (isBiometricEnabled && Platform.OS !== "web") {
      const t = setTimeout(tryBiometrics, 400);
      return () => clearTimeout(t);
    }
  }, []);

  const dotColor = error ? colors.accent : colors.primary;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={[colors.primary, "#3A6650"]}
        style={{
          paddingTop: topPad + 20,
          paddingBottom: 48,
          paddingHorizontal: 24,
          alignItems: "center",
          gap: 10,
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: "rgba(255,255,255,0.2)",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 4,
          }}
        >
          <Ionicons name="leaf" size={30} color="#FFFFFF" />
        </View>
        <Text
          style={{
            color: "#FFFFFF",
            fontSize: 22,
            fontWeight: "800",
          }}
        >
          Aftercare
        </Text>
        <Text
          style={{
            color: "rgba(255,255,255,0.75)",
            fontSize: 14,
          }}
        >
          Enter your PIN to continue
        </Text>
      </LinearGradient>

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: bottomPad + 20,
          paddingTop: 40,
        }}
      >
        {/* Dot indicators */}
        <Animated.View
          style={{
            flexDirection: "row",
            gap: 20,
            transform: [{ translateX: shakeAnim }],
          }}
        >
          {Array.from({ length: PIN_LENGTH }).map((_, i) => {
            const filled = i < pin.length;
            return (
              <View
                key={i}
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 8,
                  backgroundColor: filled ? dotColor : "transparent",
                  borderWidth: 2,
                  borderColor: filled ? dotColor : colors.border,
                }}
              />
            );
          })}
        </Animated.View>

        {error && (
          <Text
            style={{
              fontSize: 14,
              color: colors.accent,
              fontWeight: "600",
              marginTop: -20,
            }}
          >
            Incorrect PIN. Try again.
          </Text>
        )}

        {/* Number pad */}
        <View
          style={{
            width: "100%",
            maxWidth: 320,
            paddingHorizontal: 24,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 14,
            }}
          >
            {PAD.map((key, idx) => {
              if (!key) {
                // Show biometrics button in empty slot
                return isBiometricEnabled && Platform.OS !== "web" ? (
                  <Pressable
                    key={idx}
                    onPress={tryBiometrics}
                    style={{
                      width: 76,
                      height: 76,
                      borderRadius: 38,
                      backgroundColor: colors.primaryLight,
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                    }}
                  >
                    <Ionicons
                      name={
                        biometricType === "Face ID"
                          ? "scan-outline"
                          : "finger-print-outline"
                      }
                      size={26}
                      color={colors.primary}
                    />
                  </Pressable>
                ) : (
                  <View key={idx} style={{ width: 76, height: 76 }} />
                );
              }
              const isDel = key.value === "del";
              return (
                <Pressable
                  key={idx}
                  onPress={() => handleKey(key.value)}
                  style={({ pressed }) => ({
                    width: 76,
                    height: 76,
                    borderRadius: 38,
                    backgroundColor: pressed
                      ? colors.primary
                      : colors.card,
                    borderWidth: 1,
                    borderColor: colors.border,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pressed ? 0.85 : 1,
                  })}
                >
                  {isDel ? (
                    <Feather name="delete" size={22} color={colors.foreground} />
                  ) : (
                    <Text
                      style={{
                        fontSize: 26,
                        fontWeight: "600",
                        color: colors.foreground,
                      }}
                    >
                      {key.label}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>

          {/* Biometrics label below pad */}
          {isBiometricEnabled && Platform.OS !== "web" && (
            <Pressable
              onPress={tryBiometrics}
              style={{ alignItems: "center", marginTop: 24 }}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: colors.primary,
                  fontWeight: "600",
                }}
              >
                Use {biometricType} instead
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}
