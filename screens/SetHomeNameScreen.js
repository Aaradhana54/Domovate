import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from "react-native";
import EncryptedStorage from "react-native-encrypted-storage";

/* 🌿 SAME SOFT THEME */
const COLORS = {
  bg: "#F6F7F9",
  card: "#FFFFFF",
  primary: "#2E7D6B",
  primaryDark: "#25665A",
  textMain: "#1F2937",
  textSub: "#6B7280",
  border: "#D1D5DB",
  inputBg: "#F9FAFB",
};

export default function SetHomeNameScreen({ navigation }) {
  const [name, setName] = useState("");

  const saveAndNext = async () => {
    const trimmed = name.trim();

    if (!trimmed) {
      Alert.alert("Home name required", "Please enter your home name.");
      return;
    }

    try {
      // ✅ Save home name
      await EncryptedStorage.setItem("homeName", trimmed);

      // ✅ MARK SETUP COMPLETE (ONLY HERE)
      await EncryptedStorage.setItem("setupCompleted", "true");

      console.log("Home name saved & setup completed");

      // 👉 Next always Wi-Fi
      navigation.replace("WifiScan");
    } catch (e) {
      console.log("Error saving home name", e);
      Alert.alert("Error", "Could not save home name.");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Name Your Home 🏡</Text>
        <Text style={styles.subtitle}>
          Give your home a friendly name
        </Text>

        <TextInput
          style={styles.input}
          placeholder="My Sweet Home"
          placeholderTextColor="#9CA3AF"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          autoCorrect={false}
        />

        <TouchableOpacity style={styles.button} onPress={saveAndNext}>
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* 🎨 STYLES MERGED IN SAME FILE */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 22,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.textMain,
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSub,
    textAlign: "center",
    marginBottom: 18,
  },
  input: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.inputBg,
    paddingHorizontal: 16,
    fontSize: 16,
    color: COLORS.textMain, // 🔥 typing clearly visible
    marginBottom: 16,
  },
  button: {
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
