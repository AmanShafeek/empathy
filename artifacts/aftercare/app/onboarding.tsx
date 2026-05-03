import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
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
import { useSecurity } from "@/context/SecurityContext";
import { useColors } from "@/hooks/useColors";

const { width } = Dimensions.get("window");

type OnboardingData = {
  name: string;
  diagnosisType: DiagnosisType | "";
  relationship: RelationshipType | "";
  journeyStage: JourneyStage | "";
  patientName: string;
};

const DIAGNOSIS_OPTIONS: { value: DiagnosisType; label: string; icon: string }[] = [
  { value: "cancer", label: "Cancer", icon: "ribbon-outline" },
  { value: "diabetes", label: "Diabetes", icon: "water-outline" },
  { value: "heart_disease", label: "Heart Disease", icon: "heart-outline" },
  { value: "dementia", label: "Dementia", icon: "fitness-outline" },
  { value: "chronic_pain", label: "Chronic Pain", icon: "pulse-outline" },
  { value: "other", label: "Other Illness", icon: "medical-outline" },
];

const RELATIONSHIP_OPTIONS: { value: RelationshipType; label: string; icon: string }[] = [
  { value: "spouse", label: "Spouse / Partner", icon: "heart-outline" },
  { value: "child", label: "Son / Daughter", icon: "person-outline" },
  { value: "parent", label: "Parent", icon: "people-outline" },
  { value: "sibling", label: "Sibling", icon: "people-outline" },
  { value: "friend", label: "Close Friend", icon: "hand-left-outline" },
  { value: "other", label: "Other", icon: "ellipsis-horizontal-outline" },
];

const STAGE_OPTIONS: { value: JourneyStage; label: string; desc: string; icon: string }[] = [
  {
    value: "new_diagnosis",
    label: "New Diagnosis",
    desc: "Just received the news, finding our footing",
    icon: "compass-outline",
  },
  {
    value: "ongoing_treatment",
    label: "Ongoing Treatment",
    desc: "In the middle of active care and appointments",
    icon: "medkit-outline",
  },
  {
    value: "recovery",
    label: "Recovery",
    desc: "Treatment complete, rebuilding daily life",
    icon: "sunny-outline",
  },
  {
    value: "palliative",
    label: "Palliative Care",
    desc: "Focused on comfort and quality of life",
    icon: "leaf-outline",
  },
];

const TOTAL_STEPS = 5;
const PIN_LENGTH = 4;

