import { Feather, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBurnout, type MoodLog } from "@/context/BurnoutContext";
import { useColors } from "@/hooks/useColors";

function avg(arr: number[]): number {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function WeekGrid({
  logs,
  colors,
}: {
  logs: MoodLog[];
  colors: ReturnType<typeof useColors>;
}) {
  const days = ["S", "M", "T", "W", "T", "F", "S"];
  const today = new Date();

  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      {Array.from({ length: 7 }).map((_, i) => {
        const date = new Date(today);
        date.setDate(today.getDate() - (6 - i));
        const dateStr = date.toISOString().split("T")[0] ?? "";
        const log = logs.find((l) => l.date === dateStr);
        const isToday = i === 6;

        const moodColor = log
          ? log.mood >= 4
            ? colors.success
            : log.mood >= 3
              ? colors.warning
              : colors.accent
          : null;

        return (
          <View key={i} style={{ flex: 1, alignItems: "center", gap: 6 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: isToday ? "700" : "500",
                color: isToday ? colors.primary : colors.mutedForeground,
              }}
            >
              {days[date.getDay()]}
            </Text>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: moodColor ?? colors.secondary,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: isToday ? 2 : 0,
                borderColor: isToday ? colors.primary : "transparent",
              }}
            >
              {log ? (
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "800",
                    color: "#FFFFFF",
                  }}
                >
                  {log.mood}
                </Text>
              ) : (
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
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

function MetricRow({
  label,
  value,
  max = 5,
  colors,
  inverted = false,
}: {
  label: string;
  value: number;
  max?: number;
  colors: ReturnType<typeof useColors>;
  inverted?: boolean;
}) {
  const pct = value / max;
  const qualityPct = inverted ? 1 - pct : pct;
  const color =
    qualityPct >= 0.7
      ? colors.success
      : qualityPct >= 0.4
        ? colors.warning
        : colors.accent;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <Text style={{ width: 90, fontSize: 13, color: colors.mutedForeground, fontWeight: "500" }}>
        {label}
      </Text>
      <View
        style={{
          flex: 1,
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
      <Text
        style={{
          width: 32,
          fontSize: 13,
          fontWeight: "700",
          color,
          textAlign: "right",
        }}
      >
        {value > 0 ? value.toFixed(1) : "—"}
      </Text>
    </View>
  );
}

export default function InsightsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { logs, burnoutScore, weeklyLogs } = useBurnout();

  const topPad = Platform.OS === "web" ? 0 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const burnoutLevel =
    burnoutScore < 30 ? "Low" : burnoutScore < 60 ? "Moderate" : "High";
  const burnoutGradient: [string, string] =
    burnoutScore < 30
      ? [colors.success, "#2A7A48"]
      : burnoutScore < 60
        ? [colors.warning, "#A06020"]
        : [colors.accent, "#8A4030"];

  const avgMood = avg(weeklyLogs.map((l) => l.mood));
  const avgSleep = avg(weeklyLogs.map((l) => l.sleep));
  const avgStress = avg(weeklyLogs.map((l) => l.stress));
  const avgEnergy = avg(weeklyLogs.map((l) => l.energy));

  if (logs.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LinearGradient
          colors={[colors.primary, "#3A6650"]}
          style={{
            paddingTop: topPad + (Platform.OS === "web" ? 16 : 16),
            paddingBottom: 24,
            paddingHorizontal: 22,
          }}
        >
          <Text style={{ fontSize: 26, fontWeight: "800", color: "#FFFFFF" }}>
            Insights
          </Text>
          <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.75)", marginTop: 4 }}>
            Your wellbeing at a glance
          </Text>
        </LinearGradient>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 32,
          }}
        >
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: colors.primaryLight,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 16,
            }}
          >
            <Ionicons name="bar-chart-outline" size={36} color={colors.primary} />
          </View>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "800",
              color: colors.foreground,
              textAlign: "center",
              marginBottom: 8,
            }}
          >
            No check-ins yet
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: colors.mutedForeground,
              textAlign: "center",
              lineHeight: 22,
            }}
          >
            Complete your first daily check-in on the Today tab to start tracking your wellbeing.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={[colors.primary, "#3A6650"]}
        style={{
          paddingTop: topPad + (Platform.OS === "web" ? 16 : 16),
          paddingBottom: 24,
          paddingHorizontal: 22,
        }}
      >
        <Text style={{ fontSize: 26, fontWeight: "800", color: "#FFFFFF" }}>
          Insights
        </Text>
        <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.75)", marginTop: 4 }}>
          Your wellbeing at a glance
        </Text>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 18,
          paddingBottom: bottomPad + 96,
          gap: 14,
        }}
      >
        {/* Burnout score card */}
        <LinearGradient
          colors={burnoutGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: colors.radius,
            padding: 22,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              letterSpacing: 1.2,
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.8)",
              marginBottom: 12,
            }}
          >
            Burnout Risk Score
          </Text>

          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 12 }}>
            <Text
              style={{
                fontSize: 64,
                fontWeight: "900",
                color: "#FFFFFF",
                lineHeight: 70,
              }}
            >
              {burnoutScore}
            </Text>
            <View style={{ paddingBottom: 8 }}>
              <Text style={{ fontSize: 22, fontWeight: "700", color: "rgba(255,255,255,0.9)" }}>
                / 100
              </Text>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF", marginTop: 2 }}>
                {burnoutLevel} Risk
              </Text>
            </View>
          </View>

          {/* Score bar */}
          <View
            style={{
              height: 6,
              borderRadius: 3,
              backgroundColor: "rgba(255,255,255,0.3)",
              marginTop: 16,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: "100%",
                width: `${burnoutScore}%`,
                borderRadius: 3,
                backgroundColor: "rgba(255,255,255,0.85)",
              }}
            />
          </View>

          <Text
            style={{
              fontSize: 13,
              color: "rgba(255,255,255,0.85)",
              marginTop: 14,
              lineHeight: 20,
            }}
          >
            {burnoutScore < 30
              ? "You're managing well. Your habits are supporting your resilience."
              : burnoutScore < 60
                ? "Signs of strain are building. Try to carve out time just for you."
                : "Your burnout risk is elevated. Please rest and reach out for support."}
          </Text>
        </LinearGradient>

        {/* Quick stats */}
        <View style={{ flexDirection: "row", gap: 10 }}>
          {[
            {
              value: weeklyLogs.length,
              label: "Check-ins\nthis week",
              color: colors.primary,
              bg: colors.primaryLight,
            },
            {
              value: logs.length,
              label: "Total\ncheck-ins",
              color: colors.accent,
              bg: colors.accent + "15",
            },
          ].map((stat) => (
            <View
              key={stat.label}
              style={{
                flex: 1,
                backgroundColor: stat.bg,
                borderRadius: colors.radius,
                padding: 18,
                alignItems: "center",
                gap: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 36,
                  fontWeight: "900",
                  color: stat.color,
                  lineHeight: 42,
                }}
              >
                {stat.value}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.mutedForeground,
                  textAlign: "center",
                  fontWeight: "500",
                  lineHeight: 17,
                }}
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Weekly mood grid */}
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: colors.radius,
            padding: 18,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: "700",
              color: colors.foreground,
              marginBottom: 16,
            }}
          >
            This Week — Mood
          </Text>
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
              { color: colors.success, label: "Good (4–5)" },
              { color: colors.warning, label: "Okay (3)" },
              { color: colors.accent, label: "Low (1–2)" },
            ].map((item) => (
              <View
                key={item.label}
                style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
              >
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    backgroundColor: item.color,
                  }}
                />
                <Text
                  style={{ fontSize: 11, color: colors.mutedForeground, fontWeight: "500" }}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Weekly averages */}
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: colors.radius,
            padding: 18,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text
            style={{
              fontSize: 13,
              fontWeight: "700",
              color: colors.foreground,
              marginBottom: 6,
            }}
          >
            Weekly Averages
          </Text>
          <MetricRow label="Mood" value={avgMood} colors={colors} />
          <MetricRow label="Sleep" value={avgSleep} colors={colors} />
          <MetricRow
            label="Stress"
            value={avgStress}
            colors={colors}
            inverted
          />
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingVertical: 12,
            }}
          >
            <Text style={{ width: 90, fontSize: 13, color: colors.mutedForeground, fontWeight: "500" }}>
              Energy
            </Text>
            <View
              style={{
                flex: 1,
                height: 8,
                borderRadius: 4,
                backgroundColor: colors.secondary,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  height: "100%",
                  width: `${(avgEnergy / 5) * 100}%`,
                  borderRadius: 4,
                  backgroundColor:
                    avgEnergy >= 3.5
                      ? colors.success
                      : avgEnergy >= 2.5
                        ? colors.warning
                        : colors.accent,
                }}
              />
            </View>
            <Text
              style={{
                width: 32,
                fontSize: 13,
                fontWeight: "700",
                color:
                  avgEnergy >= 3.5
                    ? colors.success
                    : avgEnergy >= 2.5
                      ? colors.warning
                      : colors.accent,
                textAlign: "right",
              }}
            >
              {avgEnergy > 0 ? avgEnergy.toFixed(1) : "—"}
            </Text>
          </View>
        </View>

        {/* Care tips when high risk */}
        {burnoutScore >= 60 && (
          <View
            style={{
              borderRadius: colors.radius,
              borderWidth: 1.5,
              borderColor: colors.accent + "50",
              backgroundColor: colors.accent + "0C",
              padding: 18,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 14,
              }}
            >
              <Ionicons name="heart-outline" size={18} color={colors.accent} />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "700",
                  color: colors.accent,
                }}
              >
                Your care matters too
              </Text>
            </View>
            {[
              "Ask one person for concrete help this week",
              "Schedule 30 minutes for something you genuinely enjoy",
              "Talk to your AI companion about what you're feeling",
              "Consider connecting with a caregiver support group",
            ].map((tip) => (
              <View
                key={tip}
                style={{
                  flexDirection: "row",
                  gap: 10,
                  marginBottom: 10,
                  alignItems: "flex-start",
                }}
              >
                <Feather
                  name="check-circle"
                  size={15}
                  color={colors.accent}
                  style={{ marginTop: 1 }}
                />
                <Text
                  style={{
                    flex: 1,
                    fontSize: 14,
                    color: colors.foreground,
                    lineHeight: 21,
                  }}
                >
                  {tip}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
