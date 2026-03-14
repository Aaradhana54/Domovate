import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
} from "react-native";
import EncryptedStorage from "react-native-encrypted-storage";

const COLORS = {
  bg: "#F6F7F9",
  card: "#FFFFFF",
  primary: "#2E7D6B",
  textMain: "#1F2937",
  textSub: "#6B7280",
  border: "#D1D5DB",
};

const BASE_AREAS = [
  "Kitchen",
  "Bedroom",
  "Living Room",
  "Bathroom",
  "Balcony",
  "Dining Room",
  "Office",
  "Garage",
];

const getNextName = (base, areas) => {
  const same = areas.filter((a) => a.name.startsWith(base));
  if (same.length === 0) return base;
  return `${base} ${same.length + 1}`;
};

export default function AddAreaScreen({ navigation }) {
  const [areas, setAreas] = useState([]);

  useEffect(() => {
    (async () => {
      const raw = await EncryptedStorage.getItem("homeAreas");
      setAreas(raw ? JSON.parse(raw) : []);
    })();
  }, []);

  const addArea = async (base) => {
    const finalName = getNextName(base, areas);

    const newArea = {
      id: finalName.toLowerCase().replace(/\s/g, "_"),
      name: finalName,
      devices: [],
    };

    const updated = [...areas, newArea];
    setAreas(updated);
    await EncryptedStorage.setItem("homeAreas", JSON.stringify(updated));

    Alert.alert("Added ✅", `${finalName} added`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Area</Text>
      <Text style={styles.sub}>Select a room</Text>

      <FlatList
        data={BASE_AREAS}
        keyExtractor={(i) => i}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => addArea(item)}
          >
            <Text style={styles.cardText}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={styles.doneBtn}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.doneText}>Done</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 20 },
  title: { fontSize: 22, fontWeight: "800" },
  sub: { color: COLORS.textSub, marginBottom: 14 },
  card: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardText: { fontSize: 16, fontWeight: "700" },
  doneBtn: { marginTop: 10, alignItems: "center", padding: 14 },
  doneText: { color: COLORS.primary, fontWeight: "700" },
});
