import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Modal,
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
  type CaregiverProfile,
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

const RESOURCES = [
  {
    title: "Caregiver Action Network",
    description: "Resources, support groups, and advocacy",
    url: "caregiveraction.org",
    icon: "people-outline" as const,
  },
  {
    title: "AARP Caregiver Help",
    description: "Tools, articles, and local connections",
    url: "aarp.org/caregiving",
    icon: "library-outline" as const,
  },
  {
    title: "National Alliance for Caregiving",
    description: "Research and policy on caregiving",
    url: "caregiving.org",
    icon: "heart-outline" as const,
  },
  {
    title: "BetterHelp for Caregivers",
    description: "Online therapy and mental health support",
    url: "betterhelp.com",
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

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const initials = profile?.name
    ? profile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  async function saveEdit() {
    if (!profile || !editName.trim()) return;
    await updateProfile({
      ...profile,
      name: editName.trim(),
      patientName: editPatient.trim() || undefined,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setEditModalOpen(false);
  }

  function handleReset() {
    Alert.alert(
      "Reset Profile?",
      "This will clear all your data and restart onboarding.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            await resetOnboarding();
          },
        },
      ]
    );
  }

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: {
      paddingTop: topPad + 16,
      paddingBottom: bottomPad + 100,
      paddingHorizontal: 20,
    },
    avatar: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
    },
    initials: {
      fontSize: 26,
      fontWeight: "700" as const,
      color: "#FFFFFF",
    },
    name: {
      fontSize: 24,
      fontWeight: "800" as const,
      color: colors.foreground,
      textAlign: "center" as const,
    },
    badge: {
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 4,
      marginTop: 6,
    },
    badgeText: {
      fontSize: 13,
      fontWeight: "600" as const,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius + 2,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 14,
    },
    cardTitle: {
      fontSize: 13,
      fontWeight: "600" as const,
      color: colors.mutedForeground,
      letterSpacing: 0.8,
      textTransform: "uppercase" as const,
      marginBottom: 14,
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    infoLabel: {
      fontSize: 14,
      color: colors.mutedForeground,
    },
    infoValue: {
      fontSize: 14,
      fontWeight: "600" as const,
      color: colors.foreground,
    },
    resourceRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    resourceIcon: {
      width: 38,
      height: 38,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    editBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      marginTop: 12,
    },
    dangerBtn: {
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Profile header */}
        <View style={{ alignItems: "center", marginBottom: 28 }}>
          <View
            style={[styles.avatar, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.initials}>{initials}</Text>
          </View>
          <Text style={styles.name}>{profile?.name ?? "Caregiver"}</Text>
          {profile?.patientName ? (
            <Text
              style={{
                fontSize: 14,
                color: colors.mutedForeground,
                marginTop: 4,
              }}
            >
              Caring for {profile.patientName}
            </Text>
          ) : null}
          <View
            style={[
              styles.badge,
              { backgroundColor: colors.primary + "20" },
            ]}
          >
            <Text style={[styles.badgeText, { color: colors.primary }]}>
              {profile ? STAGE_LABELS[profile.journeyStage] : ""}
            </Text>
          </View>
          <Pressable
            style={[
              styles.editBtn,
              { borderColor: colors.border },
            ]}
            onPress={() => {
              setEditName(profile?.name ?? "");
              setEditPatient(profile?.patientName ?? "");
              setEditModalOpen(true);
            }}
          >
            <Feather name="edit-2" size={14} color={colors.mutedForeground} />
            <Text
              style={{ fontSize: 13, color: colors.mutedForeground, fontWeight: "500" as const }}
            >
              Edit
            </Text>
          </Pressable>
        </View>

        {/* Care details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Care Details</Text>
          {[
            {
              label: "Relationship",
              value: profile ? RELATIONSHIP_LABELS[profile.relationship] : "—",
            },
            {
              label: "Diagnosis",
              value: profile ? DIAGNOSIS_LABELS[profile.diagnosisType] : "—",
            },
            {
              label: "Stage",
              value: profile ? STAGE_LABELS[profile.journeyStage] : "—",
            },
          ].map((row, i) => (
            <View
              key={row.label}
              style={[
                styles.infoRow,
                i === 2 ? { borderBottomWidth: 0 } : {},
              ]}
            >
              <Text style={styles.infoLabel}>{row.label}</Text>
              <Text style={styles.infoValue}>{row.value}</Text>
            </View>
          ))}
        </View>

        {/* Resources */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Resources</Text>
          {RESOURCES.map((resource, i) => (
            <View
              key={resource.title}
              style={[
                styles.resourceRow,
                i === RESOURCES.length - 1 ? { borderBottomWidth: 0 } : {},
              ]}
            >
              <View
                style={[
                  styles.resourceIcon,
                  { backgroundColor: colors.primary + "15" },
                ]}
              >
                <Ionicons
                  name={resource.icon}
                  size={18}
                  color={colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "600" as const,
                    color: colors.foreground,
                    marginBottom: 2,
                  }}
                >
                  {resource.title}
                </Text>
                <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                  {resource.description}
                </Text>
              </View>
              <Feather
                name="external-link"
                size={14}
                color={colors.mutedForeground}
              />
            </View>
          ))}
        </View>

        {/* Reset */}
        <Pressable
          style={[
            styles.dangerBtn,
            {
              borderColor: colors.destructive + "40",
              backgroundColor: colors.destructive + "08",
            },
          ]}
          onPress={handleReset}
        >
          <Feather name="refresh-cw" size={16} color={colors.destructive} />
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600" as const,
              color: colors.destructive,
            }}
          >
            Reset & restart onboarding
          </Text>
        </Pressable>
      </ScrollView>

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
            paddingTop: insets.top + 16,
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
            <Text
              style={{
                fontSize: 20,
                fontWeight: "700" as const,
                color: colors.foreground,
              }}
            >
              Edit Profile
            </Text>
            <Pressable onPress={() => setEditModalOpen(false)}>
              <Feather name="x" size={22} color={colors.foreground} />
            </Pressable>
          </View>

          <Text
            style={{
              fontSize: 12,
              fontWeight: "600" as const,
              color: colors.mutedForeground,
              letterSpacing: 0.6,
              textTransform: "uppercase" as const,
              marginBottom: 6,
            }}
          >
            Your Name
          </Text>
          <TextInput
            style={{
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 14,
              paddingVertical: 12,
              fontSize: 16,
              color: colors.foreground,
              backgroundColor: colors.secondary,
              marginBottom: 16,
            }}
            value={editName}
            onChangeText={setEditName}
            autoCapitalize="words"
            autoFocus
          />

          <Text
            style={{
              fontSize: 12,
              fontWeight: "600" as const,
              color: colors.mutedForeground,
              letterSpacing: 0.6,
              textTransform: "uppercase" as const,
              marginBottom: 6,
            }}
          >
            Their Name (optional)
          </Text>
          <TextInput
            style={{
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 14,
              paddingVertical: 12,
              fontSize: 16,
              color: colors.foreground,
              backgroundColor: colors.secondary,
              marginBottom: 24,
            }}
            value={editPatient}
            onChangeText={setEditPatient}
            autoCapitalize="words"
          />

          <Pressable
            style={{
              backgroundColor: editName.trim() ? colors.primary : colors.muted,
              borderRadius: 12,
              paddingVertical: 15,
              alignItems: "center",
            }}
            onPress={saveEdit}
            disabled={!editName.trim()}
          >
            <Text
              style={{
                color: editName.trim() ? "#FFFFFF" : colors.mutedForeground,
                fontSize: 16,
                fontWeight: "700" as const,
              }}
            >
              Save Changes
            </Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}
