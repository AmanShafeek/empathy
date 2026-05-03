import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useBurnout } from "@/context/BurnoutContext";
import { useColors } from "@/hooks/useColors";

const MICRO_MOMENTS = [
  "Take three slow breaths right now. You deserve a pause.",
  "You are doing more than enough. Really.",
  "Drink a glass of water. Your body is working hard too.",
  "It's okay to feel exactly how you're feeling.",
  "You are seen. Your effort matters, even when no one else notices.",
  "Rest is not giving up. Rest is how you keep going.",
  "One task at a time. That's all.",
  "You can't pour from an empty cup. Refill yours today.",
];

const MOOD_OPTIONS = [
  { value: 1, color: "#C94040", label: "Struggling" },
  { value: 2, color: "#D4783A", label: "Low" },
  { value: 3, color: "#C8A030", label: "Okay" },
  { value: 4, color: "#5B9E6E", label: "Good" },
  { value: 5, color: "#3D7A56", label: "Great" },
] as const;

function getGreeting(name: string) {
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning,\n${name}`;
  if (hour < 17) return `Good afternoon,\n${name}`;
  return `Good evening,\n${name}`;
}

function getMomentOfDay() {
  const day = new Date().getDay();
  return MICRO_MOMENTS[day % MICRO_MOMENTS.length] ?? MICRO_MOMENTS[0]!;
}

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function getInitial(name?: string | null) {
  return name?.[0]?.toUpperCase() ?? "?";
}

export default function TodayScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, carePlan } = useApp();
  const { todayLog, logCheckIn, hasCheckedInToday, burnoutScore } = useBurnout();

  const [selectedMood, setSelectedMood] = useState<number>(todayLog?.mood ?? 0);
  const [checkinExpanded, setCheckinExpanded] = useState(!hasCheckedInToday);
  const [sleep, setSleep] = useState<number>(todayLog?.sleep ?? 0);
  const [stress, setStress] = useState<number>(todayLog?.stress ?? 0);
  const [energy, setEnergy] = useState<number>(todayLog?.energy ?? 0);

  const pendingTasks = carePlan.tasks.filter((t) => !t.done).slice(0, 3);
  const pendingApts = carePlan.appointments.filter((a) => !a.done).slice(0, 2);
  const microMoment = getMomentOfDay();

  const burnoutLevel =
    burnoutScore < 30 ? "Low" : burnoutScore < 60 ? "Moderate" : "High";
  const burnoutColor =
    burnoutScore < 30 ? colors.success : burnoutScore < 60 ? colors.warning : colors.accent;

  async function handleCheckin() {
    if (!selectedMood || !sleep || !stress || !energy) return;
    await logCheckIn({ mood: selectedMood, sleep, stress, energy });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCheckinExpanded(false);
  }

  const topPad = Platform.OS === "web" ? 0 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 96 }}
      >
        {/* ── Gradient Header ── */}
        <LinearGradient
          colors={[colors.primary, "#3A6650"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingTop: topPad + (Platform.OS === "web" ? 20 : 20),
            paddingHorizontal: 22,
            paddingBottom: 26,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text
                style={{
                  color: "rgba(255,255,255,0.75)",
                  fontSize: 13,
                  fontWeight: "500",
                  marginBottom: 6,
                }}
              >
                {formatDate()}
              </Text>
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 27,
                  fontWeight: "800",
                  lineHeight: 34,
                }}
              >
                {getGreeting(profile?.name ?? "there")}
              </Text>
            </View>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: "rgba(255,255,255,0.22)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 20,
                  fontWeight: "800",
                }}
              >
                {getInitial(profile?.name)}
              </Text>
            </View>
          </View>

          {/* Stat pills */}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 18, flexWrap: "wrap" }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: "rgba(255,255,255,0.18)",
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: burnoutScore === 0 ? "rgba(255,255,255,0.5)" : burnoutColor,
                }}
              />
              <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "600" }}>
                {burnoutScore === 0 ? "No data yet" : `${burnoutLevel} burnout risk`}
              </Text>
            </View>

            {hasCheckedInToday && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: "rgba(255,255,255,0.18)",
                  borderRadius: 20,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}
              >
                <Ionicons name="checkmark-circle" size={13} color="#FFFFFF" />
                <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "600" }}>
                  Checked in today
                </Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* ── Content ── */}
        <View style={{ paddingHorizontal: 18, paddingTop: 18, gap: 14 }}>
          {/* Micro moment */}
          <View
            style={{
              borderRadius: colors.radius,
              overflow: "hidden",
            }}
          >
            <LinearGradient
              colors={["#B86E54", "#9A5840"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: 20 }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <Ionicons name="leaf-outline" size={14} color="rgba(255,255,255,0.8)" />
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: "rgba(255,255,255,0.8)",
                    letterSpacing: 1.2,
                    textTransform: "uppercase",
                  }}
                >
                  A moment for you
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "500",
                  color: "#FFFFFF",
                  lineHeight: 24,
                  fontStyle: "italic",
                }}
              >
                "{microMoment}"
              </Text>
            </LinearGradient>
          </View>

          {/* Daily Check-in card */}
          <View style={cardStyle(colors)}>
            <View style={cardHeaderStyle}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    backgroundColor: colors.primaryLight,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="sunny-outline" size={15} color={colors.primary} />
                </View>
                <Text style={cardTitleStyle(colors)}>Daily Check-in</Text>
              </View>
              {hasCheckedInToday && (
                <Pressable
                  onPress={() => setCheckinExpanded(!checkinExpanded)}
                  hitSlop={8}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 12,
                    backgroundColor: colors.secondary,
                  }}
                >
                  <Text style={{ fontSize: 12, color: colors.mutedForeground, fontWeight: "500" }}>
                    {checkinExpanded ? "Collapse" : "Edit"}
                  </Text>
                </Pressable>
              )}
            </View>

            {hasCheckedInToday && !checkinExpanded ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  paddingVertical: 4,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: colors.primaryLight,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="checkmark" size={18} color={colors.primary} />
                </View>
                <View>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>
                    All done for today
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 1 }}>
                    Mood: {todayLog?.mood}/5 · Sleep: {todayLog?.sleep}/5
                  </Text>
                </View>
              </View>
            ) : (
              <>
                {/* Mood picker */}
                <Text style={metricLabelStyle(colors)}>How are you feeling?</Text>
                <View
                  style={{
                    flexDirection: "row",
                    gap: 8,
                    marginBottom: 20,
                    justifyContent: "space-between",
                  }}
                >
                  {MOOD_OPTIONS.map((opt) => {
                    const sel = selectedMood === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => {
                          Haptics.selectionAsync();
                          setSelectedMood(opt.value);
                        }}
                        style={{ alignItems: "center", flex: 1 }}
                      >
                        <View
                          style={{
                            width: 46,
                            height: 46,
                            borderRadius: 23,
                            backgroundColor: sel ? opt.color : colors.secondary,
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: 5,
                            borderWidth: sel ? 0 : 2,
                            borderColor: sel ? "transparent" : colors.border,
                          }}
                        >
                          <Text style={{ fontSize: 20 }}>
                            {opt.value === 1
                              ? "😔"
                              : opt.value === 2
                                ? "😕"
                                : opt.value === 3
                                  ? "😐"
                                  : opt.value === 4
                                    ? "🙂"
                                    : "😊"}
                          </Text>
                        </View>
                        <Text
                          style={{
                            fontSize: 10,
                            fontWeight: sel ? "700" : "400",
                            color: sel ? opt.color : colors.mutedForeground,
                            textAlign: "center",
                          }}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Metric sliders */}
                {(
                  [
                    {
                      label: "Sleep Quality",
                      value: sleep,
                      setter: setSleep,
                      low: "Poor",
                      high: "Great",
                    },
                    {
                      label: "Stress Level",
                      value: stress,
                      setter: setStress,
                      low: "None",
                      high: "Very High",
                    },
                    {
                      label: "Energy Level",
                      value: energy,
                      setter: setEnergy,
                      low: "Depleted",
                      high: "High",
                    },
                  ] as const
                ).map((m) => (
                  <MetricScale
                    key={m.label}
                    label={m.label}
                    value={m.value}
                    onChange={(v) => {
                      Haptics.selectionAsync();
                      m.setter(v as any);
                    }}
                    low={m.low}
                    high={m.high}
                    colors={colors}
                  />
                ))}

                <Pressable
                  onPress={handleCheckin}
                  disabled={!selectedMood || !sleep || !stress || !energy}
                >
                  <LinearGradient
                    colors={
                      selectedMood && sleep && stress && energy
                        ? [colors.primary, "#3A6650"]
                        : [colors.muted, colors.muted]
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      borderRadius: 12,
                      paddingVertical: 14,
                      alignItems: "center",
                      marginTop: 6,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: "700",
                        color:
                          selectedMood && sleep && stress && energy
                            ? "#FFFFFF"
                            : colors.mutedForeground,
                      }}
                    >
                      Save Check-in
                    </Text>
                  </LinearGradient>
                </Pressable>
              </>
            )}
          </View>

          {/* Today's tasks */}
          <View style={cardStyle(colors)}>
            <View style={cardHeaderStyle}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    backgroundColor: colors.accent + "20",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Feather name="clipboard" size={14} color={colors.accent} />
                </View>
                <Text style={cardTitleStyle(colors)}>Today's Focus</Text>
              </View>
              <Pressable onPress={() => router.push("/(tabs)/careplan")} hitSlop={8}>
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.primary,
                    fontWeight: "600",
                  }}
                >
                  View all
                </Text>
              </Pressable>
            </View>

            {pendingApts.length === 0 && pendingTasks.length === 0 ? (
              <View
                style={{
                  alignItems: "center",
                  paddingVertical: 20,
                  gap: 6,
                }}
              >
                <Ionicons
                  name="checkmark-done-circle-outline"
                  size={32}
                  color={colors.mutedForeground}
                />
                <Text style={{ fontSize: 14, color: colors.mutedForeground }}>
                  Nothing pending. Nice work.
                </Text>
                <Pressable onPress={() => router.push("/(tabs)/careplan")}>
                  <Text
                    style={{
                      fontSize: 13,
                      color: colors.primary,
                      fontWeight: "600",
                      marginTop: 4,
                    }}
                  >
                    Add to care plan
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={{ gap: 2 }}>
                {pendingApts.map((apt, i) => (
                  <View
                    key={apt.id}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      paddingVertical: 10,
                      borderBottomWidth: i < pendingApts.length + pendingTasks.length - 1 ? 1 : 0,
                      borderBottomColor: colors.border,
                    }}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        backgroundColor: colors.accent + "18",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Feather name="calendar" size={15} color={colors.accent} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>
                        {apt.title}
                      </Text>
                      {(apt.date || apt.time) && (
                        <Text
                          style={{
                            fontSize: 12,
                            color: colors.mutedForeground,
                            marginTop: 1,
                          }}
                        >
                          {[apt.date, apt.time].filter(Boolean).join(" at ")}
                        </Text>
                      )}
                    </View>
                  </View>
                ))}
                {pendingTasks.map((task, i) => (
                  <View
                    key={task.id}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      paddingVertical: 10,
                      borderBottomWidth: i < pendingTasks.length - 1 ? 1 : 0,
                      borderBottomColor: colors.border,
                    }}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        backgroundColor: colors.primaryLight,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Feather name="check-square" size={15} color={colors.primary} />
                    </View>
                    <Text
                      style={{ flex: 1, fontSize: 14, fontWeight: "500", color: colors.foreground }}
                    >
                      {task.title}
                    </Text>
                    <View
                      style={{
                        paddingHorizontal: 7,
                        paddingVertical: 2,
                        borderRadius: 6,
                        backgroundColor:
                          task.priority === "high"
                            ? colors.accent + "20"
                            : task.priority === "medium"
                              ? colors.warning + "20"
                              : colors.primaryLight,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 10,
                          fontWeight: "700",
                          color:
                            task.priority === "high"
                              ? colors.accent
                              : task.priority === "medium"
                                ? colors.warning
                                : colors.primary,
                          textTransform: "uppercase",
                          letterSpacing: 0.4,
                        }}
                      >
                        {task.priority}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* AI companion prompt */}
          <Pressable
            onPress={() => router.push("/(tabs)/support")}
            style={{
              borderRadius: colors.radius,
              overflow: "hidden",
            }}
          >
            <LinearGradient
              colors={[colors.primaryLight, colors.primaryLight]}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
                padding: 18,
                borderWidth: 1.5,
                borderColor: colors.primary + "40",
                borderRadius: colors.radius,
              }}
            >
              <View
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 23,
                  backgroundColor: colors.primary + "25",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: "700",
                    color: colors.primary,
                    marginBottom: 2,
                  }}
                >
                  Talk to your companion
                </Text>
                <Text style={{ fontSize: 13, color: colors.mutedForeground, lineHeight: 18 }}>
                  Share how you're feeling. No judgment, always here.
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.primary} />
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function MetricScale({
  label,
  value,
  onChange,
  low,
  high,
  colors,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  low: string;
  high: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={{ marginBottom: 16 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginBottom: 8,
        }}
      >
        <Text style={metricLabelStyle(colors)}>{label}</Text>
        {value > 0 && (
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: colors.primary,
            }}
          >
            {value}/5
          </Text>
        )}
      </View>
      <View style={{ flexDirection: "row", gap: 5 }}>
        {[1, 2, 3, 4, 5].map((v) => {
          const sel = value === v;
          const filled = value >= v;
          return (
            <Pressable
              key={v}
              onPress={() => onChange(v)}
              style={{
                flex: 1,
                height: 38,
                borderRadius: 9,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: filled ? colors.primary + (sel ? "FF" : "50") : colors.secondary,
                borderWidth: sel ? 0 : 1,
                borderColor: filled ? "transparent" : colors.border,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "700",
                  color: filled ? "#FFFFFF" : colors.mutedForeground,
                }}
              >
                {v}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginTop: 4,
        }}
      >
        <Text style={{ fontSize: 10, color: colors.mutedForeground }}>{low}</Text>
        <Text style={{ fontSize: 10, color: colors.mutedForeground }}>{high}</Text>
      </View>
    </View>
  );
}

// Shared style helpers
function cardStyle(colors: ReturnType<typeof useColors>) {
  return {
    backgroundColor: colors.card,
    borderRadius: colors.radius,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 0,
  } as const;
}

const cardHeaderStyle = {
  flexDirection: "row" as const,
  alignItems: "center" as const,
  justifyContent: "space-between" as const,
  marginBottom: 14,
};

function cardTitleStyle(colors: ReturnType<typeof useColors>) {
  return {
    fontSize: 15,
    fontWeight: "700" as const,
    color: colors.foreground,
  };
}

function metricLabelStyle(colors: ReturnType<typeof useColors>) {
  return {
    fontSize: 12,
    fontWeight: "600" as const,
    color: colors.mutedForeground,
    letterSpacing: 0.3,
    marginBottom: 0,
  };
}