const PAD_KEYS: Array<{ label: string; value: string } | null> = [
  { label: "1", value: "1" }, { label: "2", value: "2" }, { label: "3", value: "3" },
  { label: "4", value: "4" }, { label: "5", value: "5" }, { label: "6", value: "6" },
  { label: "7", value: "7" }, { label: "8", value: "8" }, { label: "9", value: "9" },
  null,                        { label: "0", value: "0" }, { label: "⌫", value: "del" },
];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useApp();
  const { setupPin, hasBiometrics, biometricType, toggleBiometrics } = useSecurity();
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

  // PIN setup state
  const [pinStep, setPinStep] = useState<"choose" | "create" | "confirm">("choose");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinEnabled, setPinEnabled] = useState(false);
  const [bioEnabled, setBioEnabled] = useState(false);

  function animateNext(toStep: number) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(slideAnim, {
      toValue: -width * toStep,
      useNativeDriver: true,
      tension: 68,
      friction: 11,
    }).start();
    setStep(toStep);
  }

  function canAdvance() {
    if (step === 0) return data.name.trim().length > 0;
    if (step === 1) return !!data.diagnosisType;
    if (step === 2) return !!data.relationship;
    if (step === 3) return !!data.journeyStage;
    if (step === 4) return true; // security step always skippable
    return true;
  }

  async function handleFinish(skippedPin = false) {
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

      if (!skippedPin && pinEnabled && newPin.length === PIN_LENGTH) {
        await setupPin(newPin);
        if (bioEnabled && hasBiometrics) {
          await toggleBiometrics();
        }
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(tabs)");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handlePinKey(value: string) {
    const isCreating = pinStep === "create";
    const current = isCreating ? newPin : confirmPin;
    const setter = isCreating ? setNewPin : setConfirmPin;

    if (value === "del") {
      setter(current.slice(0, -1));
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      return;
    }
    if (current.length >= PIN_LENGTH) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const next = current + value;
    setter(next);

    if (next.length === PIN_LENGTH) {
      setTimeout(() => {
        if (isCreating) {
          setPinStep("confirm");
        } else {
          if (next === newPin) {
            setPinEnabled(true);
            setPinError("");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          } else {
            setPinError("PINs don't match. Try again.");
            setConfirmPin("");
            setNewPin("");
            setPinStep("create");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          }
        }
      }, 80);
    }
  }

  const topPad = Platform.OS === "web" ? 44 : insets.top;
  const bottomPad = Platform.OS === "web" ? 24 : insets.bottom;

  const activePin = pinStep === "create" ? newPin : confirmPin;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Decorative header */}
      <LinearGradient
        colors={[colors.primary, "#3A6650"]}
        style={{
          paddingTop: topPad + 16,
          paddingBottom: 28,
          paddingHorizontal: 24,
          alignItems: "center",
          gap: 10,
        }}
      >
        <View
          style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: "rgba(255,255,255,0.18)",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 4,
          }}
        >
          <Ionicons name="leaf" size={28} color="#FFFFFF" />
        </View>
        <Text
          style={{
            color: "#FFFFFF",
            fontSize: 13,
            fontWeight: "800",
            letterSpacing: 2.5,
            textTransform: "uppercase",
          }}
        >
          Aftercare
        </Text>
        <Text
          style={{
            color: "rgba(255,255,255,0.75)",
            fontSize: 14,
            textAlign: "center",
            marginTop: 2,
          }}
        >
          Support for the one holding everything together
        </Text>

        {/* Progress bar */}
        <View style={{ flexDirection: "row", gap: 6, marginTop: 14, alignItems: "center" }}>
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <View
              key={i}
              style={{
                height: 3,
                width: i === step ? 28 : 16,
                borderRadius: 2,
                backgroundColor: i <= step ? "#FFFFFF" : "rgba(255,255,255,0.3)",
              }}
            />
          ))}
        </View>
      </LinearGradient>

      {/* Step label + back */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 24,
          paddingTop: 20,
          paddingBottom: 4,
          gap: 8,
        }}
      >
        {step > 0 && (
          <Pressable
            onPress={() => {
              if (step === 4) {
                setPinStep("choose");
                setNewPin("");
                setConfirmPin("");
                setPinError("");
                setPinEnabled(false);
              }
              animateNext(step - 1);
            }}
            hitSlop={10}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: colors.secondary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Feather name="arrow-left" size={16} color={colors.foreground} />
          </Pressable>
        )}
        <Text
          style={{
            fontSize: 11,
            fontWeight: "700",
            letterSpacing: 1.2,
            textTransform: "uppercase",
            color: colors.primary,
          }}
        >
          Step {step + 1} of {TOTAL_STEPS}
        </Text>
      </View>

      {/* Slides */}
      <View style={{ flex: 1, overflow: "hidden" }}>
        <Animated.View
          style={{
            flexDirection: "row",
            width: width * TOTAL_STEPS,
            flex: 1,
            transform: [{ translateX: slideAnim }],
          }}
        >
          {/* Step 0: Name */}
          <ScrollView
            style={{ width }}
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12 }}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={slideTitleStyle}>What's your name?</Text>
            <Text style={slideSubtitleStyle(colors)}>
              This is your space. Let's make it feel personal.
            </Text>
            <Text style={inputLabel(colors)}>Your name</Text>
            <TextInput
              style={[inputStyle(colors), data.name ? { borderColor: colors.primary } : {}]}
              placeholder="e.g. Sarah"
              placeholderTextColor={colors.mutedForeground}
              value={data.name}
              onChangeText={(t) => setData({ ...data, name: t })}
              autoCapitalize="words"
              autoFocus
            />
            <Text style={[inputLabel(colors), { marginTop: 8 }]}>
              Their name{" "}
              <Text style={{ color: colors.mutedForeground, fontWeight: "400" }}>(optional)</Text>
            </Text>
            <TextInput
              style={inputStyle(colors)}
              placeholder="The person you're caring for"
              placeholderTextColor={colors.mutedForeground}
              value={data.patientName}
              onChangeText={(t) => setData({ ...data, patientName: t })}
              autoCapitalize="words"
            />
          </ScrollView>

          {/* Step 1: Diagnosis */}
          <ScrollView
            style={{ width }}
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 20 }}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={slideTitleStyle}>What are they{"\n"}dealing with?</Text>
            <Text style={slideSubtitleStyle(colors)}>Helps us tailor your resources and guidance.</Text>
            <View style={{ gap: 9 }}>
              {DIAGNOSIS_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  label={opt.label}
                  icon={opt.icon as any}
                  selected={data.diagnosisType === opt.value}
                  onPress={() => { Haptics.selectionAsync(); setData({ ...data, diagnosisType: opt.value }); }}
                  colors={colors}
                />
              ))}
            </View>
          </ScrollView>

          {/* Step 2: Relationship */}
          <ScrollView
            style={{ width }}
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 20 }}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={slideTitleStyle}>Who are you{"\n"}to them?</Text>
            <Text style={slideSubtitleStyle(colors)}>Your relationship shapes the support you need most.</Text>
            <View style={{ gap: 9 }}>
              {RELATIONSHIP_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  label={opt.label}
                  icon={opt.icon as any}
                  selected={data.relationship === opt.value}
                  onPress={() => { Haptics.selectionAsync(); setData({ ...data, relationship: opt.value }); }}
                  colors={colors}
                />
              ))}
            </View>
          </ScrollView>

          {/* Step 3: Journey stage */}
          <ScrollView
            style={{ width }}
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 20 }}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={slideTitleStyle}>Where are you{"\n"}in this journey?</Text>
            <Text style={slideSubtitleStyle(colors)}>Each stage brings its own challenges. We're here for all of them.</Text>
            <View style={{ gap: 9 }}>
              {STAGE_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  label={opt.label}
                  subtitle={opt.desc}
                  icon={opt.icon as any}
                  selected={data.journeyStage === opt.value}
                  onPress={() => { Haptics.selectionAsync(); setData({ ...data, journeyStage: opt.value }); }}
                  colors={colors}
                />
              ))}
            </View>
          </ScrollView>

          {/* Step 4: Security */}
          <ScrollView
            style={{ width }}
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 20 }}
            keyboardShouldPersistTaps="handled"
          >
            {pinStep === "choose" && !pinEnabled ? (
              <>
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: colors.primaryLight,
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 16,
                  }}
                >
                  <Ionicons name="lock-closed-outline" size={30} color={colors.primary} />
                </View>
                <Text style={slideTitleStyle}>Protect{"\n"}your privacy</Text>
                <Text style={slideSubtitleStyle(colors)}>
                  Your data stays on your device. A PIN adds an extra layer of protection so only you can access your care information.
                </Text>

                <View style={{ gap: 10 }}>
                  <OptionCard
                    label="Set up a PIN"
                    subtitle="4-digit code to unlock the app"
                    icon="keypad-outline"
                    selected={false}
                    onPress={() => { Haptics.selectionAsync(); setPinStep("create"); }}
                    colors={colors}
                    rightElement={<Feather name="chevron-right" size={16} color={colors.primary} />}
                  />
                  {hasBiometrics && (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                        paddingHorizontal: 14,
                        paddingVertical: 12,
                        borderRadius: 12,
                        backgroundColor: colors.secondary,
                        borderWidth: 1,
                        borderColor: colors.border,
                      }}
                    >
                      <Ionicons
                        name="information-circle-outline"
                        size={16}
                        color={colors.mutedForeground}
                      />
                      <Text
                        style={{ flex: 1, fontSize: 13, color: colors.mutedForeground, lineHeight: 18 }}
                      >
                        {biometricType} can be enabled after setting a PIN
                      </Text>
                    </View>
                  )}
                </View>
              </>
            ) : pinEnabled ? (
              /* PIN confirmed — show success + biometrics option */
              <View style={{ alignItems: "center", paddingTop: 20 }}>
                <View
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 36,
                    backgroundColor: colors.primaryLight,
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 16,
                  }}
                >
                  <Ionicons name="checkmark-circle" size={40} color={colors.primary} />
                </View>
                <Text
                  style={{
                    fontSize: 22,
                    fontWeight: "800",
                    color: colors.foreground,
                    textAlign: "center",
                    marginBottom: 8,
                  }}
                >
                  PIN set!
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.mutedForeground,
                    textAlign: "center",
                    lineHeight: 22,
                    marginBottom: 28,
                  }}
                >
                  Your app is protected. You can always change this in Profile → Security.
                </Text>

                {hasBiometrics && (
                  <View style={{ width: "100%", gap: 10 }}>
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "700",
                        color: colors.mutedForeground,
                        textTransform: "uppercase",
                        letterSpacing: 0.8,
                        marginBottom: 4,
                      }}
                    >
                      Also enable {biometricType}?
                    </Text>
                    <OptionCard
                      label={`Enable ${biometricType}`}
                      subtitle={`Unlock instantly with ${biometricType}`}
                      icon={biometricType === "Face ID" ? "scan-outline" : "finger-print-outline"}
                      selected={bioEnabled}
                      onPress={() => { Haptics.selectionAsync(); setBioEnabled(!bioEnabled); }}
                      colors={colors}
                    />
                  </View>
                )}
              </View>
            ) : (
              /* PIN creation pad */
              <View style={{ alignItems: "center", paddingTop: 8 }}>
                <Text
                  style={{
                    fontSize: 22,
                    fontWeight: "800",
                    color: colors.foreground,
                    marginBottom: 6,
                    textAlign: "center",
                  }}
                >
                  {pinStep === "create" ? "Create a PIN" : "Confirm your PIN"}
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: colors.mutedForeground,
                    marginBottom: 28,
                    textAlign: "center",
                  }}
                >
                  {pinStep === "create"
                    ? "Enter a 4-digit PIN"
                    : "Re-enter your PIN to confirm"}
                </Text>

                {pinError ? (
                  <Text
                    style={{
                      fontSize: 13,
                      color: colors.accent,
                      fontWeight: "600",
                      marginBottom: 16,
                    }}
                  >
                    {pinError}
                  </Text>
                ) : null}

                {/* Dots */}
                <View style={{ flexDirection: "row", gap: 18, marginBottom: 36 }}>
                  {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                    <View
                      key={i}
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 8,
                        backgroundColor: i < activePin.length ? colors.primary : "transparent",
                        borderWidth: 2,
                        borderColor: i < activePin.length ? colors.primary : colors.border,
                      }}
                    />
                  ))}
                </View>

                {/* Number pad */}
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
                  {PAD_KEYS.map((key, idx) => {
                    if (!key) return <View key={idx} style={{ width: 68, height: 68 }} />;
                    const isDel = key.value === "del";
                    return (
                      <Pressable
                        key={idx}
                        onPress={() => handlePinKey(key.value)}
                        style={({ pressed }) => ({
                          width: 68,
                          height: 68,
                          borderRadius: 34,
                          backgroundColor: pressed ? colors.primary : colors.card,
                          borderWidth: 1,
                          borderColor: colors.border,
                          alignItems: "center",
                          justifyContent: "center",
                          opacity: pressed ? 0.9 : 1,
                        })}
                      >
                        {isDel ? (
                          <Feather name="delete" size={20} color={colors.foreground} />
                        ) : (
                          <Text
                            style={{
                              fontSize: 24,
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

                <Pressable
                  onPress={() => {
                    setPinStep("choose");
                    setNewPin("");
                    setConfirmPin("");
                    setPinError("");
                  }}
                  style={{ marginTop: 20 }}
                >
                  <Text style={{ fontSize: 14, color: colors.mutedForeground }}>
                    Cancel
                  </Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </Animated.View>
      </View>

      {/* Footer */}
      <View
        style={{
          paddingHorizontal: 24,
          paddingBottom: bottomPad + 20,
          paddingTop: 12,
          gap: 10,
        }}
      >
        {/* Skip security (only show on step 4 in initial choose state) */}
        {step === 4 && !pinEnabled && pinStep !== "create" && pinStep !== "confirm" && (
          <Pressable
            onPress={() => handleFinish(true)}
            style={{ alignItems: "center", paddingVertical: 6 }}
          >
            <Text style={{ fontSize: 14, color: colors.mutedForeground }}>
              Skip for now
            </Text>
          </Pressable>
        )}

        {/* Main button — hide during pin entry */}
        {!(step === 4 && (pinStep === "create" || pinStep === "confirm") && !pinEnabled) && (
          <Pressable
            onPress={() => {
              if (!canAdvance()) return;
              if (step < TOTAL_STEPS - 1) {
                animateNext(step + 1);
              } else {
                handleFinish(false);
              }
            }}
            disabled={!canAdvance() || isSubmitting}
          >
            <LinearGradient
              colors={
                canAdvance()
                  ? [colors.primary, "#3A6650"]
                  : [colors.muted, colors.muted]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                borderRadius: colors.radius,
                paddingVertical: 16,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: canAdvance() ? "#FFFFFF" : colors.mutedForeground,
                }}
              >
                {step === TOTAL_STEPS - 1 ? "Get Started" : "Continue"}
              </Text>
              {canAdvance() && (
                <Feather
                  name={step === TOTAL_STEPS - 1 ? "check" : "arrow-right"}
                  size={18}
                  color="#FFFFFF"
                />
              )}
            </LinearGradient>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function OptionCard({
  label,
  subtitle,
  icon,
  selected,
  onPress,
  colors,
  rightElement,
}: {
  label: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  selected: boolean;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
  rightElement?: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: colors.radius,
        borderWidth: 2,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.primaryLight : colors.card,
      }}
    >
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          backgroundColor: selected ? colors.primary : colors.secondary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name={icon} size={18} color={selected ? "#FFFFFF" : colors.mutedForeground} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: "600", color: selected ? colors.primary : colors.foreground }}>
          {label}
        </Text>
        {subtitle && (
          <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 2, lineHeight: 17 }}>
            {subtitle}
          </Text>
        )}
      </View>
      {rightElement ?? (
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            borderWidth: 2,
            borderColor: selected ? colors.primary : colors.border,
            backgroundColor: selected ? colors.primary : "transparent",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {selected && <Feather name="check" size={12} color="#FFFFFF" />}
        </View>
      )}
    </Pressable>
  );
}

const slideTitleStyle = {
  fontSize: 26,
  fontWeight: "800" as const,
  color: "#1B1917",
  marginBottom: 6,
  lineHeight: 34 as const,
};

function slideSubtitleStyle(colors: ReturnType<typeof useColors>) {
  return { fontSize: 14, color: colors.mutedForeground, marginBottom: 22, lineHeight: 21 as const };
}

function inputLabel(colors: ReturnType<typeof useColors>) {
  return {
    fontSize: 12,
    fontWeight: "600" as const,
    color: colors.mutedForeground,
    letterSpacing: 0.6,
    textTransform: "uppercase" as const,
    marginBottom: 7,
  };
}

function inputStyle(colors: ReturnType<typeof useColors>) {
  return {
    borderRadius: colors.radius,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontWeight: "500" as const,
    color: colors.foreground,
    backgroundColor: colors.card,
    marginBottom: 16,
  };
}
