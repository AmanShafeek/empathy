import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

export type DiagnosisType =
  | "cancer"
  | "diabetes"
  | "heart_disease"
  | "dementia"
  | "chronic_pain"
  | "other";

export type RelationshipType =
  | "spouse"
  | "child"
  | "parent"
  | "sibling"
  | "friend"
  | "other";

export type JourneyStage =
  | "new_diagnosis"
  | "ongoing_treatment"
  | "recovery"
  | "palliative";

export interface CaregiverProfile {
  name: string;
  relationship: RelationshipType;
  diagnosisType: DiagnosisType;
  journeyStage: JourneyStage;
  patientName?: string;
}

export interface Appointment {
  id: string;
  title: string;
  date: string;
  time: string;
  location?: string;
  notes?: string;
  done: boolean;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  schedule: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  done: boolean;
  priority: "high" | "medium" | "low";
}

export interface CarePlan {
  appointments: Appointment[];
  medications: Medication[];
  tasks: Task[];
}

interface AppContextValue {
  isLoading: boolean;
  isOnboarded: boolean;
  profile: CaregiverProfile | null;
  carePlan: CarePlan;
  completeOnboarding: (profile: CaregiverProfile) => Promise<void>;
  updateProfile: (profile: CaregiverProfile) => Promise<void>;
  addAppointment: (apt: Omit<Appointment, "id" | "done">) => Promise<void>;
  toggleAppointment: (id: string) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
  addMedication: (med: Omit<Medication, "id" | "done">) => Promise<void>;
  toggleMedication: (id: string) => Promise<void>;
  deleteMedication: (id: string) => Promise<void>;
  addTask: (task: Omit<Task, "id" | "done">) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  resetOnboarding: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const PROFILE_KEY = "aftercare_profile";
const CAREPLAN_KEY = "aftercare_careplan";

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

const defaultCarePlan: CarePlan = {
  appointments: [],
  medications: [],
  tasks: [],
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [profile, setProfile] = useState<CaregiverProfile | null>(null);
  const [carePlan, setCarePlan] = useState<CarePlan>(defaultCarePlan);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [profileData, carePlanData] = await Promise.all([
        AsyncStorage.getItem(PROFILE_KEY),
        AsyncStorage.getItem(CAREPLAN_KEY),
      ]);
      if (profileData) {
        setProfile(JSON.parse(profileData));
        setIsOnboarded(true);
      }
      if (carePlanData) {
        setCarePlan(JSON.parse(carePlanData));
      }
    } catch (e) {
      console.warn("Failed to load app data", e);
    } finally {
      setIsLoading(false);
    }
  }

  async function saveCarePlan(plan: CarePlan) {
    setCarePlan(plan);
    await AsyncStorage.setItem(CAREPLAN_KEY, JSON.stringify(plan));
  }

  async function completeOnboarding(newProfile: CaregiverProfile) {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(newProfile));
    setProfile(newProfile);
    setIsOnboarded(true);
  }

  async function updateProfile(newProfile: CaregiverProfile) {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(newProfile));
    setProfile(newProfile);
  }

  async function addAppointment(apt: Omit<Appointment, "id" | "done">) {
    const newApt: Appointment = { ...apt, id: generateId(), done: false };
    const updated = {
      ...carePlan,
      appointments: [...carePlan.appointments, newApt],
    };
    await saveCarePlan(updated);
  }

  async function toggleAppointment(id: string) {
    const updated = {
      ...carePlan,
      appointments: carePlan.appointments.map((a) =>
        a.id === id ? { ...a, done: !a.done } : a
      ),
    };
    await saveCarePlan(updated);
  }

  async function deleteAppointment(id: string) {
    const updated = {
      ...carePlan,
      appointments: carePlan.appointments.filter((a) => a.id !== id),
    };
    await saveCarePlan(updated);
  }

  async function addMedication(med: Omit<Medication, "id" | "done">) {
    const newMed: Medication = { ...med, id: generateId(), done: false };
    const updated = {
      ...carePlan,
      medications: [...carePlan.medications, newMed],
    };
    await saveCarePlan(updated);
  }

  async function toggleMedication(id: string) {
    const updated = {
      ...carePlan,
      medications: carePlan.medications.map((m) =>
        m.id === id ? { ...m, done: !m.done } : m
      ),
    };
    await saveCarePlan(updated);
  }

  async function deleteMedication(id: string) {
    const updated = {
      ...carePlan,
      medications: carePlan.medications.filter((m) => m.id !== id),
    };
    await saveCarePlan(updated);
  }

  async function addTask(task: Omit<Task, "id" | "done">) {
    const newTask: Task = { ...task, id: generateId(), done: false };
    const updated = {
      ...carePlan,
      tasks: [...carePlan.tasks, newTask],
    };
    await saveCarePlan(updated);
  }

  async function toggleTask(id: string) {
    const updated = {
      ...carePlan,
      tasks: carePlan.tasks.map((t) =>
        t.id === id ? { ...t, done: !t.done } : t
      ),
    };
    await saveCarePlan(updated);
  }

  async function deleteTask(id: string) {
    const updated = {
      ...carePlan,
      tasks: carePlan.tasks.filter((t) => t.id !== id),
    };
    await saveCarePlan(updated);
  }

  async function resetOnboarding() {
    await AsyncStorage.removeItem(PROFILE_KEY);
    setProfile(null);
    setIsOnboarded(false);
  }

  return (
    <AppContext.Provider
      value={{
        isLoading,
        isOnboarded,
        profile,
        carePlan,
        completeOnboarding,
        updateProfile,
        addAppointment,
        toggleAppointment,
        deleteAppointment,
        addMedication,
        toggleMedication,
        deleteMedication,
        addTask,
        toggleTask,
        deleteTask,
        resetOnboarding,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
