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
  type Appointment,
  type Medication,
  type Task,
  useApp,
} from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type AddModalType = "appointment" | "medication" | "task" | null;

function SectionHeader({
  title,
  count,
  onAdd,
  colors,
}: {
  title: string;
  count: number;
  onAdd: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 10,
        marginTop: 8,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700" as const,
            color: colors.foreground,
          }}
        >
          {title}
        </Text>
        <View
          style={{
            backgroundColor: colors.primary + "20",
            borderRadius: 10,
            paddingHorizontal: 7,
            paddingVertical: 2,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "600" as const,
              color: colors.primary,
            }}
          >
            {count}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={onAdd}
        hitSlop={8}
        style={{
          width: 30,
          height: 30,
          borderRadius: 15,
          backgroundColor: colors.primary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Feather name="plus" size={18} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

function ItemCard({
  onToggle,
  onDelete,
  done,
  title,
  subtitle,
  colors,
  accentColor,
}: {
  onToggle: () => void;
  onDelete: () => void;
  done: boolean;
  title: string;
  subtitle?: string;
  colors: ReturnType<typeof useColors>;
  accentColor?: string;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: colors.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: done ? colors.border : (accentColor ?? colors.border),
        marginBottom: 8,
        opacity: done ? 0.6 : 1,
      }}
    >
      <Pressable
        onPress={() => {
          Haptics.selectionAsync();
          onToggle();
        }}
        hitSlop={8}
      >
        <Ionicons
          name={done ? "checkmark-circle" : "ellipse-outline"}
          size={22}
          color={done ? colors.primary : colors.mutedForeground}
        />
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 15,
            color: colors.foreground,
            fontWeight: "500" as const,
            textDecorationLine: done ? "line-through" : "none",
          }}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={{
              fontSize: 12,
              color: colors.mutedForeground,
              marginTop: 2,
            }}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      <Pressable onPress={onDelete} hitSlop={8}>
        <Feather name="trash-2" size={16} color={colors.mutedForeground} />
      </Pressable>
    </View>
  );
}

