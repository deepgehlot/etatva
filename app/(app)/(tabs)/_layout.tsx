import { router, Tabs, usePathname } from "expo-router";
import React, { useEffect } from "react";

import { HapticTab } from "@/components/haptic-tab";
import FilterBottomSheet from "@/components/Home/FilterBottomSheet";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import useUIStore from "@/store/ui.store";
import BottomSheet from "@gorhom/bottom-sheet";
import { Image } from "expo-image";
import { ImageBackground, Text, TouchableOpacity, View } from "react-native";
import { responsiveHeight } from "react-native-responsive-dimensions";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TabItem = ({
  iconURL,
  name,
  onPress,
  isActive,
}: {
  iconURL: string;
  name: string;
  onPress: () => void;
  isActive: boolean;
}) => {
  const colorScheme = useColorScheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 1,
      }}
    >
      <Image
        source={iconURL}
        style={{
          height: 20,
          width: 20,
          tintColor: isActive
            ? Colors[colorScheme ?? "dark"].tabIconActive
            : Colors[colorScheme ?? "dark"].tabIconInActive,
        }}
      />
      <Text
        style={{
          fontFamily: Outfit.Medium,
          color: isActive
            ? Colors[colorScheme ?? "dark"].tabIconActive
            : Colors[colorScheme ?? "dark"].tabIconInActive,
          fontSize: 12,
        }}
      >
        {name}
      </Text>
    </TouchableOpacity>
  );
};

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const ActiveTab = usePathname();
  const insets = useSafeAreaInsets();
  const { isFilterSheetOpen, setIsFilterSheetOpen, setSelectedFilters } =
    useUIStore();
  const filterSheetRef = React.useRef<BottomSheet>(null);

  useEffect(() => {
    if (isFilterSheetOpen) {
      filterSheetRef.current?.snapToIndex(0);
    } else {
      filterSheetRef.current?.close();
    }
  }, [isFilterSheetOpen]);

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarHideOnKeyboard: true,
          tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarStyle: {
            display: "none",
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name="house.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="wallet"
          options={{
            title: "Wallet",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name="paperplane.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="notification"
          options={{
            title: "Notifications",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name="paperplane.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="history"
          options={{
            title: "History",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name="paperplane.fill" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: "Settings",
            tabBarIcon: ({ color }) => (
              <IconSymbol size={28} name="paperplane.fill" color={color} />
            ),
          }}
        />
      </Tabs>

      <View
        style={{
          height: insets.bottom,
          width: "100%",
          position: "absolute",
          bottom: 0,
          backgroundColor: "#303a66",
          // borderTopLeftRadius: 50,
          // borderTopRightRadius: 50,
        }}
      >
        <ImageBackground
          source={require("@/assets/images/bottomTabSVG.png")}
          style={{
            height: responsiveHeight(9),
            width: "100%",
            position: "absolute",
            bottom: insets.bottom / 1.2,
            justifyContent: "space-around",
            alignItems: "center",
            flexDirection: "row",
            zIndex: isFilterSheetOpen ? 0 : 2,
          }}
          resizeMode="stretch"
        >
          <TabItem
            name={"Home"}
            iconURL={require("@/assets/images/SVG/home.svg")}
            onPress={() => router.push("/(app)/(tabs)")}
            isActive={ActiveTab === "/"}
          />
          <TabItem
            name={"Wallet"}
            iconURL={require("@/assets/images/SVG/wallet.svg")}
            onPress={() => router.push("/(app)/(tabs)/wallet")}
            isActive={ActiveTab === "/wallet"}
          />
          <TabItem
            name={"Notifications"}
            iconURL={require("@/assets/images/SVG/notification.svg")}
            onPress={() => router.push("/(app)/(tabs)/notification")}
            isActive={ActiveTab === "/notification"}
          />
          <TabItem
            name={"History"}
            iconURL={require("@/assets/images/SVG/history.svg")}
            onPress={() => router.push("/(app)/(tabs)/history")}
            isActive={ActiveTab === "/history"}
          />
          <TabItem
            name={"Settings"}
            iconURL={require("@/assets/images/SVG/setting.svg")}
            onPress={() => router.push("/(app)/(tabs)/settings")}
            isActive={ActiveTab === "/settings"}
          />
        </ImageBackground>
      </View>
      <FilterBottomSheet
        ref={filterSheetRef}
        isVisible={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        onApply={(filters) => {
          setSelectedFilters(filters);
          setIsFilterSheetOpen(false);
        }}
      />
    </>
  );
}
