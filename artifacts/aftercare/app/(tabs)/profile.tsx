import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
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

const DIAGNOSIS_LABELS: Record<DiagnosisType, string> = {
  cancer: "Cancer",
  diabetes: "Diabetes",
  heart_disease: "Heart Disease",
  dementia: "Dementia",
  chronic_pain: "Chronic Pain",
  other: "Other",
};

const RELATIONSHIP_LABELS: Record<RelationshipType, string> = {
  spouse: "Spouse / Partner",
  child: "Son / Daughter",
  parent: "Parent",
  sibling: "Sibling",
  friend: "Close Friend",
  other: "Other",
};

const STAGE_LABELS: Record<JourneyStage, string> = {
  new_diagnosis: "New Diagnosis",
  ongoing_treatment: "Ongoing Treatment",
  recovery: "Recovery",
  palliative: "Palliative Care",
};

const STAGE_COLORS: Record<JourneyStage, string> = {
  new_diagnosis: "#C07C35",
  ongoing_treatment: "#5B8A72",
  recovery: "#3D7A56",
  palliative: "#8A6B9A",
};

const RESOURCES = [
  { title: "Caregiver Action Network", description: "Resources, support groups, and advocacy", icon: "people-outline" as const },
  { title: "AARP Caregiver Help", description: "Tools, articles, and local connections", icon: "library-outline" as const },
  { title: "National Alliance for Caregiving", description: "Research and policy resources", icon: "heart-outline" as const },
  { title: "BetterHelp for Caregivers", description: "Online therapy and mental health support", icon: "chatbubble-ellipses-outline" as const },
];

const PIN_LENGTH = 4;
const PAD_KEYS: Array<{ label: string; value: string } | null> = [
  { label: "1", value: "1" }, { label: "2", value: "2" }, { label: "3", value: "3" },
  { label: "4", value: "4" }, { label: "5", value: "5" }, { label: "6", value: "6" },
  { label: "7", value: "7" }, { label: "8", value: "8" }, { label: "9", value: "9" },
  null,                        { label: "0", value: "0" }, { label: "⌫", value: "del" },
];

