import React, { useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ScrollView,
  StatusBar,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";

import EncryptedStorage from "react-native-encrypted-storage";
import { useFocusEffect } from "@react-navigation/native";
import * as DocumentPicker from "@react-native-documents/picker";
import RNFS from "react-native-fs";

/* ================= THEME ================= */
const COLORS = {
  bg: "#F6F7F9",
  card: "#FFFFFF",
  primary: "#2E7D6B",
  danger: "#DC2626",
  textMain: "#1F2937",
  textSub: "#6B7280",
  border: "#D1D5DB",
};

const UNIVERSAL_PIN = "9999";
const DOUBLE_TAP_DELAY = 350;

/* ================= SETTINGS ITEM ================= */
const SettingItem = ({ title, subtitle, onPress, danger }) => (
  <TouchableOpacity
    style={[
      styles.settingCard,
      danger && { borderColor: COLORS.danger },
    ]}
    onPress={onPress}
    activeOpacity={0.85}
  >
    <Text
      style={[
        styles.settingTitle,
        danger && { color: COLORS.danger },
      ]}
    >
      {title}bm
    </Text>
    {subtitle ? <Text style={styles.settingSub}>{subtitle}</Text> : null}
  </TouchableOpacity>
);

/* ================= XML PARSER ================= */
const parseXmlConfig = (xml) => {
  const deviceRegex = /<device[\s\S]*?<\/device>/gi;
  const devices = [];

  const getTag = (block, tag) => {
    const r = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, "i");
    const m = block.match(r);
    return m ? m[1].trim() : null;
  };

  let match;
  while ((match = deviceRegex.exec(xml))) {
    const block = match[0];

    const name = getTag(block, "name");
    const room = getTag(block, "room");
    const pin = getTag(block, "pin");

    if (!name || !room || !pin) {
      throw new Error("Invalid XML: name / room / pin missing");
    }

    devices.push({
      id: Math.random().toString(36).slice(2),
      name,
      room,
      pin: Number(pin),
      state: false,
    });
  }

  if (!devices.length) {
    throw new Error("No <device> found in XML");
  }

  return devices;
};

export default function HomeScreen({ navigation }) {
  const [showXmlChoice, setShowXmlChoice] = useState(false);
const [showManualXml, setShowManualXml] = useState(false);
const [manualXml, setManualXml] = useState("");

  const [homeName, setHomeName] = useState("Domovota");
  const [areas, setAreas] = useState([]);
  const [homePin, setHomePin] = useState(null);

  const [pinInput, setPinInput] = useState("");
  const [showPinModal, setShowPinModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const lastTap = useRef(null);

  /* LOAD DATA */
  useFocusEffect(
    useCallback(() => {
      (async () => {
        const name = await EncryptedStorage.getItem("homeName");
        const pin = await EncryptedStorage.getItem("homePin");
        const rawAreas = await EncryptedStorage.getItem("homeAreas");

        if (name) setHomeName(name);
        if (pin) setHomePin(pin);
        setAreas(rawAreas ? JSON.parse(rawAreas) : []);
      })();
    }, [])
  );

  /* DOUBLE TAP SETTINGS */
  const onSettingsPress = () => {
    const now = Date.now();
    if (lastTap.current && now - lastTap.current < DOUBLE_TAP_DELAY) {
      lastTap.current = null;
      setPinInput("");
      setShowPinModal(true);
    } else {
      lastTap.current = now;
    }
  };

  /* UNLOCK SETTINGS */
  const unlockSettings = () => {
    if (pinInput === homePin || pinInput === UNIVERSAL_PIN) {
      setShowPinModal(false);
      setShowSettings(true);
    } else {
      Alert.alert("Wrong PIN", "Incorrect Home or Universal PIN");
      setPinInput("");
    }
  };

  /* 🛠 FAULT DETECTION */
  const faultDetection = () => {
    setShowSettings(false);
    navigation.navigate("WifiScan"); // exact route name
  };

  /* 📘 USER GUIDE */
  const openGuide = () => {
    Alert.alert(
      "User Guide",
      "1. Connect Wi-Fi\n2. Scan devices\n3. Add rooms\n4. Control devices"
    );
  };

  /* 🆘 HELP */
  const openHelp = () => {
    Alert.alert(
      "Help & Support",
      "Ensure Wi-Fi is ON and permissions are allowed."
    );
  };

  /* 🔄 RESET SETUP */
  /* 🔄 FULL FACTORY RESET */
const resetSetup = () => {
  Alert.alert(
    "Factory Reset",
    "This will permanently erase all app data and return to default mode.",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: async () => {
          try {
            // 🔥 Clear secure storage
            await EncryptedStorage.clear();

            // 🔥 Clear local states
            setHomeName("Domovota");
            setHomePin(null);
            setAreas([]);
            setShowSettings(false);
            setShowPinModal(false);
            setPinInput("");

            // 🔥 Reset navigation stack completely
            navigation.reset({
              index: 0,
              routes: [{ name: "Home" }],
            });

            Alert.alert("Reset Complete ✅", "App restored to default state.");
          } catch (err) {
            Alert.alert("Reset Failed ❌", err.message);
          }
        },
      },
    ]
  );
};



  /* 📄 XML UPLOAD */
  const uploadXml = async () => {
    try {
      const res = await DocumentPicker.pick({
        type: [DocumentPicker.types.allFiles],
        copyTo: "cachesDirectory",
      });

      const file = res[0];
      const filePath = file.fileCopyUri || file.uri;

      const xmlContent = await RNFS.readFile(filePath, "utf8");
      const devices = parseXmlConfig(xmlContent);

      await EncryptedStorage.setItem(
        "xmlDevices",
        JSON.stringify(devices)
      );

      Alert.alert(
        "Success ✅",
        `Devices found: ${devices.length}`
      );

      setShowSettings(false);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) return;
      Alert.alert("XML Error ❌", err.message);
    }
  };

  /* ================= UI ================= */
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{homeName}</Text>
        <TouchableOpacity onPress={onSettingsPress}>
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.welcomeBox}>
        <Text style={styles.welcome}>Welcome to Domovota ❤️</Text>
        <Text style={styles.sub}>Your smart home dashboard</Text>
      </View>

      <View style={styles.roomsWrap}>
        <Text style={styles.sectionTitle}>Rooms & Devices</Text>
        {areas.length === 0 ? (
          <Text style={styles.emptyText}>No rooms added yet</Text>
        ) : (
          <ScrollView>
           {areas.map((area) => (
  <View key={area.id} style={styles.roomCard}>
    <Text style={styles.roomName}>{area.name}</Text>

    {area.devices.length === 0 ? (
      <Text style={styles.roomSub}>No devices</Text>
    ) : (
      area.devices.map((device) => (
        <View key={device.id} style={{ marginTop: 10 }}>
          <Text>{device.name}</Text>

          <TouchableOpacity
            style={[
              styles.toggleBtn,
              device.state ? styles.on : styles.off,
            ]}
            onPress={() => {
              // 🔥 yahin API call jayegi (Shelly)
              console.log("Toggle device:", device.ip);
            }}
          >
            <Text style={styles.toggleText}>
              {device.state ? "ON" : "OFF"}
            </Text>
          </TouchableOpacity>
        </View>
      ))
    )}
  </View>
))}

          </ScrollView>
        )}
      </View>

      {/* PIN MODAL */}
      <Modal visible={showPinModal} transparent animationType="fade">
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <KeyboardAvoidingView style={styles.modalWrap}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Master Access</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                keyboardType="number-pad"
                value={pinInput}
                onChangeText={(t) =>
                  setPinInput(t.replace(/[^0-9]/g, ""))
                }
                placeholder="Enter PIN"
              />
              <View style={styles.modalActions}>
                <TouchableOpacity onPress={() => setShowPinModal(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.confirmBtn}
                  onPress={unlockSettings}
                >
                  <Text style={styles.confirmText}>Unlock</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </Modal>
{/* XML OPTION MODAL */}
<Modal visible={showXmlChoice} transparent animationType="fade">
  <View style={styles.modalWrap}>
    <View style={styles.modalCard}>
      <Text style={styles.modalTitle}>Import XML</Text>

      <TouchableOpacity
        style={styles.confirmBtn}
        onPress={() => {
          setShowXmlChoice(false);
          setShowManualXml(true);
        }}
      >
        <Text style={styles.confirmText}>✍️ Manual Entry</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.confirmBtn, { marginTop: 10 }]}
        onPress={() => {
          setShowXmlChoice(false);
          uploadXml();
        }}
      >
        <Text style={styles.confirmText}>📂 Upload File</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={{ marginTop: 15 }}
        onPress={() => setShowXmlChoice(false)}
      >
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>
      {/* SETTINGS */}
      <Modal visible={showSettings} animationType="slide">
        <View style={styles.settingsWrap}>
          <Text style={styles.settingsTitle}>Master Settings</Text>
          

           <SettingItem
  title="➕ Add Area"
  subtitle="Create a new room"
  onPress={() => {
    setShowSettings(false);
    navigation.navigate("AddArea");
  }}
