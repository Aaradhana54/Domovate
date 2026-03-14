import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from "react-native";

const UNIVERSAL_PIN = "9999";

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

export default function UniversalPinScreen({ navigation }) {
  const [pin, setPin] = useState("");

  const check = () => {
    if (pin === UNIVERSAL_PIN) navigation.replace("SetHomePin");
    else Alert.alert("Wrong Universal PIN");
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Welcome 🌿</Text>
        <Text style={styles.subtitle}>Enter Universal PIN</Text>

        <TextInput
          style={styles.input}
          secureTextEntry
          keyboardType="number-pad"
          maxLength={4}
          value={pin}
          onChangeText={setPin}
          textAlign="center"
          placeholder="• • • •"
          placeholderTextColor="#9CA3AF"
        />

        <TouchableOpacity style={styles.button} onPress={check}>
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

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
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: COLORS.textMain,
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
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
    color: COLORS.textMain,   // ✅ TEXT NOW VISIBLE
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
