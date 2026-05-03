import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { fetch } from "expo/fetch";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

let messageCounter = 0;
function generateUniqueId(): string {
  messageCounter++;
  return `msg-${Date.now()}-${messageCounter}-${Math.random().toString(36).substr(2, 9)}`;
}

const QUICK_PROMPTS = [
  "I feel completely overwhelmed",
  "I don't know how to ask for help",
  "I'm exhausted and running on empty",
  "Help me talk to a difficult family member",
  "I need someone to tell me I'm doing okay",
];

function TypingIndicator({ colors }: { colors: ReturnType<typeof useColors> }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-end",
        paddingHorizontal: 16,
        paddingVertical: 6,
        gap: 8,
      }}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 17,
          backgroundColor: colors.primaryLight,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name="leaf" size={14} color={colors.primary} />
      </View>
      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 18,
          borderBottomLeftRadius: 4,
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderWidth: 1,
          borderColor: colors.border,
          flexDirection: "row",
          gap: 5,
          alignItems: "center",
        }}
      >
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={{
              width: 7,
              height: 7,
              borderRadius: 3.5,
              backgroundColor: colors.primary,
              opacity: 0.4 + i * 0.3,
            }}
          />
        ))}
      </View>
    </View>
  );
}

function MessageBubble({
  message,
  colors,
}: {
  message: Message;
  colors: ReturnType<typeof useColors>;
}) {
  const isUser = message.role === "user";
  return (
    <View
      style={{
        flexDirection: isUser ? "row-reverse" : "row",
        alignItems: "flex-end",
        paddingHorizontal: 14,
        paddingVertical: 4,
        gap: 8,
      }}
    >
      {!isUser && (
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: 17,
            backgroundColor: colors.primaryLight,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 2,
          }}
        >
          <Ionicons name="leaf" size={14} color={colors.primary} />
        </View>
      )}
      <View style={{ maxWidth: "76%" }}>
        {isUser ? (
          <LinearGradient
            colors={[colors.primary, "#3A6650"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: 20,
              borderBottomRightRadius: 4,
              paddingHorizontal: 16,
              paddingVertical: 12,
            }}
          >
            <Text style={{ fontSize: 15, lineHeight: 22, color: "#FFFFFF" }}>
              {message.content}
            </Text>
          </LinearGradient>
        ) : (
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 20,
              borderBottomLeftRadius: 4,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text
              style={{
                fontSize: 15,
                lineHeight: 23,
                color: colors.foreground,
              }}
            >
              {message.content}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function SupportScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile } = useApp();
  const inputRef = useRef<TextInput>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showTyping, setShowTyping] = useState(false);

  const topPad = Platform.OS === "web" ? 0 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  async function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const currentMessages = [...messages];
    const userMsg: Message = {
      id: generateUniqueId(),
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsStreaming(true);
    setShowTyping(true);

    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN;
      const baseUrl = domain ? `https://${domain}/` : "/";
      const chatHistory = [
        ...currentMessages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: trimmed },
      ];

      const response = await fetch(`${baseUrl}api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          messages: chatHistory,
          caregiverContext: {
            name: profile?.name,
            relationship: profile?.relationship,
            diagnosisType: profile?.diagnosisType,
            journeyStage: profile?.journeyStage,
          },
        }),
      });

      if (!response.ok) throw new Error("Failed to get response");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let fullContent = "";
      let buffer = "";
      let assistantAdded = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data) as { content?: string };
            if (parsed.content) {
              fullContent += parsed.content;
              if (!assistantAdded) {
                setShowTyping(false);
                setMessages((prev) => [
                  ...prev,
                  { id: generateUniqueId(), role: "assistant", content: fullContent },
                ]);
                assistantAdded = true;
              } else {
                setMessages((prev) => {
                  const updated = [...prev];
                  const last = updated[updated.length - 1];
                  if (last) updated[updated.length - 1] = { ...last, content: fullContent };
                  return updated;
                });
              }
            }
          } catch {}
        }
      }
    } catch {
      setShowTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: generateUniqueId(),
          role: "assistant",
          content: "I'm having trouble connecting right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setIsStreaming(false);
      setShowTyping(false);
    }
  }

  const reversedMessages = [...messages].reverse();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={[colors.primary, "#3A6650"]}
        style={{
          paddingTop: topPad + (Platform.OS === "web" ? 16 : 16),
          paddingBottom: 20,
          paddingHorizontal: 20,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: "rgba(255,255,255,0.2)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="leaf" size={20} color="#FFFFFF" />
          </View>
          <View>
            <Text
              style={{
                fontSize: 17,
                fontWeight: "800",
                color: "#FFFFFF",
              }}
            >
              Aftercare Companion
            </Text>
            <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", marginTop: 1 }}>
              Here to listen, always
            </Text>
          </View>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        {messages.length === 0 && !showTyping ? (
          /* Empty state */
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 28,
            }}
          >
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: colors.primaryLight,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <Ionicons name="leaf" size={36} color={colors.primary} />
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
              How are you doing,{"\n"}
              {profile?.name ?? "there"}?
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
              Whatever you're carrying right now —{"\n"}you can share it here. No judgment.
            </Text>

            <View style={{ width: "100%", gap: 8 }}>
              {QUICK_PROMPTS.map((prompt) => (
                <Pressable
                  key={prompt}
                  onPress={() => {
                    Haptics.selectionAsync();
                    handleSend(prompt);
                  }}
                  style={{
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 13,
                    borderWidth: 1.5,
                    borderColor: colors.primary + "40",
                    backgroundColor: colors.primaryLight,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <Feather name="message-circle" size={15} color={colors.primary} />
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 14,
                      color: colors.foreground,
                      fontWeight: "500",
                    }}
                  >
                    {prompt}
                  </Text>
                  <Feather name="arrow-right" size={14} color={colors.primary} />
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <FlatList
            data={reversedMessages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <MessageBubble message={item} colors={colors} />}
            inverted={!!messages.length}
            ListHeaderComponent={showTyping ? <TypingIndicator colors={colors} /> : null}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingVertical: 12 }}
          />
        )}

        {/* Input row */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            paddingHorizontal: 14,
            paddingVertical: 10,
            paddingBottom: bottomPad + 10,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.background,
            gap: 10,
          }}
        >
          <TextInput
            ref={inputRef}
            style={{
              flex: 1,
              minHeight: 44,
              maxHeight: 120,
              borderRadius: 22,
              paddingHorizontal: 16,
              paddingVertical: 11,
              fontSize: 15,
              backgroundColor: colors.card,
              borderWidth: 1.5,
              borderColor: inputText ? colors.primary + "80" : colors.border,
              color: colors.foreground,
            }}
            placeholder="Share how you're feeling..."
            placeholderTextColor={colors.mutedForeground}
            value={inputText}
            onChangeText={setInputText}
            multiline
            blurOnSubmit={false}
            onSubmitEditing={() => {
              handleSend(inputText);
              inputRef.current?.focus();
            }}
          />
          <Pressable
            onPress={() => {
              handleSend(inputText);
              inputRef.current?.focus();
            }}
            disabled={!inputText.trim() || isStreaming}
          >
            <LinearGradient
              colors={
                inputText.trim() && !isStreaming
                  ? [colors.primary, "#3A6650"]
                  : [colors.muted, colors.muted]
              }
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isStreaming ? (
                <ActivityIndicator size="small" color={colors.mutedForeground} />
              ) : (
                <Feather
                  name="send"
                  size={17}
                  color={inputText.trim() ? "#FFFFFF" : colors.mutedForeground}
                />
              )}
            </LinearGradient>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
