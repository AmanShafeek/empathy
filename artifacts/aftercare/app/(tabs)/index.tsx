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
  { value: 1, icon: "sad-outline", label: "Struggling" },
  { value: 2, icon: "sad-outline", label: "Low" },
  { value: 3, icon: "ellipsis-horizontal-outline", label: "Okay" },
  { value: 4, icon: "happy-outline", label: "Good" },
  { value: 5, icon: "happy-outline", label: "Great" },
] as const;

function getGreeting(name: string) {
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${name}`;
  if (hour < 17) return `Good afternoon, ${name}`;
  return `Good evening, ${name}`;
}

function getMomentOfDay() {
  const day = new Date().getDay();
  return MICRO_MOMENTS[day % MICRO_MOMENTS.length] ?? MICRO_MOMENTS[0];
}

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function TodayScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, carePlan } = useApp();
  const { todayLog, logCheckIn, hasCheckedInToday, burnoutScore } =
    useBurnout();

  const [selectedMood, setSelectedMood] = useState<number>(
    todayLog?.mood ?? 0
  );
  const [checkinExpanded, setCheckinExpanded] = useState(!hasCheckedInToday);
  const [sleep, setSleep] = useState<number>(todayLog?.sleep ?? 0);
  const [stress, setStress] = useState<number>(todayLog?.stress ?? 0);
  const [energy, setEnergy] = useState<number>(todayLog?.energy ?? 0);

  const pendingTasks = carePlan.tasks.filter((t) => !t.done).slice(0, 3);
  const pendingApts = carePlan.appointments
    .filter((a) => !a.done)
    .slice(0, 2);
  const microMoment = getMomentOfDay();

  const burnoutLevel =
    burnoutScore < 30 ? "Low" : burnoutScore < 60 ? "Moderate" : "High";
  const burnoutColor =
    burnoutScore < 30
      ? colors.success
      : burnoutScore < 60
        ? colors.warning
        : colors.accent;

  async function handleCheckin() {
    if (!selectedMood || !sleep || !stress || !energy) return;
    await logCheckIn({ mood: selectedMood, sleep, stress, energy });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCheckinExpanded(false);
  }

  const topPad =
    Platform.OS === "web" ? 67 : insets.top;
  const bottomPad =
    Platform.OS === "web" ? 34 : insets.bottom;

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollContent: {
      paddingTop: topPad + 20,
      paddingBottom: bottomPad + 100,
      paddingHorizontal: 20,
      gap: 16,
    },
    greeting: {
      fontSize: 26,
      fontWeight: "700" as const,
      color: colors.foreground,
      marginBottom: 2,
    },
    date: {
      fontSize: 14,
      color: colors.mutedForeground,
      marginBottom: 4,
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
      marginBottom: 14,
    },
    moodRow: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    moodBtn: {
      alignItems: "center",
      padding: 10,
      borderRadius: 10,
      flex: 1,
    },
    moodLabel: {
      fontSize: 10,
      marginTop: 4,
      fontWeight: "500" as const,
    },
    scaleRow: {
      flexDirection: "row",
      gap: 6,
      marginBottom: 14,
    },
    scaleBtn: {
      flex: 1,
      aspectRatio: 1,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
    },
    scaleBtnText: {
      fontSize: 14,
      fontWeight: "700" as const,
    },
    submitBtn: {
      borderRadius: colors.radius,
      paddingVertical: 14,
      alignItems: "center",
      marginTop: 8,
    },
    submitBtnText: {
      color: "#FFFFFF",
      fontWeight: "700" as const,
      fontSize: 15,
    },
    taskRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
      gap: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    taskText: {
      flex: 1,
      fontSize: 15,
      color: colors.foreground,
    },
    burnoutRing: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
    },
    burnoutScore: {
      fontSize: 40,
      fontWeight: "800" as const,
    },
    momentCard: {
      borderRadius: colors.radius + 2,
      padding: 22,
      overflow: "hidden",
    },
    momentText: {
      fontSize: 16,
      fontWeight: "500" as const,
      color: "#FFFFFF",
      lineHeight: 24,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 4,
    },
    emptyText: {
      fontSize: 14,
      color: colors.mutedForeground,
      textAlign: "center" as const,
      paddingVertical: 16,
    },
    aptRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 12,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    checkinDoneRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text style={styles.greeting}>
            {getGreeting(profile?.name ?? "there")}
          </Text>
          <Text style={styles.date}>{formatDate()}</Text>
        </View>

        {/* Micro moment */}
        <LinearGradient
          colors={[colors.primary, colors.primary + "CC"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.momentCard}
        >
          <Text
            style={{
              fontSize: 10,
              fontWeight: "700" as const,
              color: "rgba(255,255,255,0.7)",
              letterSpacing: 1,
              textTransform: "uppercase" as const,
              marginBottom: 8,
            }}
          >
            A moment for you
          </Text>
          <Text style={styles.momentText}>{microMoment}</Text>
        </LinearGradient>

        {/* Daily Check-in */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.cardTitle}>Daily Check-in</Text>
            {hasCheckedInToday && (
              <Pressable onPress={() => setCheckinExpanded(!checkinExpanded)}>
                <Feather
                  name={checkinExpanded ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={colors.mutedForeground}
                />
              </Pressable>
            )}
          </View>

          {hasCheckedInToday && !checkinExpanded ? (
            <View style={styles.checkinDoneRow}>
              <Ionicons
                name="checkmark-circle"
                size={22}
                color={colors.primary}
              />
              <Text style={{ fontSize: 15, color: colors.foreground }}>
                Check-in complete for today
              </Text>
            </View>
          ) : (
            <>
              <Text
                style={{
                  fontSize: 14,
                  color: colors.mutedForeground,
                  marginBottom: 12,
                }}
              >
                How are you feeling?
              </Text>
              <View style={styles.moodRow}>
                {MOOD_OPTIONS.map((opt) => {
                  const selected = selectedMood === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      style={[
                        styles.moodBtn,
                        {
                          backgroundColor: selected
                            ? colors.primary + "20"
                            : "transparent",
                        },
                      ]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setSelectedMood(opt.value);
                      }}
                    >
                      <Ionicons
                        name={opt.icon as any}
                        size={28}
                        color={selected ? colors.primary : colors.mutedForeground}
                      />
                      <Text
                        style={[
                          styles.moodLabel,
                          {
                            color: selected
                              ? colors.primary
                              : colors.mutedForeground,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={{ marginTop: 16 }}>
                {(
                  [
                    {
                      label: "Sleep Quality",
                      value: sleep,
                      set: setSleep,
                      labels: ["Poor", "Low", "Fair", "Good", "Great"],
                    },
                    {
                      label: "Stress Level",
                      value: stress,
                      set: setStress,
                      labels: ["None", "Low", "Medium", "High", "Very High"],
                    },
                    {
                      label: "Energy Level",
                      value: energy,
                      set: setEnergy,
                      labels: ["Depleted", "Low", "Fair", "Good", "High"],
                    },
                  ] as const
                ).map((metric) => (
                  <View key={metric.label} style={{ marginBottom: 14 }}>
                    <Text
                      style={{
                        fontSize: 13,
                        color: colors.mutedForeground,
                        marginBottom: 6,
                        fontWeight: "500" as const,
                      }}
                    >
                      {metric.label}
                    </Text>
                    <View style={styles.scaleRow}>
                      {[1, 2, 3, 4, 5].map((v) => {
                        const sel = metric.value === v;
                        return (
                          <Pressable
                            key={v}
                            style={[
                              styles.scaleBtn,
                              {
                                backgroundColor: sel
                                  ? colors.primary
                                  : colors.secondary,
                              },
                            ]}
                            onPress={() => {
                              Haptics.selectionAsync();
                              metric.set(v as any);
                            }}
                          >
                            <Text
                              style={[
                                styles.scaleBtnText,
                                {
                                  color: sel
                                    ? "#FFFFFF"
                                    : colors.mutedForeground,
                                },
                              ]}
                            >
                              {v}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ))}
              </View>

              <Pressable
                style={[
                  styles.submitBtn,
                  {
                    backgroundColor:
                      selectedMood && sleep && stress && energy
                        ? colors.primary
                        : colors.muted,
                  },
                ]}
                onPress={handleCheckin}
                disabled={!selectedMood || !sleep || !stress || !energy}
              >
                <Text
                  style={[
                    styles.submitBtnText,
                    {
                      color:
                        selectedMood && sleep && stress && energy
                          ? "#FFFFFF"
                          : colors.mutedForeground,
                    },
                  ]}
                >
                  Save Check-in
                </Text>
              </Pressable>
            </>
          )}
        </View>

        {/* Burnout Overview */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Burnout Risk</Text>
          <View style={styles.burnoutRing}>
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                borderWidth: 6,
                borderColor: burnoutColor,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={[styles.burnoutScore, { color: burnoutColor }]}>
                {burnoutScore}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "700" as const,
                  color: burnoutColor,
                  marginBottom: 4,
                }}
              >
                {burnoutLevel} Risk
              </Text>
              <Text
                style={{ fontSize: 13, color: colors.mutedForeground, lineHeight: 18 }}
              >
                {burnoutScore < 30
                  ? "You're pacing yourself well. Keep it up."
                  : burnoutScore < 60
                    ? "Signs of strain are building. Make time for yourself."
                    : "You need rest. Please reach out for support."}
              </Text>
            </View>
          </View>
        </View>

        {/* Today's Tasks */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.cardTitle}>Today's Focus</Text>
            <Pressable onPress={() => router.push("/(tabs)/careplan")}>
              <Text style={{ fontSize: 13, color: colors.primary, fontWeight: "600" as const }}>
                View all
              </Text>
            </Pressable>
          </View>

          {pendingApts.length === 0 && pendingTasks.length === 0 ? (
            <Text style={styles.emptyText}>
              No pending items. Add some in Care Plan.
            </Text>
          ) : (
            <>
              {pendingApts.map((apt) => (
                <View key={apt.id} style={styles.aptRow}>
                  <Feather
                    name="calendar"
                    size={18}
                    color={colors.accent}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.taskText}>{apt.title}</Text>
                    <Text
                      style={{ fontSize: 12, color: colors.mutedForeground }}
                    >
                      {apt.date}
                      {apt.time ? ` at ${apt.time}` : ""}
                    </Text>
                  </View>
                </View>
              ))}
              {pendingTasks.map((task) => (
                <View key={task.id} style={styles.taskRow}>
                  <Feather
                    name="check-square"
                    size={18}
                    color={colors.primary}
                  />
                  <Text style={styles.taskText}>{task.title}</Text>
                </View>
              ))}
            </>
          )}
        </View>

        {/* AI Companion prompt */}
        <Pressable
          onPress={() => router.push("/(tabs)/support")}
          style={[
            styles.card,
            {
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              borderColor: colors.primary + "40",
              backgroundColor: colors.primary + "08",
            },
          ]}
        >
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.primary + "20",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={22}
              color={colors.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 15,
                fontWeight: "600" as const,
                color: colors.foreground,
                marginBottom: 2,
              }}
            >
              Talk to your companion
            </Text>
            <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
              Share how you're feeling. No judgment.
            </Text>
          </View>
          <Feather
            name="chevron-right"
            size={18}
            color={colors.mutedForeground}
          />
        </Pressable>
      </ScrollView>
    </View>
  );
}
