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
  type Appointment,
  type Medication,
  type Task,
  useApp,
} from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type AddModalType = "appointment" | "medication" | "task" | null;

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
  const { addAppointment, addMedication, addTask } = useApp();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [dosage, setDosage] = useState("");
  const [schedule, setSchedule] = useState("");
  const [priority, setPriority] = useState<"high" | "medium" | "low">("medium");

  async function handleSubmit() {
    if (!title.trim()) return;
    if (type === "appointment") await addAppointment({ title, date, time, location });
    else if (type === "medication") await addMedication({ name: title, dosage, schedule });
    else if (type === "task") await addTask({ title, priority });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  }

  const inputStyle = {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.foreground,
    backgroundColor: colors.secondary,
    marginBottom: 14,
  };

  const labelStyle = {
    fontSize: 12,
    fontWeight: "600" as const,
    color: colors.mutedForeground,
    letterSpacing: 0.6,
    textTransform: "uppercase" as const,
    marginBottom: 6,
  };

  const typeConfig = {
    appointment: { title: "New Appointment", icon: "calendar-outline" as const, color: colors.accent },
    medication: { title: "New Medication", icon: "medical-outline" as const, color: colors.primary },
    task: { title: "New Task", icon: "checkbox-outline" as const, color: colors.warning },
  };
  const config = type ? typeConfig[type] : null;

  return (
    <Modal visible={!!type} animationType="slide" presentationStyle="formSheet" onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 20,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            {config && (
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: config.color + "20",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name={config.icon} size={18} color={config.color} />
              </View>
            )}
            <Text style={{ fontSize: 19, fontWeight: "800", color: colors.foreground }}>
              {config?.title}
            </Text>
          </View>
          <Pressable
            onPress={onClose}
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

        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={labelStyle}>{type === "medication" ? "Medication Name" : "Title"}</Text>
          <TextInput
            style={[inputStyle, title ? { borderColor: colors.primary } : {}]}
            placeholder={
              type === "appointment" ? "e.g. Oncology Consultation"
              : type === "medication" ? "e.g. Metformin"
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
              <TextInput style={inputStyle} placeholder="e.g. June 15, 2025" placeholderTextColor={colors.mutedForeground} value={date} onChangeText={setDate} />
              <Text style={labelStyle}>Time</Text>
              <TextInput style={inputStyle} placeholder="e.g. 2:30 PM" placeholderTextColor={colors.mutedForeground} value={time} onChangeText={setTime} />
              <Text style={labelStyle}>Location (optional)</Text>
              <TextInput style={inputStyle} placeholder="e.g. Memorial Hospital, Floor 3" placeholderTextColor={colors.mutedForeground} value={location} onChangeText={setLocation} />
            </>
          )}

          {type === "medication" && (
            <>
              <Text style={labelStyle}>Dosage</Text>
              <TextInput style={inputStyle} placeholder="e.g. 500mg" placeholderTextColor={colors.mutedForeground} value={dosage} onChangeText={setDosage} />
              <Text style={labelStyle}>Schedule</Text>
              <TextInput style={inputStyle} placeholder="e.g. Twice daily with meals" placeholderTextColor={colors.mutedForeground} value={schedule} onChangeText={setSchedule} />
            </>
          )}

          {type === "task" && (
            <>
              <Text style={labelStyle}>Priority</Text>
              <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
                {(["high", "medium", "low"] as const).map((p) => {
                  const sel = priority === p;
                  const pColor = p === "high" ? colors.accent : p === "medium" ? colors.warning : colors.primary;
                  return (
                    <Pressable
                      key={p}
                      onPress={() => setPriority(p)}
                      style={{
                        flex: 1,
                        paddingVertical: 11,
                        borderRadius: 10,
                        alignItems: "center",
                        backgroundColor: sel ? pColor : colors.secondary,
                        borderWidth: 1.5,
                        borderColor: sel ? pColor : colors.border,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "700",
                          color: sel ? "#FFFFFF" : colors.mutedForeground,
                          textTransform: "capitalize",
                        }}
                      >
                        {p}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}

          <Pressable onPress={handleSubmit} disabled={!title.trim()}>
            <LinearGradient
              colors={title.trim() ? [colors.primary, "#3A6650"] : [colors.muted, colors.muted]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ borderRadius: 12, paddingVertical: 15, alignItems: "center", marginTop: 8 }}
            >
              <Text style={{ color: title.trim() ? "#FFFFFF" : colors.mutedForeground, fontSize: 16, fontWeight: "700" }}>
                Save
              </Text>
            </LinearGradient>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

function ItemRow({
  done,
  title,
  subtitle,
  accentColor,
  icon,
  onToggle,
  onDelete,
  colors,
}: {
  done: boolean;
  title: string;
  subtitle?: string;
  accentColor: string;
  icon: keyof typeof Ionicons.glyphMap;
  onToggle: () => void;
  onDelete: () => void;
  colors: ReturnType<typeof useColors>;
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
        borderColor: done ? colors.border : accentColor + "40",
        marginBottom: 8,
        opacity: done ? 0.6 : 1,
      }}
    >
      <Pressable
        onPress={() => { Haptics.selectionAsync(); onToggle(); }}
        hitSlop={8}
        style={{
          width: 24,
          height: 24,
          borderRadius: 12,
          borderWidth: 2,
          borderColor: done ? colors.primary : accentColor,
          backgroundColor: done ? colors.primary : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {done && <Feather name="check" size={13} color="#FFFFFF" />}
      </Pressable>

      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: accentColor + "15",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name={icon} size={15} color={accentColor} />
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: done ? colors.mutedForeground : colors.foreground,
            textDecorationLine: done ? "line-through" : "none",
          }}
        >
          {title}
        </Text>
        {subtitle && (
          <Text style={{ fontSize: 12, color: colors.mutedForeground, marginTop: 2 }}>
            {subtitle}
          </Text>
        )}
      </View>

      <Pressable onPress={onDelete} hitSlop={8}>
        <Feather name="trash-2" size={15} color={colors.border} />
      </Pressable>
    </View>
  );
}

export default function CarePlanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { carePlan, toggleAppointment, deleteAppointment, toggleMedication, deleteMedication, toggleTask, deleteTask } = useApp();
  const [addModalType, setAddModalType] = useState<AddModalType>(null);

  const topPad = Platform.OS === "web" ? 0 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  function confirmDelete(label: string, onConfirm: () => void) {
    Alert.alert(`Remove ${label}?`, "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onConfirm(); } },
    ]);
  }

  const sections = [
    {
      key: "appointments" as const,
      label: "Appointments",
      icon: "calendar-outline" as const,
      addIcon: "calendar" as const,
      color: colors.accent,
      items: carePlan.appointments,
      onAdd: () => setAddModalType("appointment"),
      renderItem: (apt: Appointment) => (
        <ItemRow
          key={apt.id}
          done={apt.done}
          title={apt.title}
          subtitle={[apt.date, apt.time, apt.location].filter(Boolean).join(" · ") || undefined}
          accentColor={colors.accent}
          icon="calendar-outline"
          onToggle={() => toggleAppointment(apt.id)}
          onDelete={() => confirmDelete("appointment", () => deleteAppointment(apt.id))}
          colors={colors}
        />
      ),
    },
    {
      key: "medications" as const,
      label: "Medications",
      icon: "medical-outline" as const,
      addIcon: "medical" as const,
      color: colors.primary,
      items: carePlan.medications,
      onAdd: () => setAddModalType("medication"),
      renderItem: (med: Medication) => (
        <ItemRow
          key={med.id}
          done={med.done}
          title={med.name}
          subtitle={[med.dosage, med.schedule].filter(Boolean).join(" · ") || undefined}
          accentColor={colors.primary}
          icon="medical-outline"
          onToggle={() => toggleMedication(med.id)}
          onDelete={() => confirmDelete("medication", () => deleteMedication(med.id))}
          colors={colors}
        />
      ),
    },
    {
      key: "tasks" as const,
      label: "Tasks",
      icon: "checkbox-outline" as const,
      addIcon: "checkbox" as const,
      color: colors.warning,
      items: carePlan.tasks,
      onAdd: () => setAddModalType("task"),
      renderItem: (task: Task) => {
        const pColor = task.priority === "high" ? colors.accent : task.priority === "medium" ? colors.warning : colors.primary;
        return (
          <ItemRow
            key={task.id}
            done={task.done}
            title={task.title}
            subtitle={task.priority + " priority"}
            accentColor={pColor}
            icon="checkbox-outline"
            onToggle={() => toggleTask(task.id)}
            onDelete={() => confirmDelete("task", () => deleteTask(task.id))}
            colors={colors}
          />
        );
      },
    },
  ];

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
          Care Plan
        </Text>
        <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.75)", marginTop: 4 }}>
          Everything you need to manage
        </Text>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 18,
          paddingBottom: bottomPad + 96,
          gap: 20,
        }}
      >
        {sections.map((section) => (
          <View key={section.key}>
            {/* Section header */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 9,
                    backgroundColor: section.color + "18",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name={section.icon} size={16} color={section.color} />
                </View>
                <Text style={{ fontSize: 15, fontWeight: "800", color: colors.foreground }}>
                  {section.label}
                </Text>
                <View
                  style={{
                    backgroundColor: section.color + "18",
                    borderRadius: 10,
                    paddingHorizontal: 7,
                    paddingVertical: 2,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: "700", color: section.color }}>
                    {section.items.length}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={section.onAdd}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: section.color,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Feather name="plus" size={18} color="#FFFFFF" />
              </Pressable>
            </View>

            {section.items.length === 0 ? (
              <Pressable
                onPress={section.onAdd}
                style={{
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderColor: colors.border,
                  borderStyle: "dashed",
                  paddingVertical: 20,
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: colors.card,
                }}
              >
                <Ionicons name={section.icon} size={22} color={colors.mutedForeground} />
                <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                  No {section.label.toLowerCase()} yet
                </Text>
                <Text style={{ fontSize: 12, color: section.color, fontWeight: "600" }}>
                  + Add one
                </Text>
              </Pressable>
            ) : (
              section.items.map((item) => (section.renderItem as any)(item))
            )}
          </View>
        ))}
      </ScrollView>

      <AddModal type={addModalType} onClose={() => setAddModalType(null)} colors={colors} insets={insets} />
    </View>
  );
}
