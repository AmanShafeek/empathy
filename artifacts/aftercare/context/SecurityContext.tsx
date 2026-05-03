import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState, type AppStateStatus, Platform } from "react-native";

const PIN_KEY = "aftercare_pin";
const PIN_ENABLED_KEY = "aftercare_pin_enabled";
const BIOMETRICS_ENABLED_KEY = "aftercare_biometrics_enabled";
const LOCK_TIMEOUT_MS = 30_000; // 30 seconds in background

type SecurityContextType = {
  isLocked: boolean;
  isPinEnabled: boolean;
  isBiometricEnabled: boolean;
  hasBiometrics: boolean;
  biometricType: string;
  isSecurityLoading: boolean;
  setupPin: (pin: string) => Promise<void>;
  verifyPin: (pin: string) => boolean;
  disablePin: () => Promise<void>;
  toggleBiometrics: () => Promise<void>;
  lock: () => void;
  unlock: () => void;
  authenticateWithBiometrics: () => Promise<boolean>;
};

const SecurityContext = createContext<SecurityContextType | null>(null);

export function SecurityProvider({ children }: { children: React.ReactNode }) {
  const [isLocked, setIsLocked] = useState(false);
  const [isPinEnabled, setIsPinEnabled] = useState(false);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [hasBiometrics, setHasBiometrics] = useState(false);
  const [biometricType, setBiometricType] = useState("Biometrics");
  const [isSecurityLoading, setIsSecurityLoading] = useState(true);
  const [storedPin, setStoredPin] = useState<string | null>(null);
  const backgroundTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    async function init() {
      try {
        // Check biometric capability
        const compatible = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        const capable = compatible && enrolled;
        setHasBiometrics(capable);

        if (capable) {
          const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
          if (
            types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)
          ) {
            setBiometricType("Face ID");
          } else if (
            types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)
          ) {
            setBiometricType("Touch ID");
          }
        }

        // Load PIN state
        let pinEnabled = false;
        let bioEnabled = false;
        if (Platform.OS === "web") {
          pinEnabled = localStorage.getItem(PIN_ENABLED_KEY) === "true";
          bioEnabled = false; // biometrics not supported on web
          if (pinEnabled) {
            const pin = localStorage.getItem(PIN_KEY);
            setStoredPin(pin);
          }
        } else {
          const pinEnabledVal = await SecureStore.getItemAsync(PIN_ENABLED_KEY);
          pinEnabled = pinEnabledVal === "true";
          const bioEnabledVal = await SecureStore.getItemAsync(BIOMETRICS_ENABLED_KEY);
          bioEnabled = bioEnabledVal === "true" && capable;
          if (pinEnabled) {
            const pin = await SecureStore.getItemAsync(PIN_KEY);
            setStoredPin(pin);
          }
        }

        setIsPinEnabled(pinEnabled);
        setIsBiometricEnabled(bioEnabled);

        if (pinEnabled) {
          setIsLocked(true);
        }
      } finally {
        setIsSecurityLoading(false);
      }
    }

    init();
  }, []);

  // Lock on background
  useEffect(() => {
    if (!isPinEnabled) return;

    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (
          appStateRef.current === "active" &&
          (nextState === "background" || nextState === "inactive")
        ) {
          backgroundTimerRef.current = setTimeout(() => {
            setIsLocked(true);
          }, LOCK_TIMEOUT_MS);
        }

        if (nextState === "active") {
          if (backgroundTimerRef.current) {
            clearTimeout(backgroundTimerRef.current);
            backgroundTimerRef.current = null;
          }
        }

        appStateRef.current = nextState;
      }
    );

    return () => {
      subscription.remove();
      if (backgroundTimerRef.current) {
        clearTimeout(backgroundTimerRef.current);
      }
    };
  }, [isPinEnabled]);

  const setupPin = useCallback(async (pin: string) => {
    if (Platform.OS === "web") {
      localStorage.setItem(PIN_KEY, pin);
      localStorage.setItem(PIN_ENABLED_KEY, "true");
    } else {
      await SecureStore.setItemAsync(PIN_KEY, pin);
      await SecureStore.setItemAsync(PIN_ENABLED_KEY, "true");
    }
    setStoredPin(pin);
    setIsPinEnabled(true);
  }, []);

  const verifyPin = useCallback(
    (pin: string): boolean => {
      return storedPin === pin;
    },
    [storedPin]
  );

  const disablePin = useCallback(async () => {
    if (Platform.OS === "web") {
      localStorage.removeItem(PIN_KEY);
      localStorage.setItem(PIN_ENABLED_KEY, "false");
      localStorage.setItem(BIOMETRICS_ENABLED_KEY, "false");
    } else {
      await SecureStore.deleteItemAsync(PIN_KEY);
      await SecureStore.setItemAsync(PIN_ENABLED_KEY, "false");
      await SecureStore.setItemAsync(BIOMETRICS_ENABLED_KEY, "false");
    }
    setStoredPin(null);
    setIsPinEnabled(false);
    setIsBiometricEnabled(false);
    setIsLocked(false);
  }, []);

  const toggleBiometrics = useCallback(async () => {
    const next = !isBiometricEnabled;
    if (Platform.OS !== "web") {
      await SecureStore.setItemAsync(BIOMETRICS_ENABLED_KEY, next ? "true" : "false");
    }
    setIsBiometricEnabled(next);
  }, [isBiometricEnabled]);

  const lock = useCallback(() => {
    if (isPinEnabled) setIsLocked(true);
  }, [isPinEnabled]);

  const unlock = useCallback(() => {
    setIsLocked(false);
  }, []);

  const authenticateWithBiometrics = useCallback(async (): Promise<boolean> => {
    if (!hasBiometrics || !isBiometricEnabled) return false;
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Verify your identity to access Aftercare",
        fallbackLabel: "Use PIN",
        cancelLabel: "Cancel",
        disableDeviceFallback: false,
      });
      return result.success;
    } catch {
      return false;
    }
  }, [hasBiometrics, isBiometricEnabled]);

  return (
    <SecurityContext.Provider
      value={{
        isLocked,
        isPinEnabled,
        isBiometricEnabled,
        hasBiometrics,
        biometricType,
        isSecurityLoading,
        setupPin,
        verifyPin,
        disablePin,
        toggleBiometrics,
        lock,
        unlock,
        authenticateWithBiometrics,
      }}
    >
      {children}
    </SecurityContext.Provider>
  );
}

export function useSecurity() {
  const ctx = useContext(SecurityContext);
  if (!ctx) throw new Error("useSecurity must be used inside SecurityProvider");
  return ctx;
}
