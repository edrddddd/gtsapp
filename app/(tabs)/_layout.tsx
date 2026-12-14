import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { usePalette, Icon } from "../../src/ui";
export default function Menu() {
  const p = usePalette();
  const tabs: [string, string, Icon][] = [
    ["index", "Inicio", "home-outline"],
    ["cursos", "Cursos", "albums-outline"],
    ["mis", "Mis cursos", "school-outline"],
    ["perfil", "Perfil", "person-outline"],
  ];
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: p.accent,
        tabBarInactiveTintColor: p.muted,
        tabBarStyle: { backgroundColor: p.card, borderTopColor: p.line },
        tabBarLabelStyle: { fontFamily: "Poppins_600SemiBold", fontSize: 11 },
      }}
    >
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color }) => (
              <Ionicons name={icon} size={22} color={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