function PinModal({
  mode,
  onSuccess,
  onClose,
  colors,
  insets,
}: {
  mode: "setup" | "verify" | "change";
  onSuccess: (pin?: string) => void;
  onClose: () => void;
  colors: ReturnType<typeof useColors>;
  insets: ReturnType<typeof useSafeAreaInsets>;
}) {
  const { verifyPin } = useSecurity();
  const [pinStep, setPinStep] = useState<"verify" | "create" | "confirm">(
    mode === "verify" ? "verify" : "create"
  );
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [verifyEntry, setVerifyEntry] = useState("");
  const [error, setError] = useState("");

  const activePin = pinStep === "verify" ? verifyEntry : pinStep === "create" ? newPin : confirmPin;

  function handleKey(value: string) {
    const setter =
      pinStep === "verify" ? setVerifyEntry : pinStep === "create" ? setNewPin : setConfirmPin;
    const current = activePin;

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
        if (pinStep === "verify") {
          if (verifyPin(next)) {
            if (mode === "verify") {
              onSuccess();
            } else {
              // change mode — move to create
              setPinStep("create");
              setVerifyEntry("");
              setError("");
            }
          } else {
            setError("Incorrect PIN");
            setVerifyEntry("");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          }
        } else if (pinStep === "create") {
          setPinStep("confirm");
        } else {
          // confirm
          if (next === newPin) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onSuccess(newPin);
          } else {
            setError("PINs don't match. Try again.");
            setNewPin("");
            setConfirmPin("");
            setPinStep("create");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          }
        }
      }, 80);
    }
  }

  const stepTitle =
    pinStep === "verify" ? "Enter current PIN" :
    pinStep === "create" ? (mode === "setup" ? "Create a PIN" : "New PIN") :
    "Confirm your PIN";

  const stepSubtitle =
    pinStep === "verify" ? "Verify your identity first" :
    pinStep === "create" ? "Choose a 4-digit PIN" :
    "Re-enter to confirm";

  return (
    <Modal visible animationType="slide" presentationStyle="formSheet" onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          paddingTop: insets.top + 20,
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 36 }}>
          <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground }}>
            {mode === "setup" ? "Set Up PIN" : mode === "change" ? "Change PIN" : "Verify PIN"}
          </Text>
          <Pressable
            onPress={onClose}
            style={{
              width: 32, height: 32, borderRadius: 16,
              backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center",
            }}
          >
            <Feather name="x" size={16} color={colors.foreground} />
          </Pressable>
        </View>

        <View style={{ flex: 1, alignItems: "center" }}>
          <View
            style={{
              width: 56, height: 56, borderRadius: 28,
              backgroundColor: colors.primaryLight,
              alignItems: "center", justifyContent: "center", marginBottom: 16,
            }}
          >
            <Ionicons name="keypad-outline" size={26} color={colors.primary} />
          </View>

          <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground, marginBottom: 6, textAlign: "center" }}>
            {stepTitle}
          </Text>
          <Text style={{ fontSize: 14, color: colors.mutedForeground, marginBottom: error ? 8 : 28, textAlign: "center" }}>
            {stepSubtitle}
          </Text>
          {error ? (
            <Text style={{ fontSize: 13, color: colors.accent, fontWeight: "600", marginBottom: 20 }}>
              {error}
            </Text>
          ) : null}

          {/* Dot indicators */}
          <View style={{ flexDirection: "row", gap: 18, marginBottom: 36 }}>
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <View
                key={i}
                style={{
                  width: 16, height: 16, borderRadius: 8,
                  backgroundColor: i < activePin.length ? colors.primary : "transparent",
                  borderWidth: 2,
                  borderColor: i < activePin.length ? colors.primary : colors.border,
                }}
              />
            ))}
          </View>

          {/* Number pad */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
            {PAD_KEYS.map((key, idx) => {
              if (!key) return <View key={idx} style={{ width: 72, height: 72 }} />;
              const isDel = key.value === "del";
              return (
                <Pressable
                  key={idx}
                  onPress={() => handleKey(key.value)}
                  style={({ pressed }) => ({
                    width: 72, height: 72, borderRadius: 36,
                    backgroundColor: pressed ? colors.primary : colors.card,
                    borderWidth: 1, borderColor: colors.border,
                    alignItems: "center", justifyContent: "center",
                  })}
                >
                  {isDel ? (
                    <Feather name="delete" size={20} color={colors.foreground} />
                  ) : (
                    <Text style={{ fontSize: 24, fontWeight: "600", color: colors.foreground }}>
                      {key.label}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, resetOnboarding } = useApp();
  const {
    isPinEnabled, isBiometricEnabled, hasBiometrics, biometricType,
    setupPin, disablePin, toggleBiometrics, lock,
  } = useSecurity();

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editName, setEditName] = useState(profile?.name ?? "");
  const [editPatient, setEditPatient] = useState(profile?.patientName ?? "");
  const [pinModal, setPinModal] = useState<"setup" | "change" | "verify" | null>(null);

  const topPad = Platform.OS === "web" ? 0 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const initials = profile?.name
    ? profile.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  const stageColor = profile ? (STAGE_COLORS[profile.journeyStage] ?? colors.primary) : colors.primary;

  async function saveEdit() {
    if (!profile || !editName.trim()) return;
    await updateProfile({ ...profile, name: editName.trim(), patientName: editPatient.trim() || undefined });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setEditModalOpen(false);
  }

  function handleReset() {
    Alert.alert("Reset Profile?", "This will clear all your data and restart onboarding.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: async () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          if (isPinEnabled) await disablePin();
          await resetOnboarding();
        },
      },
    ]);
  }

  function handleDisablePin() {
    Alert.alert("Remove PIN?", "Your app will no longer require a PIN to open.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          await disablePin();
        },
      },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 96 }}
      >
        {/* ── Gradient header ── */}
        <LinearGradient
          colors={[colors.primary, "#3A6650"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingTop: topPad + (Platform.OS === "web" ? 20 : 20),
            paddingBottom: 40,
            paddingHorizontal: 22,
            alignItems: "center",
          }}
        >
          <View
            style={{
              width: 80, height: 80, borderRadius: 40,
              backgroundColor: "rgba(255,255,255,0.25)",
              alignItems: "center", justifyContent: "center",
              marginBottom: 12,
              borderWidth: 3, borderColor: "rgba(255,255,255,0.4)",
            }}
          >
            <Text style={{ fontSize: 30, fontWeight: "800", color: "#FFFFFF" }}>{initials}</Text>
          </View>
          <Text style={{ fontSize: 22, fontWeight: "800", color: "#FFFFFF", marginBottom: 4 }}>
            {profile?.name ?? "Caregiver"}
          </Text>
          {profile?.patientName && (
            <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.8)", marginBottom: 10 }}>
              Caring for {profile.patientName}
            </Text>
          )}
          <Pressable
            onPress={() => { setEditName(profile?.name ?? ""); setEditPatient(profile?.patientName ?? ""); setEditModalOpen(true); }}
            style={{
              flexDirection: "row", alignItems: "center", gap: 6,
              backgroundColor: "rgba(255,255,255,0.2)",
              borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, marginTop: 4,
            }}
          >
            <Feather name="edit-2" size={13} color="#FFFFFF" />
            <Text style={{ fontSize: 13, color: "#FFFFFF", fontWeight: "600" }}>Edit Profile</Text>
          </Pressable>
        </LinearGradient>

        <View style={{ paddingHorizontal: 18, marginTop: -14 }}>
          {/* Stage badge */}
          <View style={{ flexDirection: "row", justifyContent: "center", marginBottom: 18 }}>
            <View
              style={{
                flexDirection: "row", alignItems: "center", gap: 6,
                backgroundColor: colors.card, borderRadius: 20,
                paddingHorizontal: 16, paddingVertical: 8,
                borderWidth: 2, borderColor: stageColor + "40",
              }}
            >
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: stageColor }} />
              <Text style={{ fontSize: 13, fontWeight: "700", color: stageColor }}>
                {profile ? STAGE_LABELS[profile.journeyStage] : ""}
              </Text>
            </View>
          </View>

          {/* Care details */}
          <SectionCard title="Care Details" colors={colors}>
            {[
              { label: "Relationship", value: profile ? RELATIONSHIP_LABELS[profile.relationship] : "—" },
              { label: "Diagnosis", value: profile ? DIAGNOSIS_LABELS[profile.diagnosisType] : "—" },
              { label: "Journey Stage", value: profile ? STAGE_LABELS[profile.journeyStage] : "—" },
            ].map((row, i, arr) => (
              <View
                key={row.label}
                style={{
                  flexDirection: "row", justifyContent: "space-between", alignItems: "center",
                  paddingVertical: 12,
                  borderBottomWidth: i < arr.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                }}
              >
                <Text style={{ fontSize: 14, color: colors.mutedForeground }}>{row.label}</Text>
                <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>{row.value}</Text>
              </View>
            ))}
          </SectionCard>

          {/* ── Security & Privacy ── */}
          <SectionCard title="Security & Privacy" colors={colors} icon="lock-closed-outline">
            {/* PIN lock */}
            <View
              style={{
                flexDirection: "row", alignItems: "center",
                paddingVertical: 14,
                borderBottomWidth: 1, borderBottomColor: colors.border,
              }}
            >
              <View
                style={{
                  width: 34, height: 34, borderRadius: 10,
                  backgroundColor: isPinEnabled ? colors.primaryLight : colors.secondary,
                  alignItems: "center", justifyContent: "center", marginRight: 12,
                }}
              >
                <Ionicons
                  name="keypad-outline"
                  size={17}
                  color={isPinEnabled ? colors.primary : colors.mutedForeground}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>
                  PIN Lock
                </Text>
                <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 1 }}>
                  {isPinEnabled ? "App is locked with a PIN" : "Require a PIN to open the app"}
                </Text>
              </View>
              <Switch
                value={isPinEnabled}
                onValueChange={(val) => {
                  if (val) {
                    setPinModal("setup");
                  } else {
                    handleDisablePin();
                  }
                }}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={isPinEnabled ? "#FFFFFF" : colors.mutedForeground}
              />
            </View>

            {/* Change PIN (only when enabled) */}
            {isPinEnabled && (
              <Pressable
                onPress={() => setPinModal("change")}
                style={{
                  flexDirection: "row", alignItems: "center",
                  paddingVertical: 14,
                  borderBottomWidth: hasBiometrics ? 1 : 0,
                  borderBottomColor: colors.border,
                }}
              >
                <View
                  style={{
                    width: 34, height: 34, borderRadius: 10,
                    backgroundColor: colors.secondary,
                    alignItems: "center", justifyContent: "center", marginRight: 12,
                  }}
                >
                  <Feather name="refresh-cw" size={15} color={colors.mutedForeground} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>
                    Change PIN
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 1 }}>
                    Update your 4-digit PIN
                  </Text>
                </View>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </Pressable>
            )}

            {/* Biometrics toggle (only when PIN enabled and device supports it) */}
            {isPinEnabled && hasBiometrics && (
              <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: 14 }}>
                <View
                  style={{
                    width: 34, height: 34, borderRadius: 10,
                    backgroundColor: isBiometricEnabled ? colors.primaryLight : colors.secondary,
                    alignItems: "center", justifyContent: "center", marginRight: 12,
                  }}
                >
                  <Ionicons
                    name={biometricType === "Face ID" ? "scan-outline" : "finger-print-outline"}
                    size={17}
                    color={isBiometricEnabled ? colors.primary : colors.mutedForeground}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>
                    {biometricType}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 1 }}>
                    {isBiometricEnabled ? "Unlock with biometrics" : "Enable biometric unlock"}
                  </Text>
                </View>
                <Switch
                  value={isBiometricEnabled}
                  onValueChange={async () => {
                    Haptics.selectionAsync();
                    await toggleBiometrics();
                  }}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor={isBiometricEnabled ? "#FFFFFF" : colors.mutedForeground}
                />
              </View>
            )}

            {/* Lock now button */}
            {isPinEnabled && (
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  lock();
                }}
                style={{
                  flexDirection: "row", alignItems: "center", gap: 10,
                  marginTop: 8, paddingVertical: 12, paddingHorizontal: 12,
                  borderRadius: 10, backgroundColor: colors.secondary,
                }}
              >
                <Ionicons name="lock-closed" size={15} color={colors.primary} />
                <Text style={{ fontSize: 14, fontWeight: "600", color: colors.primary }}>
                  Lock app now
                </Text>
              </Pressable>
            )}

            {/* Privacy note */}
            <View
              style={{
                flexDirection: "row", gap: 8, marginTop: 12,
                padding: 12, borderRadius: 10,
                backgroundColor: colors.primaryLight,
              }}
            >
              <Ionicons name="information-circle-outline" size={16} color={colors.primary} style={{ marginTop: 1 }} />
              <Text style={{ flex: 1, fontSize: 12, color: colors.primary, lineHeight: 18 }}>
                All your data is stored locally on this device. It is never uploaded to any server.
              </Text>
            </View>
          </SectionCard>

          {/* Resources */}
          <SectionCard title="Resources" colors={colors} icon="library-outline">
            {RESOURCES.map((resource, i) => (
              <View
                key={resource.title}
                style={{
                  flexDirection: "row", alignItems: "center", gap: 12,
                  paddingVertical: 12,
                  borderBottomWidth: i < RESOURCES.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                }}
              >
                <View
                  style={{
                    width: 38, height: 38, borderRadius: 10,
                    backgroundColor: colors.primaryLight,
                    alignItems: "center", justifyContent: "center",
                  }}
                >
                  <Ionicons name={resource.icon} size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground, marginBottom: 2 }}>
                    {resource.title}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{resource.description}</Text>
                </View>
                <Feather name="external-link" size={14} color={colors.mutedForeground} />
              </View>
            ))}
          </SectionCard>

          {/* Reset */}
          <Pressable
            onPress={handleReset}
            style={{
              flexDirection: "row", alignItems: "center", gap: 10, padding: 16,
              borderRadius: colors.radius,
              borderWidth: 1, borderColor: colors.destructive + "30",
              backgroundColor: colors.destructive + "08",
            }}
          >
            <Feather name="refresh-cw" size={16} color={colors.destructive} />
            <Text style={{ fontSize: 14, fontWeight: "600", color: colors.destructive }}>
              Reset & restart onboarding
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={editModalOpen}
        animationType="slide"
        presentationStyle="formSheet"
        onRequestClose={() => setEditModalOpen(false)}
      >
        <View
          style={{
            flex: 1, backgroundColor: colors.background,
            paddingTop: insets.top + 20, paddingHorizontal: 20, paddingBottom: insets.bottom + 20,
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
            <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground }}>Edit Profile</Text>
            <Pressable
              onPress={() => setEditModalOpen(false)}
              style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" }}
            >
              <Feather name="x" size={16} color={colors.foreground} />
            </Pressable>
          </View>

          {[
            { label: "Your Name", value: editName, setter: setEditName, placeholder: "Your first name" },
            { label: "Their Name (optional)", value: editPatient, setter: setEditPatient, placeholder: "The person you're caring for" },
          ].map((field) => (
            <View key={field.label} style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 12, fontWeight: "700", color: colors.mutedForeground,
                  letterSpacing: 0.6, textTransform: "uppercase", marginBottom: 7,
                }}
              >
                {field.label}
              </Text>
              <TextInput
                style={{
                  borderRadius: 12, borderWidth: 1.5,
                  borderColor: field.value ? colors.primary : colors.border,
                  paddingHorizontal: 16, paddingVertical: 13,
                  fontSize: 16, color: colors.foreground, backgroundColor: colors.card,
                }}
                value={field.value}
                onChangeText={field.setter}
                placeholder={field.placeholder}
                placeholderTextColor={colors.mutedForeground}
                autoCapitalize="words"
              />
            </View>
          ))}

          <Pressable onPress={saveEdit} disabled={!editName.trim()}>
            <LinearGradient
              colors={editName.trim() ? [colors.primary, "#3A6650"] : [colors.muted, colors.muted]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ borderRadius: 12, paddingVertical: 15, alignItems: "center", marginTop: 8 }}
            >
              <Text style={{ fontSize: 16, fontWeight: "700", color: editName.trim() ? "#FFFFFF" : colors.mutedForeground }}>
                Save Changes
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </Modal>

      {/* PIN modals */}
      {pinModal === "setup" && (
        <PinModal
          mode="setup"
          onSuccess={async (pin) => {
            if (pin) await setupPin(pin);
            setPinModal(null);
          }}
          onClose={() => setPinModal(null)}
          colors={colors}
          insets={insets}
        />
      )}
      {pinModal === "change" && (
        <PinModal
          mode="change"
          onSuccess={async (pin) => {
            if (pin) await setupPin(pin);
            setPinModal(null);
          }}
          onClose={() => setPinModal(null)}
          colors={colors}
          insets={insets}
        />
      )}
    </View>
  );
}

function SectionCard({
  title,
  icon,
  colors,
  children,
}: {
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  colors: ReturnType<typeof useColors>;
  children: React.ReactNode;
}) {
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderRadius: colors.radius,
        padding: 18,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 14,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}>
        {icon && <Ionicons name={icon} size={15} color={colors.mutedForeground} />}
        <Text
          style={{
            fontSize: 12,
            fontWeight: "700",
            color: colors.mutedForeground,
            letterSpacing: 0.8,
            textTransform: "uppercase",
          }}
        >
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
}