function AddModal({
  type,
  onClose,
  colors,
  insets,
}: {
  type: AddModalType;
  onClose: () => void;
  colors: ReturnType<typeof useColors>;
  insets: ReturnType<typeof useSafeAreaInsets>;
}) {
  const {
    addAppointment,
    addMedication,
    addTask,
  } = useApp();

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [dosage, setDosage] = useState("");
  const [schedule, setSchedule] = useState("");
  const [priority, setPriority] = useState<"high" | "medium" | "low">("medium");

  async function handleSubmit() {
    if (!title.trim()) return;
    if (type === "appointment") {
      await addAppointment({ title, date, time, location });
    } else if (type === "medication") {
      await addMedication({ name: title, dosage, schedule });
    } else if (type === "task") {
      await addTask({ title, priority });
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  }

  const inputStyle = {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.foreground,
    backgroundColor: colors.secondary,
    marginBottom: 10,
  };

  const labelStyle = {
    fontSize: 12,
    fontWeight: "600" as const,
    color: colors.mutedForeground,
    letterSpacing: 0.6,
    textTransform: "uppercase" as const,
    marginBottom: 5,
  };

  return (
    <Modal
      visible={!!type}
      animationType="slide"
      presentationStyle="formSheet"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 16,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 24,
          }}
        >
          <Text
            style={{
              fontSize: 20,
              fontWeight: "700" as const,
              color: colors.foreground,
            }}
          >
            {type === "appointment"
              ? "Add Appointment"
              : type === "medication"
                ? "Add Medication"
                : "Add Task"}
          </Text>
          <Pressable onPress={onClose}>
            <Feather name="x" size={22} color={colors.foreground} />
          </Pressable>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={labelStyle}>
            {type === "medication" ? "Medication Name" : "Title"}
          </Text>
          <TextInput
            style={inputStyle}
            placeholder={
              type === "appointment"
                ? "e.g. Oncology Consultation"
                : type === "medication"
                  ? "e.g. Metformin"
                  : "e.g. Refill prescriptions"
            }
            placeholderTextColor={colors.mutedForeground}
            value={title}
            onChangeText={setTitle}
            autoFocus
          />

          {type === "appointment" && (
            <>
              <Text style={labelStyle}>Date</Text>
              <TextInput
                style={inputStyle}
                placeholder="e.g. June 15, 2025"
                placeholderTextColor={colors.mutedForeground}
                value={date}
                onChangeText={setDate}
              />
              <Text style={labelStyle}>Time</Text>
              <TextInput
                style={inputStyle}
                placeholder="e.g. 2:30 PM"
                placeholderTextColor={colors.mutedForeground}
                value={time}
                onChangeText={setTime}
              />
              <Text style={labelStyle}>Location (optional)</Text>
              <TextInput
                style={inputStyle}
                placeholder="e.g. Memorial Hospital, Floor 3"
                placeholderTextColor={colors.mutedForeground}
                value={location}
                onChangeText={setLocation}
              />
            </>
          )}

          {type === "medication" && (
            <>
              <Text style={labelStyle}>Dosage</Text>
              <TextInput
                style={inputStyle}
                placeholder="e.g. 500mg"
                placeholderTextColor={colors.mutedForeground}
                value={dosage}
                onChangeText={setDosage}
              />
              <Text style={labelStyle}>Schedule</Text>
              <TextInput
                style={inputStyle}
                placeholder="e.g. Twice daily with meals"
                placeholderTextColor={colors.mutedForeground}
                value={schedule}
                onChangeText={setSchedule}
              />
            </>
          )}

          {type === "task" && (
            <>
              <Text style={labelStyle}>Priority</Text>
              <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
                {(["high", "medium", "low"] as const).map((p) => (
                  <Pressable
                    key={p}
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      borderRadius: 8,
                      alignItems: "center",
                      backgroundColor:
                        priority === p
                          ? p === "high"
                            ? colors.accent
                            : p === "medium"
                              ? colors.warning
                              : colors.primary
                          : colors.secondary,
                    }}
                    onPress={() => setPriority(p)}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "600" as const,
                        color: priority === p ? "#FFFFFF" : colors.mutedForeground,
                        textTransform: "capitalize" as const,
                      }}
                    >
                      {p}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          <Pressable
            style={{
              backgroundColor: title.trim() ? colors.primary : colors.muted,
              borderRadius: 12,
              paddingVertical: 15,
              alignItems: "center",
              marginTop: 8,
            }}
            onPress={handleSubmit}
            disabled={!title.trim()}
          >
            <Text
              style={{
                color: title.trim() ? "#FFFFFF" : colors.mutedForeground,
                fontSize: 16,
                fontWeight: "700" as const,
              }}
            >
              Save
            </Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function CarePlanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    carePlan,
    toggleAppointment,
    deleteAppointment,
    toggleMedication,
    deleteMedication,
    toggleTask,
    deleteTask,
  } = useApp();
  const [addModalType, setAddModalType] = useState<AddModalType>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollContent: {
      paddingTop: topPad + 16,
      paddingBottom: bottomPad + 100,
      paddingHorizontal: 20,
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
      marginBottom: 24,
    },
    section: {
      marginBottom: 20,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginBottom: 16,
    },
  });

  function confirmDelete(label: string, onConfirm: () => void) {
    Alert.alert(`Remove ${label}?`, "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onConfirm();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.pageTitle}>Care Plan</Text>
        <Text style={styles.pageSubtitle}>
          What you need to manage today
        </Text>

        {/* Appointments */}
        <View style={styles.section}>
          <SectionHeader
            title="Appointments"
            count={carePlan.appointments.length}
            onAdd={() => setAddModalType("appointment")}
            colors={colors}
          />
          <View style={styles.divider} />
          {carePlan.appointments.length === 0 ? (
            <Text
              style={{
                color: colors.mutedForeground,
                fontSize: 14,
                textAlign: "center",
                paddingVertical: 16,
              }}
            >
              No appointments yet
            </Text>
          ) : (
            carePlan.appointments.map((apt) => (
              <ItemCard
                key={apt.id}
                done={apt.done}
                title={apt.title}
                subtitle={
                  [apt.date, apt.time, apt.location]
                    .filter(Boolean)
                    .join(" — ") || undefined
                }
                onToggle={() => toggleAppointment(apt.id)}
                onDelete={() =>
                  confirmDelete("appointment", () =>
                    deleteAppointment(apt.id)
                  )
                }
                colors={colors}
                accentColor={colors.accent + "60"}
              />
            ))
          )}
        </View>

        {/* Medications */}
        <View style={styles.section}>
          <SectionHeader
            title="Medications"
            count={carePlan.medications.length}
            onAdd={() => setAddModalType("medication")}
            colors={colors}
          />
          <View style={styles.divider} />
          {carePlan.medications.length === 0 ? (
            <Text
              style={{
                color: colors.mutedForeground,
                fontSize: 14,
                textAlign: "center",
                paddingVertical: 16,
              }}
            >
              No medications tracked yet
            </Text>
          ) : (
            carePlan.medications.map((med) => (
              <ItemCard
                key={med.id}
                done={med.done}
                title={med.name}
                subtitle={
                  [med.dosage, med.schedule].filter(Boolean).join(" — ") ||
                  undefined
                }
                onToggle={() => toggleMedication(med.id)}
                onDelete={() =>
                  confirmDelete("medication", () => deleteMedication(med.id))
                }
                colors={colors}
                accentColor={colors.primary + "60"}
              />
            ))
          )}
        </View>

        {/* Tasks */}
        <View style={styles.section}>
          <SectionHeader
            title="Tasks"
            count={carePlan.tasks.length}
            onAdd={() => setAddModalType("task")}
            colors={colors}
          />
          <View style={styles.divider} />
          {carePlan.tasks.length === 0 ? (
            <Text
              style={{
                color: colors.mutedForeground,
                fontSize: 14,
                textAlign: "center",
                paddingVertical: 16,
              }}
            >
              No tasks yet
            </Text>
          ) : (
            carePlan.tasks.map((task) => {
              const priorityColor =
                task.priority === "high"
                  ? colors.accent
                  : task.priority === "medium"
                    ? colors.warning
                    : colors.primary;
              return (
                <ItemCard
                  key={task.id}
                  done={task.done}
                  title={task.title}
                  subtitle={task.priority + " priority"}
                  onToggle={() => toggleTask(task.id)}
                  onDelete={() =>
                    confirmDelete("task", () => deleteTask(task.id))
                  }
                  colors={colors}
                  accentColor={priorityColor + "60"}
                />
              );
            })
          )}
        </View>
      </ScrollView>

      <AddModal
        type={addModalType}
        onClose={() => setAddModalType(null)}
        colors={colors}
        insets={insets}
      />
    </View>
  );
}
