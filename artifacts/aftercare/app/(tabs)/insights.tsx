import { Feather, Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBurnout, type MoodLog } from "@/context/BurnoutContext";
import { useColors } from "@/hooks/useColors";

function MetricBar({
  label,
  value,
  max = 5,
  color,
  colors,
}: {
  label: string;
  value: number;
  max?: number;
  color: string;
  colors: ReturnType<typeof useColors>;
}) {
  const pct = value / max;
  return (
    <View style={{ marginBottom: 14 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginBottom: 6,
        }}
      >
        <Text style={{ fontSize: 14, color: colors.foreground, fontWeight: "500" as const }}>
          {label}
        </Text>
        <Text style={{ fontSize: 14, color: color, fontWeight: "700" as const }}>
          {value > 0 ? value.toFixed(1) : "—"}/5
        </Text>
      </View>
      <View
        style={{
          height: 8,
          borderRadius: 4,
          backgroundColor: colors.secondary,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            height: "100%",
            width: `${pct * 100}%`,
            borderRadius: 4,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

function WeekGrid({ logs, colors }: { logs: MoodLog[]; colors: ReturnType<typeof useColors> }) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = new Date();

  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      {Array.from({ length: 7 }).map((_, i) => {
        const date = new Date(today);
        date.setDate(today.getDate() - (6 - i));
        const dateStr = date.toISOString().split("T")[0] ?? "";
        const log = logs.find((l) => l.date === dateStr);
        const moodColor = log
          ? log.mood >= 4
            ? colors.success
            : log.mood >= 3
              ? colors.warning
              : colors.accent
          : colors.secondary;

        return (
          <View key={i} style={{ flex: 1, alignItems: "center", gap: 4 }}>
            <Text
              style={{
                fontSize: 11,
                color: colors.mutedForeground,
                fontWeight: "500" as const,
              }}
            >
              {days[date.getDay()]}
            </Text>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: log ? moodColor : colors.secondary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {log ? (
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700" as const,
                    color: "#FFFFFF",
                  }}
                >
                  {log.mood}
                </Text>
              ) : (
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: colors.border,
                  }}
                />
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

function avg(arr: number[]): number {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

export default function InsightsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { logs, burnoutScore, weeklyLogs } = useBurnout();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const burnoutLevel =
    burnoutScore < 30 ? "Low" : burnoutScore < 60 ? "Moderate" : "High";
  const burnoutColor =
    burnoutScore < 30
      ? colors.success
      : burnoutScore < 60
        ? colors.warning
        : colors.accent;

  const avgMood = avg(weeklyLogs.map((l) => l.mood));
  const avgSleep = avg(weeklyLogs.map((l) => l.sleep));
  const avgStress = avg(weeklyLogs.map((l) => l.stress));
  const avgEnergy = avg(weeklyLogs.map((l) => l.energy));

  const checkInCount = weeklyLogs.length;

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: {
      paddingTop: topPad + 16,
      paddingBottom: bottomPad + 100,
      paddingHorizontal: 20,
      gap: 16,
    },
    pageTitle: {
      fontSize: 28,
      fontWeight: "800" as const,
      color: colors.foreground,
      marginBottom: 4,
    },
    pageSubtitle: {
      fontSize: 14,
      color: colors.mutedForeground,
      marginBottom: 8,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius + 2,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardTitle: {
      fontSize: 13,
      fontWeight: "600" as const,
      color: colors.mutedForeground,
      letterSpacing: 0.8,
      textTransform: "uppercase" as const,
      marginBottom: 16,
    },
    scoreRing: {
      alignItems: "center",
      justifyContent: "center",
      width: 100,
      height: 100,
      borderRadius: 50,
      borderWidth: 8,
      marginBottom: 12,
      alignSelf: "center",
    },
    scoreNumber: {
      fontSize: 32,
      fontWeight: "800" as const,
    },
    insightRow: {
      flexDirection: "row",
      gap: 10,
      alignItems: "flex-start",
      marginTop: 12,
    },
    insightText: {
      flex: 1,
      fontSize: 14,
      lineHeight: 21,
      color: colors.mutedForeground,
    },
    streakRow: {
      flexDirection: "row",
      gap: 10,
    },
    streakCard: {
      flex: 1,
      padding: 16,
      borderRadius: 12,
      alignItems: "center",
      gap: 4,
    },
    streakNum: {
      fontSize: 28,
      fontWeight: "800" as const,
    },
    streakLabel: {
      fontSize: 12,
      fontWeight: "500" as const,
    },
  });

  if (logs.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center", paddingHorizontal: 32 }]}>
        <Ionicons name="bar-chart-outline" size={56} color={colors.primary} />
        <Text style={{ fontSize: 20, fontWeight: "700" as const, color: colors.foreground, textAlign: "center", marginTop: 16 }}>
          No data yet
        </Text>
        <Text style={{ fontSize: 14, color: colors.mutedForeground, textAlign: "center", marginTop: 8, lineHeight: 21 }}>
          Complete your first daily check-in on the Today tab to see your insights.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.pageTitle}>Insights</Text>
      <Text style={styles.pageSubtitle}>Your wellbeing at a glance</Text>

      {/* Burnout Score */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Burnout Risk Score</Text>
        <View
          style={[
            styles.scoreRing,
            { borderColor: burnoutColor },
          ]}
        >
          <Text style={[styles.scoreNumber, { color: burnoutColor }]}>
            {burnoutScore}
          </Text>
        </View>
        <Text
          style={{
            textAlign: "center",
            fontSize: 18,
            fontWeight: "700" as const,
            color: burnoutColor,
            marginBottom: 4,
          }}
        >
          {burnoutLevel} Risk
        </Text>

        <View style={styles.insightRow}>
          <Ionicons
            name={
              burnoutScore < 30
                ? "leaf-outline"
                : burnoutScore < 60
                  ? "alert-circle-outline"
                  : "warning-outline"
            }
            size={18}
            color={burnoutColor}
          />
          <Text style={styles.insightText}>
            {burnoutScore < 30
              ? "You're managing well. Your daily habits are supporting your resilience."
              : burnoutScore < 60
                ? "You're under noticeable strain. Try to carve out time for yourself today."
                : "Your burnout risk is elevated. Please reach out to someone you trust or a professional."}
          </Text>
        </View>
      </View>

      {/* Check-in streak */}
      <View style={styles.streakRow}>
        <View
          style={[
            styles.streakCard,
            { backgroundColor: colors.primary + "15" },
          ]}
        >
          <Text style={[styles.streakNum, { color: colors.primary }]}>
            {checkInCount}
          </Text>
          <Text style={[styles.streakLabel, { color: colors.mutedForeground }]}>
            Check-ins{"\n"}this week
          </Text>
        </View>
        <View
          style={[
            styles.streakCard,
            { backgroundColor: colors.accent + "15" },
          ]}
        >
          <Text style={[styles.streakNum, { color: colors.accent }]}>
            {logs.length}
          </Text>
          <Text style={[styles.streakLabel, { color: colors.mutedForeground }]}>
            Total{"\n"}check-ins
          </Text>
        </View>
      </View>

      {/* Weekly mood grid */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>This Week — Mood</Text>
        <WeekGrid logs={weeklyLogs} colors={colors} />
        <View
          style={{
            flexDirection: "row",
            gap: 16,
            marginTop: 14,
            justifyContent: "center",
          }}
        >
          {[
            { color: colors.success, label: "Good (4-5)" },
            { color: colors.warning, label: "Okay (3)" },
            { color: colors.accent, label: "Low (1-2)" },
          ].map((item) => (
            <View
              key={item.label}
              style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
            >
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 2,
                  backgroundColor: item.color,
                }}
              />
              <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Weekly averages */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Weekly Averages</Text>
        <MetricBar
          label="Mood"
          value={avgMood}
          color={avgMood >= 3.5 ? colors.success : avgMood >= 2.5 ? colors.warning : colors.accent}
          colors={colors}
        />
        <MetricBar
          label="Sleep Quality"
          value={avgSleep}
          color={avgSleep >= 3.5 ? colors.success : avgSleep >= 2.5 ? colors.warning : colors.accent}
          colors={colors}
        />
        <MetricBar
          label="Stress (lower is better)"
          value={avgStress}
          color={avgStress <= 2 ? colors.success : avgStress <= 3.5 ? colors.warning : colors.accent}
          colors={colors}
        />
        <MetricBar
          label="Energy Level"
          value={avgEnergy}
          color={avgEnergy >= 3.5 ? colors.success : avgEnergy >= 2.5 ? colors.warning : colors.accent}
          colors={colors}
        />
      </View>

      {/* Care tips */}
      {burnoutScore >= 60 && (
        <View
          style={[
            styles.card,
            { borderColor: colors.accent + "60", backgroundColor: colors.accent + "08" },
          ]}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <Ionicons name="heart-outline" size={20} color={colors.accent} />
            <Text style={{ fontSize: 15, fontWeight: "700" as const, color: colors.accent }}>
              Your care matters too
            </Text>
          </View>
          {[
            "Ask one person for help this week",
            "Schedule 30 minutes for something you enjoy",
            "Talk to your AI companion about how you're feeling",
            "Consider connecting with a caregiver support group",
          ].map((tip) => (
            <View
              key={tip}
              style={{ flexDirection: "row", gap: 10, marginBottom: 8 }}
            >
              <Feather
                name="check"
                size={14}
                color={colors.accent}
                style={{ marginTop: 2 }}
              />
              <Text style={{ flex: 1, fontSize: 14, color: colors.foreground, lineHeight: 20 }}>
                {tip}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
