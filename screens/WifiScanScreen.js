import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  ActivityIndicator,
  Linking,
  ScrollView,
} from "react-native";
import WifiManager from "react-native-wifi-reborn";
import Zeroconf from "react-native-zeroconf";

/* 🎨 THEME */
const COLORS = {
  bg: "#F6F7F9",
  card: "#FFFFFF",
  primary: "#2E7D6B",
  textMain: "#1F2937",
  textSub: "#6B7280",
  success: "#15803D",
};

const zeroconf = new Zeroconf();

export default function WifiScanScreen({ navigation }) {
  const [ssid, setSsid] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanFinished, setScanFinished] = useState(false);
  const [devices, setDevices] = useState([]);

  const scanTimeout = useRef(null);
  const deviceMap = useRef(new Map());

  /* ===========================
     🔐 PERMISSIONS
  ============================ */
  const requestPermission = async () => {
    if (Platform.OS !== "android") return true;

    try {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ];

      if (Platform.Version >= 33) {
        permissions.push(
          PermissionsAndroid.PERMISSIONS.NEARBY_WIFI_DEVICES
        );
      }

      const result = await PermissionsAndroid.requestMultiple(permissions);

      return Object.values(result).every(
        (status) => status === PermissionsAndroid.RESULTS.GRANTED
      );
    } catch (err) {
      console.log("Permission error:", err);
      return false;
    }
  };

  /* ===========================
     📶 WIFI CHECK
  ============================ */
  const getConnectedWifi = async () => {
    try {
      const enabled = await WifiManager.isEnabled();
      console.log("WiFi Enabled:", enabled);

      if (!enabled) return false;

      const currentSsid = await WifiManager.getCurrentWifiSSID();
      console.log("SSID:", currentSsid);

      if (
        currentSsid &&
        currentSsid !== "<unknown ssid>" &&
        currentSsid !== "0x"
      ) {
        setSsid(currentSsid.replace(/"/g, ""));
        return true;
      }

      return false;
    } catch (error) {
      console.log("WiFi Error:", error);
      return false;
    }
  };

  /* ===========================
     🔍 DEVICE DISCOVERY
  ============================ */
  const startDiscovery = () => {
    setScanning(true);
    setScanFinished(false);
    setDevices([]);
    deviceMap.current.clear();

    zeroconf.stop();

    zeroconf.scan("http", "tcp", "local.");

    scanTimeout.current = setTimeout(() => {
      zeroconf.stop();
      setScanning(false);
      setScanFinished(true);

      if (deviceMap.current.size > 0) {
        setTimeout(() => {
          navigation?.replace?.("Home");
        }, 500);
      }
    }, 10000);
  };

  /* ===========================
     🚀 MAIN FLOW
  ============================ */
  const startFlow = async () => {
    setScanning(false);
    setDevices([]);
    setSsid(null);
    setScanFinished(false);

    const allowed = await requestPermission();
    if (!allowed) {
      Alert.alert(
        "Permission Required",
        "Location & WiFi permission required."
      );
      return;
    }

    const wifiReady = await getConnectedWifi();
    if (!wifiReady) {
      Alert.alert(
        "Wi-Fi Required",
        "Please connect to Wi-Fi and ensure Location is ON.",
        [
          { text: "Open Settings", onPress: () => Linking.openSettings() },
          { text: "OK" },
        ]
      );
      return;
    }

    startDiscovery();
  };

  /* ===========================
     📡 LISTENERS
  ============================ */
  useEffect(() => {
    const onResolved = (service) => {
      const ip = service.addresses?.find((a) => a.includes("."));
      if (!ip) return;

      if (!deviceMap.current.has(ip)) {
        deviceMap.current.set(ip, {
          ip,
          name: service.name || "Smart Device",
        });

        setDevices(Array.from(deviceMap.current.values()));
      }
    };

    const onError = (err) => {
      console.log("Zeroconf error:", err);
    };

    zeroconf.on("resolved", onResolved);
    zeroconf.on("error", onError);

    startFlow();

    return () => {
      if (scanTimeout.current) clearTimeout(scanTimeout.current);
      zeroconf.stop();
      zeroconf.removeAllListeners();
    };
  }, []);

  /* ===========================
     🎨 UI
  ============================ */
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Wi-Fi & Device Scan</Text>

        <Text style={styles.sub}>
          {ssid ? `Connected to: ${ssid}` : "Checking Wi-Fi..."}
        </Text>

        {scanning && (
          <View style={styles.center}>
            <ActivityIndicator size="large" />
            <Text style={styles.info}>
              Scanning for smart devices...
            </Text>
          </View>
        )}

        {!scanning && scanFinished && devices.length === 0 && (
          <View style={styles.center}>
            <Text style={styles.info}>No devices found</Text>
          </View>
        )}

        {!scanning && devices.length > 0 && (
          <ScrollView style={{ maxHeight: 150 }}>
            <Text style={styles.success}>
              {devices.length} device(s) found ✔
            </Text>
            {devices.map((d, i) => (
              <TouchableOpacity
                key={i}
                onPress={() =>
                  Linking.openURL(`http://${d.ip}`)
                }
              >
                <Text style={styles.device}>
                  {d.name} — {d.ip}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        <TouchableOpacity
          style={[styles.button, scanning && { opacity: 0.6 }]}
          disabled={scanning}
          onPress={startFlow}
        >
          <Text style={styles.buttonText}>Retry Scan</Text>
        </TouchableOpacity>

        {!scanning && scanFinished && devices.length === 0 && (
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#374151" }]}
            onPress={() => navigation.replace("Home")}
          >
            <Text style={styles.buttonText}>Continue</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

/* ===========================
   🎨 STYLES
=========================== */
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
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.textMain,
    textAlign: "center",
  },
  sub: {
    color: COLORS.textSub,
    textAlign: "center",
    marginBottom: 16,
  },
  center: {
    alignItems: "center",
    marginVertical: 20,
  },
  info: {
    color: COLORS.textSub,
    marginTop: 8,
    textAlign: "center",
  },
  success: {
    color: COLORS.success,
    fontWeight: "600",
    marginBottom: 8,
  },
  device: {
    color: COLORS.textSub,
    fontSize: 13,
    marginTop: 6,
  },
  button: {
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
