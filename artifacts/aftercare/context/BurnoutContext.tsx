import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

export interface MoodLog {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  timestamp: number;
  mood: number; // 1-5
  sleep: number; // 1-5
  stress: number; // 1-5 (5 = very stressed)
  energy: number; // 1-5
}

interface BurnoutContextValue {
  logs: MoodLog[];
  todayLog: MoodLog | null;
  burnoutScore: number; // 0-100
  weeklyLogs: MoodLog[];
  logCheckIn: (data: {
    mood: number;
    sleep: number;
    stress: number;
    energy: number;
  }) => Promise<void>;
  hasCheckedInToday: boolean;
}

const BurnoutContext = createContext<BurnoutContextValue | null>(null);
const LOGS_KEY = "aftercare_burnout_logs";

function getTodayDate() {
  return new Date().toISOString().split("T")[0] ?? "";
}

function calculateBurnoutScore(logs: MoodLog[]): number {
  if (logs.length === 0) return 0;
  const last7 = logs.slice(-7);
  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const avgMood = avg(last7.map((l) => l.mood));
  const avgSleep = avg(last7.map((l) => l.sleep));
  const avgStress = avg(last7.map((l) => l.stress));
  const avgEnergy = avg(last7.map((l) => l.energy));
  // High burnout = low mood, low sleep, high stress, low energy
  const burnout =
    ((5 - avgMood) / 4) * 0.3 +
    ((5 - avgSleep) / 4) * 0.25 +
    ((avgStress - 1) / 4) * 0.25 +
    ((5 - avgEnergy) / 4) * 0.2;
  return Math.round(burnout * 100);
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function BurnoutProvider({ children }: { children: React.ReactNode }) {
  const [logs, setLogs] = useState<MoodLog[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(LOGS_KEY).then((data) => {
      if (data) setLogs(JSON.parse(data));
    });
  }, []);

  const today = getTodayDate();
  const todayLog = logs.find((l) => l.date === today) ?? null;
  const hasCheckedInToday = !!todayLog;
  const burnoutScore = calculateBurnoutScore(logs);

  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  const weeklyLogs = logs.filter((l) => l.timestamp >= sevenDaysAgo);

  async function logCheckIn(data: {
    mood: number;
    sleep: number;
    stress: number;
    energy: number;
  }) {
    const newLog: MoodLog = {
      id: generateId(),
      date: today,
      timestamp: Date.now(),
      ...data,
    };
    const filtered = logs.filter((l) => l.date !== today);
    const updated = [...filtered, newLog];
    setLogs(updated);
    await AsyncStorage.setItem(LOGS_KEY, JSON.stringify(updated));
  }

  return (
    <BurnoutContext.Provider
      value={{
        logs,
        todayLog,
        burnoutScore,
        weeklyLogs,
        logCheckIn,
        hasCheckedInToday,
      }}
    >
      {children}
    </BurnoutContext.Provider>
  );
}

export function useBurnout() {
  const ctx = useContext(BurnoutContext);
  if (!ctx) throw new Error("useBurnout must be used within BurnoutProvider");
  return ctx;
}