/>
  
          <SettingItem
            title="📡 Scan Devices"
            subtitle="Scan using Wi-Fi"
            onPress={faultDetection}
          />

          <SettingItem
            title="📘 User Guide"
            subtitle="How to use the app"
            onPress={openGuide}
          />

          <SettingItem
            title="🆘 Help & Support"
            subtitle="Troubleshooting"
            onPress={openHelp}
          />

          <SettingItem
            title="📄 Upload Device XML"
            subtitle="Import configuration"
           onPress={() => setShowXmlChoice(true)}
          />

          <SettingItem
            title="🔄 Reset Setup"
            subtitle="Erase all data"
            danger
            onPress={resetSetup}
          />

          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => setShowSettings(false)}
          >
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: 18, fontWeight: "700" },
  settingsIcon: { fontSize: 26 },
  welcomeBox: { alignItems: "center", marginVertical: 20 },
  welcome: { fontSize: 26, fontWeight: "800" },
  sub: { color: COLORS.textSub },
  roomsWrap: { flex: 1, paddingHorizontal: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 10 },
  emptyText: { color: COLORS.textSub },
  roomCard: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roomName: { fontWeight: "700" },
  roomSub: { color: COLORS.textSub },
  modalWrap: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: "700" },
  input: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancelText: { color: COLORS.textSub },
  confirmBtn: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  confirmText: { color: "#fff", fontWeight: "700" },
  settingsWrap: { flex: 1, paddingTop: 60, paddingHorizontal: 20 },
  settingsTitle: { fontSize: 22, fontWeight: "800", marginBottom: 20 },
  settingCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  toggleBtn: {
  paddingVertical: 6,
  paddingHorizontal: 18,
  borderRadius: 20,
  marginTop: 6,
  alignSelf: "flex-start",
},
on: { backgroundColor: "#16A34A" },
off: { backgroundColor: "#DC2626" },
toggleText: {
  color: "#fff",
  fontWeight: "700",
},

  settingTitle: { fontSize: 16, fontWeight: "700" },
  settingSub: { color: COLORS.textSub },
  closeBtn: { alignItems: "center", padding: 14 },
  closeText: { color: COLORS.primary, fontWeight: "700" },
});
