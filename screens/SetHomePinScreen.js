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

const COLORS = {
  bg: "#F6F7F9",
  card: "#FFFFFF",
  primary: "#2E7D6B",
  textMain: "#1F2937",
  textSub: "#6B7280",
  border: "#D1D5DB",
  inputBg: "#F9FAFB",
};

export default function SetHomePinScreen({ navigation }) {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const onSavePress = () => {
    // 🔴 CASE 1: EMPTY
    if (pin === "" || confirmPin === "") {
      Alert.alert(
        "Missing PIN",
        "Please enter PIN and Confirm PIN."
      );
      return;
    }

    // 🔴 CASE 2: LENGTH
    if (pin.length !== 4 || confirmPin.length !== 4) {
      Alert.alert(
        "Invalid PIN",
        "PIN must be exactly 4 digits."
      );
      return;
    }

    // 🔴 CASE 3: MISMATCH (THIS IS YOUR ISSUE)
    if (pin !== confirmPin) {
      Alert.alert(
        "PIN Mismatch ❌",
        "Confirm PIN does not match the entered PIN.",
        [{ text: "OK" }]
      );
      return;
    }

    // ✅ SUCCESS (navigation ONLY here)
    savePin();
  };

  const savePin = async () => {
    try {
      await EncryptedStorage.setItem("homePin", pin);

      // ⏳ delay navigation so UI thread free rahe
      setTimeout(() => {
        navigation.replace("SetHomeName");
      }, 150);
    } catch (e) {
      Alert.alert("Error", "Failed to save PIN.");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Set Home PIN 🔐</Text>
        <Text style={styles.sub}>Enter & confirm 4-digit PIN</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter PIN"
          placeholderTextColor="#9CA3AF"
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
          value={pin}
          onChangeText={(t) => setPin(t.replace(/[^0-9]/g, ""))}
        />

        <TextInput
          style={styles.input}
          placeholder="Confirm PIN"
          placeholderTextColor="#9CA3AF"
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
          value={confirmPin}
          onChangeText={(t) => setConfirmPin(t.replace(/[^0-9]/g, ""))}
        />

        <TouchableOpacity
          style={styles.button}
          activeOpacity={0.8}
          onPress={onSavePress}
        >
          <Text style={styles.buttonText}>Save & Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* 🎨 STYLES */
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
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.textMain,
    textAlign: "center",
    marginBottom: 6,
  },
  sub: {
    fontSize: 13,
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
    color: COLORS.textMain,
    marginBottom: 14,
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
