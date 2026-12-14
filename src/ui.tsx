import React, { ReactNode, useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  TextInputProps,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  useColorScheme,
  Image,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import type { Course } from "./api";
export const green = "#2c6b47",
  navy = "#1f3c56",
  orange = "#ff8c00",
  sky = "#a7c7e7";
export function usePalette() {
  return useColorScheme() === "dark"
    ? {
        bg: "#101D28",
        card: "#1b3041",
        ink: "#ffffff",
        muted: "#b7cbd9",
        accent: "#92dfac",
        line: "#365062",
      }
    : {
        bg: "#f4f7f6",
        card: "#ffffff",
        ink: navy,
        muted: "#536879",
        accent: green,
        line: "#d1d1d1",
      };
}
export type Icon = React.ComponentProps<typeof Ionicons>["name"];
export function Label({
  children,
  kind = "body",
  color,
}: {
  children: ReactNode;
  kind?: "title" | "head" | "body" | "small" | "tag";
  color?: string;
}) {
  const p = usePalette();
  return (
    <Text
      style={{
        flexShrink: 1,
        color:
          color ||
          (kind === "small" ? p.muted : kind === "tag" ? p.accent : p.ink),
        fontFamily:
          kind === "body" || kind === "small"
            ? "Poppins_400Regular"
            : "Poppins_600SemiBold",
        fontSize: { title: 27, head: 18, body: 14, small: 12, tag: 12 }[kind],
      }}
    >
      {children}
    </Text>
  );
}
export function Row({ children }: { children: ReactNode }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap",
      }}
    >
      {children}
    </View>
  );
}
export function Box({
  children,
  dark = false,
}: {
  children: ReactNode;
  dark?: boolean;
}) {
  const p = usePalette();
  return (
    <View
      style={{
        backgroundColor: dark ? navy : p.card,
        padding: 18,
        borderRadius: 20,
        gap: 10,
        borderWidth: 0.5,
        borderColor: dark ? navy : p.line,
      }}
    >
      {children}
    </View>
  );
}
export function Page({
  children,
  refresh,
  busy = false,
  back = false,
}: {
  children: ReactNode;
  refresh?: () => void;
  busy?: boolean;
  back?: boolean;
}) {
  const p = usePalette();
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: p.bg }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          refreshControl={
            refresh ? (
              <RefreshControl refreshing={busy} onRefresh={refresh} />
            ) : undefined
          }
          contentContainerStyle={{
            padding: 20,
            paddingBottom: 60,
            gap: 16,
            maxWidth: 720,
            width: "100%",
            alignSelf: "center",
          }}
        >
          {back && (
            <Row>
              <Btn
                icon="arrow-back"
                secondary
                label="Volver"
                onPress={() =>
                  router.canGoBack() ? router.back() : router.replace("/")
                }
              />
            </Row>
          )}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Btn({
  label,
  onPress,
  icon,
  secondary,
  danger,
  disabled,
}: {
  label: string;
  onPress: () => void;
  icon?: Icon;
  secondary?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  const p = usePalette(),
    color = secondary ? p.ink : "white";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        borderRadius: 14,
        backgroundColor: secondary ? p.card : danger ? "#a63632" : green,
        borderWidth: secondary ? 1 : 0,
        borderColor: p.line,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
        paddingHorizontal: 15,
        paddingVertical: 12,
        minHeight: 46,
        opacity: pressed || disabled ? 0.55 : 1,
      })}
    >
      {icon && <Ionicons name={icon} size={19} color={color} />}
      <Label kind="tag" color={color}>
        {label}
      </Label>
    </Pressable>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const p = usePalette();
  return (
    <View style={{ gap: 5 }}>
      <Label kind="tag">{label}</Label>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={p.muted}
        autoCapitalize="none"
        {...props}
        style={{
          backgroundColor: p.card,
          color: p.ink,
          fontFamily: "Poppins_400Regular",
          fontSize: 14,
          padding: 13,
          borderRadius: 13,
          borderWidth: 1,
          borderColor: p.line,
          minHeight: props.multiline ? 88 : 49,
        }}
      />
    </View>
  );
}
export function Choices({
  items,
  value,
  onChange,
}: {
  items: string[];
  value: string;
  onChange: (s: string) => void;
}) {
  return (
    <Row>
      {items.map((i) => (
        <Btn
          key={i}
          label={i}
          secondary={i !== value}
          onPress={() => onChange(i)}
        />
      ))}
    </Row>
  );
}
export function Loading() {
  return (
    <View style={{ flex: 1, justifyContent: "center" }}>
      <ActivityIndicator size="large" color={green} />
    </View>
  );
}
export function Cover({ course }: { course: Course }) {
  const [error, set] = useState(false);
  return (
    <View
      style={{
        height: 158,
        borderRadius: 15,
        overflow: "hidden",
        backgroundColor: navy,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {error ? (
        <Ionicons name="analytics" size={76} color={sky} />
      ) : (
        <Image
          accessibilityLabel={course.title}
          source={{ uri: course.image }}
          onError={() => set(true)}
          style={{ width: "100%", height: "100%" }}
        />
      )}
      <View
        style={{
          position: "absolute",
          left: 12,
          bottom: 12,
          borderRadius: 10,
          backgroundColor: navy,
          paddingHorizontal: 12,
          paddingVertical: 6,
        }}
      >
        <Label kind="tag" color="white">
          {course.category}
        </Label>
      </View>
    </View>
  );
}
export const money = (c: Course) =>
  c.price ? "$" + Number(c.price).toFixed(2) + " MXN" : "Gratis";
export function Card({ course: c }: { course: Course }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push("/curso/" + c.id)}
    >
      <Box>
        <Cover course={c} />
        <Row>
          <Ionicons name="calendar-outline" size={16} color={orange} />
          <Label kind="small">
            {c.starts} · {c.status}
          </Label>
        </Row>
        <Label kind="head">{c.title}</Label>
        <Label>{c.description}</Label>
        <Row>
          <Label kind="tag">{money(c)}</Label>
          <View style={{ flex: 1 }} />
          <Label kind="tag">Ver curso →</Label>
        </Row>
      </Box>
    </Pressable>
  );
}
export function Brand() {
  return (
    <Row>
      <View style={{ backgroundColor: green, padding: 9, borderRadius: 13 }}>
        <Ionicons color="white" name="git-network-outline" size={24} />
      </View>
      <Label kind="head">
        GTS Academy<Text style={{ color: orange }}> •</Text>
      </Label>
    </Row>
  );
}
