import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  type DiagnosisType,
  type JourneyStage,
  type RelationshipType,
  useApp,
} from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");

type OnboardingData = {
  name: string;
  diagnosisType: DiagnosisType | "";
  relationship: RelationshipType | "";
  journeyStage: JourneyStage | "";
  patientName: string;
};

const DIAGNOSIS_OPTIONS: { value: DiagnosisType; label: string }[] = [
  { value: "cancer", label: "Cancer" },
  { value: "diabetes", label: "Diabetes" },
  { value: "heart_disease", label: "Heart Disease" },
  { value: "dementia", label: "Dementia" },
  { value: "chronic_pain", label: "Chronic Pain" },
  { value: "other", label: "Other Illness" },
];

const RELATIONSHIP_OPTIONS: { value: RelationshipType; label: string }[] = [
  { value: "spouse", label: "Spouse / Partner" },
  { value: "child", label: "Son / Daughter" },
  { value: "parent", label: "Parent" },
  { value: "sibling", label: "Sibling" },
  { value: "friend", label: "Close Friend" },
  { value: "other", label: "Other" },
];

const STAGE_OPTIONS: { value: JourneyStage; label: string; desc: string }[] = [
  {
    value: "new_diagnosis",
    label: "New Diagnosis",
    desc: "Just receiving the news and finding our footing",
  },
  {
    value: "ongoing_treatment",
    label: "Ongoing Treatment",
    desc: "In the middle of active care and appointments",
  },
  {
    value: "recovery",
    label: "Recovery",
    desc: "Treatment is complete, rebuilding daily life",
  },
  {
    value: "palliative",
    label: "Palliative Care",
    desc: "Focused on comfort and quality of life",
  },
];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const [data, setData] = useState<OnboardingData>({
    name: "",
    diagnosisType: "",
    relationship: "",
    journeyStage: "",
    patientName: "",
  });

  function animateNext(toStep: number) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.timing(slideAnim, {
      toValue: -width * toStep,
      duration: 340,
      useNativeDriver: true,
    }).start();
    setStep(toStep);
  }

  function goBack() {
    if (step === 0) return;
    animateNext(step - 1);
  }

  function canAdvance() {
    if (step === 0) return data.name.trim().length > 0;
    if (step === 1) return !!data.diagnosisType;
    if (step === 2) return !!data.relationship;
    if (step === 3) return !!data.journeyStage;
    return true;
  }

  async function handleFinish() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await completeOnboarding({
        name: data.name.trim(),
        diagnosisType: data.diagnosisType as DiagnosisType,
        relationship: data.relationship as RelationshipType,
        journeyStage: data.journeyStage as JourneyStage,
        patientName: data.patientName.trim() || undefined,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(tabs)");
    } finally {
      setIsSubmitting(false);
    }
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: insets.top + 16,
      paddingHorizontal: 24,
      paddingBottom: 8,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    progressRow: {
      flexDirection: "row",
      gap: 6,
    },
    progressDot: {
      height: 4,
      borderRadius: 2,
    },
    slidesWrapper: {
      flex: 1,
      overflow: "hidden",
    },
    slidesInner: {
      flexDirection: "row",
      width: width * 4,
    },
    slide: {
      width,
      paddingHorizontal: 28,
      paddingTop: 32,
    },
    stepLabel: {
      fontSize: 12,
      fontWeight: "600" as const,
      letterSpacing: 1.2,
      textTransform: "uppercase" as const,
      color: colors.primary,
      marginBottom: 12,
    },
    title: {
      fontSize: 28,
      fontWeight: "700" as const,
      color: colors.foreground,
      marginBottom: 8,
      lineHeight: 36,
    },
    subtitle: {
      fontSize: 16,
      color: colors.mutedForeground,
      marginBottom: 32,
      lineHeight: 24,
    },
    optionsGrid: {
      gap: 10,
    },
    optionCard: {
      borderRadius: colors.radius,
      borderWidth: 2,
      padding: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    optionText: {
      fontSize: 16,
      fontWeight: "500" as const,
    },
    optionDesc: {
      fontSize: 13,
      marginTop: 3,
    },
    input: {
      borderRadius: colors.radius,
      borderWidth: 1.5,
      paddingHorizontal: 16,
      paddingVertical: 14,
      fontSize: 18,
      fontWeight: "500" as const,
      marginBottom: 12,
    },
    footer: {
      paddingHorizontal: 24,
      paddingBottom: insets.bottom + 24,
      gap: 12,
    },
    continueBtn: {
      borderRadius: colors.radius,
      paddingVertical: 16,
      alignItems: "center",
    },
    continueBtnText: {
      fontSize: 16,
      fontWeight: "700" as const,
      color: "#FFFFFF",
    },
  });

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.header}>
        <Pressable onPress={goBack} hitSlop={8}>
          {step > 0 ? (
            <Feather name="arrow-left" size={22} color={colors.foreground} />
          ) : (
            <View style={{ width: 22 }} />
          )}
        </Pressable>
        <View style={styles.progressRow}>
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                {
                  width: i === step ? 24 : 8,
                  backgroundColor: i <= step ? colors.primary : colors.border,
                },
              ]}
            />
          ))}
        </View>
        <View style={{ width: 22 }} />
      </View>

      <View style={styles.slidesWrapper}>
        <Animated.View
          style={[
            styles.slidesInner,
            { transform: [{ translateX: slideAnim }] },
          ]}
        >
          {/* Step 0: Your name */}
          <ScrollView style={styles.slide} keyboardShouldPersistTaps="handled">
            <Text style={styles.stepLabel}>Welcome</Text>
            <Text style={styles.title}>You're not{"\n"}doing this alone</Text>
            <Text style={styles.subtitle}>
              Aftercare is here for you — the one holding everything together.
              Let's start with your name.
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: data.name ? colors.primary : colors.border,
                  color: colors.foreground,
                  backgroundColor: colors.card,
                },
              ]}
              placeholder="Your first name"
              placeholderTextColor={colors.mutedForeground}
              value={data.name}
              onChangeText={(t) => setData({ ...data, name: t })}
              autoCapitalize="words"
              autoFocus
            />
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  color: colors.foreground,
                  backgroundColor: colors.card,
                },
              ]}
              placeholder="Their name (optional)"
              placeholderTextColor={colors.mutedForeground}
              value={data.patientName}
              onChangeText={(t) => setData({ ...data, patientName: t })}
              autoCapitalize="words"
            />
          </ScrollView>

          {/* Step 1: Diagnosis */}
          <ScrollView style={styles.slide} keyboardShouldPersistTaps="handled">
            <Text style={styles.stepLabel}>Their Condition</Text>
            <Text style={styles.title}>What are they{"\n"}dealing with?</Text>
            <Text style={styles.subtitle}>
              This helps us tailor your resources and guidance.
            </Text>
            <View style={styles.optionsGrid}>
              {DIAGNOSIS_OPTIONS.map((opt) => {
                const selected = data.diagnosisType === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    style={[
                      styles.optionCard,
                      {
                        borderColor: selected
                          ? colors.primary
                          : colors.border,
                        backgroundColor: selected
                          ? colors.primary + "15"
                          : colors.card,
                      },
                    ]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setData({ ...data, diagnosisType: opt.value });
                    }}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: selected
                            ? colors.primary
                            : colors.foreground,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {selected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color={colors.primary}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          {/* Step 2: Relationship */}
          <ScrollView style={styles.slide} keyboardShouldPersistTaps="handled">
            <Text style={styles.stepLabel}>Your Role</Text>
            <Text style={styles.title}>Who are you{"\n"}to them?</Text>
            <Text style={styles.subtitle}>
              Your relationship shapes the kind of support you need.
            </Text>
            <View style={styles.optionsGrid}>
              {RELATIONSHIP_OPTIONS.map((opt) => {
                const selected = data.relationship === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    style={[
                      styles.optionCard,
                      {
                        borderColor: selected
                          ? colors.primary
                          : colors.border,
                        backgroundColor: selected
                          ? colors.primary + "15"
                          : colors.card,
                      },
                    ]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setData({ ...data, relationship: opt.value });
                    }}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: selected
                            ? colors.primary
                            : colors.foreground,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {selected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color={colors.primary}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          {/* Step 3: Journey stage */}
          <ScrollView style={styles.slide} keyboardShouldPersistTaps="handled">
            <Text style={styles.stepLabel}>Journey Stage</Text>
            <Text style={styles.title}>Where are you{"\n"}in this journey?</Text>
            <Text style={styles.subtitle}>
              Each stage brings different challenges. We're here for all of
              them.
            </Text>
            <View style={styles.optionsGrid}>
              {STAGE_OPTIONS.map((opt) => {
                const selected = data.journeyStage === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    style={[
                      styles.optionCard,
                      {
                        borderColor: selected
                          ? colors.primary
                          : colors.border,
                        backgroundColor: selected
                          ? colors.primary + "15"
                          : colors.card,
                        flexDirection: "column",
                        alignItems: "flex-start",
                      },
                    ]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setData({ ...data, journeyStage: opt.value });
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        width: "100%",
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          {
                            color: selected
                              ? colors.primary
                              : colors.foreground,
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                      {selected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={22}
                          color={colors.primary}
                        />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.optionDesc,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {opt.desc}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={[
            styles.continueBtn,
            {
              backgroundColor: canAdvance()
                ? colors.primary
                : colors.muted,
            },
          ]}
          onPress={() => {
            if (!canAdvance()) return;
            if (step < 3) {
              animateNext(step + 1);
            } else {
              handleFinish();
            }
          }}
          disabled={!canAdvance() || isSubmitting}
        >
          <Text
            style={[
              styles.continueBtnText,
              {
                color: canAdvance()
                  ? "#FFFFFF"
                  : colors.mutedForeground,
              },
            ]}
          >
            {step === 3 ? "Get Started" : "Continue"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
