import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import EncryptedStorage from "react-native-encrypted-storage";

import UniversalPinScreen from "./screens/UniversalPinScreen";
import SetHomePinScreen from "./screens/SetHomePinScreen";
import WifiScanScreen from "./screens/WifiScanScreen";
import SetHomeNameScreen from "./screens/SetHomeNameScreen";
import HomeScreen from "./screens/HomeScreen";
import AddAreaScreen from "./screens/AddAreaScreen";

const Stack = createStackNavigator();

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const pin = await EncryptedStorage.getItem("homePin");
        const name = await EncryptedStorage.getItem("homeName");

        if (!pin) setInitialRoute("UniversalPin");
        else if (!name) setInitialRoute("SetHomeName");
        else setInitialRoute("WifiScan");
      } catch (e) {
        setInitialRoute("UniversalPin");
      }
    })();
  }, []);

  if (!initialRoute) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="UniversalPin" component={UniversalPinScreen} />
        <Stack.Screen name="SetHomePin" component={SetHomePinScreen} />
        <Stack.Screen name="WifiScan" component={WifiScanScreen} />
        <Stack.Screen name="SetHomeName" component={SetHomeNameScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="AddArea" component={AddAreaScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
