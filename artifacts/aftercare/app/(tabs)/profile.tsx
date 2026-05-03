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
  {
    title: "Caregiver Action Network",
    description: "Resources, support groups, and advocacy",
    icon: "people-outline" as const,
  },
  {
    title: "AARP Caregiver Help",
    description: "Tools, articles, and local connections",
    icon: "library-outline" as const,
  },
  {
    title: "National Alliance for Caregiving",
    description: "Research and policy resources",
    icon: "heart-outline" as const,
  },
  {
    title: "BetterHelp for Caregivers",
    description: "Online therapy and mental health support",
    icon: "chatbubble-ellipses-outline" as const,
  },
];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, resetOnboarding } = useApp();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editName, setEditName] = useState(profile?.name ?? "");
  const [editPatient, setEditPatient] = useState(profile?.patientName ?? "");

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
          await resetOnboarding();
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
        {/* ── Profile header with gradient ── */}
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
          {/* Avatar */}
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: "rgba(255,255,255,0.25)",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 12,
              borderWidth: 3,
              borderColor: "rgba(255,255,255,0.4)",
            }}
          >
            <Text style={{ fontSize: 30, fontWeight: "800", color: "#FFFFFF" }}>
              {initials}
            </Text>
          </View>

          <Text
            style={{
              fontSize: 22,
              fontWeight: "800",
              color: "#FFFFFF",
              marginBottom: 4,
            }}
          >
            {profile?.name ?? "Caregiver"}
          </Text>

          {profile?.patientName && (
            <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.8)", marginBottom: 10 }}>
              Caring for {profile.patientName}
            </Text>
          )}

          <Pressable
            onPress={() => {
              setEditName(profile?.name ?? "");
              setEditPatient(profile?.patientName ?? "");
              setEditModalOpen(true);
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              backgroundColor: "rgba(255,255,255,0.2)",
              borderRadius: 20,
              paddingHorizontal: 14,
              paddingVertical: 7,
              marginTop: 4,
            }}
          >
            <Feather name="edit-2" size={13} color="#FFFFFF" />
            <Text style={{ fontSize: 13, color: "#FFFFFF", fontWeight: "600" }}>
              Edit Profile
            </Text>
          </Pressable>
        </LinearGradient>

        {/* Stage badge — overlapping the gradient */}
        <View style={{ paddingHorizontal: 18, marginTop: -14 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              marginBottom: 18,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                backgroundColor: colors.card,
                borderRadius: 20,
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderWidth: 2,
                borderColor: stageColor + "40",
              }}
            >
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: stageColor,
                }}
              />
              <Text style={{ fontSize: 13, fontWeight: "700", color: stageColor }}>
                {profile ? STAGE_LABELS[profile.journeyStage] : ""}
              </Text>
            </View>
          </View>

          {/* Care details */}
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
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: colors.mutedForeground,
                letterSpacing: 0.8,
                textTransform: "uppercase",
                marginBottom: 12,
              }}
            >
              Care Details
            </Text>

            {[
              { label: "Relationship", value: profile ? RELATIONSHIP_LABELS[profile.relationship] : "—" },
              { label: "Diagnosis", value: profile ? DIAGNOSIS_LABELS[profile.diagnosisType] : "—" },
              { label: "Journey Stage", value: profile ? STAGE_LABELS[profile.journeyStage] : "—" },
            ].map((row, i, arr) => (
              <View
                key={row.label}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingVertical: 12,
                  borderBottomWidth: i < arr.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                }}
              >
                <Text style={{ fontSize: 14, color: colors.mutedForeground }}>{row.label}</Text>
                <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground }}>
                  {row.value}
                </Text>
              </View>
            ))}
          </View>

          {/* Resources */}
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
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: colors.mutedForeground,
                letterSpacing: 0.8,
                textTransform: "uppercase",
                marginBottom: 12,
              }}
            >
              Resources
            </Text>

            {RESOURCES.map((resource, i) => (
              <View
                key={resource.title}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingVertical: 12,
                  borderBottomWidth: i < RESOURCES.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                }}
              >
                <View
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    backgroundColor: colors.primaryLight,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name={resource.icon} size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: "600", color: colors.foreground, marginBottom: 2 }}>
                    {resource.title}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                    {resource.description}
                  </Text>
                </View>
                <Feather name="external-link" size={14} color={colors.mutedForeground} />
              </View>
            ))}
          </View>

          {/* Reset */}
          <Pressable
            onPress={handleReset}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              padding: 16,
              borderRadius: colors.radius,
              borderWidth: 1,
              borderColor: colors.destructive + "30",
              backgroundColor: colors.destructive + "08",
            }}
          >
            <Feather name="refresh-cw" size={16} color={colors.destructive} />
            <Text
              style={{ fontSize: 14, fontWeight: "600", color: colors.destructive }}
            >
              Reset & restart onboarding
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Edit Modal */}
      <Modal
        visible={editModalOpen}
        animationType="slide"
        presentationStyle="formSheet"
        onRequestClose={() => setEditModalOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: colors.background,
            paddingTop: insets.top + 20,
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 20,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 28,
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: "800", color: colors.foreground }}>
              Edit Profile
            </Text>
            <Pressable
              onPress={() => setEditModalOpen(false)}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: colors.secondary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Feather name="x" size={16} color={colors.foreground} />
            </Pressable>
          </View>

          {[
            { label: "Your Name", value: editName, setter: setEditName, placeholder: "Your first name", autoCapitalize: "words" as const },
            { label: "Their Name (optional)", value: editPatient, setter: setEditPatient, placeholder: "The person you're caring for", autoCapitalize: "words" as const },
          ].map((field) => (
            <View key={field.label} style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: colors.mutedForeground,
                  letterSpacing: 0.6,
                  textTransform: "uppercase",
                  marginBottom: 7,
                }}
              >
                {field.label}
              </Text>
              <TextInput
                style={{
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderColor: field.value ? colors.primary : colors.border,
                  paddingHorizontal: 16,
                  paddingVertical: 13,
                  fontSize: 16,
                  color: colors.foreground,
                  backgroundColor: colors.card,
                }}
                value={field.value}
                onChangeText={field.setter}
                placeholder={field.placeholder}
                placeholderTextColor={colors.mutedForeground}
                autoCapitalize={field.autoCapitalize}
              />
            </View>
          ))}

          <Pressable onPress={saveEdit} disabled={!editName.trim()}>
            <LinearGradient
              colors={editName.trim() ? [colors.primary, "#3A6650"] : [colors.muted, colors.muted]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                borderRadius: 12,
                paddingVertical: 15,
                alignItems: "center",
                marginTop: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: editName.trim() ? "#FFFFFF" : colors.mutedForeground,
                }}
              >
                Save Changes
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}
