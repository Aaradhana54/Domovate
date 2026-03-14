import React, { useState } from "react";
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from "react-native";
import { toggleRelay } from "../api/ShellyService";

export default function RelayButton({ ip, initialState = false }) {
  const [state, setState] = useState(initialState);
  const [loading, setLoading] = useState(false);

  const onToggle = async () => {
    setLoading(true);

    const success = await toggleRelay(ip);

    if (success) {
      setState((prev) => !prev);
    } else {
      alert("Device not responding");
    }

    setLoading(false);
  };

  return (
    <TouchableOpacity
      style={[styles.btn, state ? styles.on : styles.off]}
      onPress={onToggle}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.text}>{state ? "ON" : "OFF"}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 8,
    paddingHorizontal: 22,
    borderRadius: 20,
    marginTop: 8,
  },
  on: { backgroundColor: "#16A34A" },
  off: { backgroundColor: "#DC2626" },
  text: { color: "#fff", fontWeight: "700" },
});
