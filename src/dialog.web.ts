import type { AlertButton } from "react-native";

export const Alert = {
  alert(title: string, body?: string, buttons?: AlertButton[]) {
    const text = [title, body].filter(Boolean).join("\n\n");
    if (!buttons?.length) return window.alert(text);
    const accepted = window.confirm(text);
    buttons.find(b => (b.style !== "cancel") === accepted)?.onPress?.();
  },
};
