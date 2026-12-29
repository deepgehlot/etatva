import { AllAPI, token } from "@/API/API";
import { useHandleError } from "@/components/CommonFunctions/useHandleError";
import ReactNativeMap from "@/components/Home/ReactNativeMap";
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import useUserStore from "@/store/auth.store";
import useUIStore from "@/store/ui.store";
import { useUserVehiclesStore } from "@/store/useUserVehicles.store";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import axios from "axios";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useColorScheme } from "@/hooks/use-color-scheme";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const index = () => {
  const inset = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const { user, setUser } = useUserStore();
  const { isFilterSheetOpen, setIsFilterSheetOpen } = useUIStore();
  const [SessionData, setSessionData] = useState<any>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const selectedVehicle = useUserVehiclesStore(state => state.selectedVehicle)

  const GetChargingSession = async () => {
    if (!user?.userId) return;
    const config = {
      method: AllAPI?.GetChargingSession?.method,
      url: AllAPI?.GetChargingSession?.url.replace(":userId", user?.userId),
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    };
    try {
      const { data: response } = await axios.request(config);
      console.log(response);
      setSessionData(response);
    } catch (error) {
      console.log(error)
    }
  };

  const GetUserProfile = async () => {
    if (!user) return;
    const config = {
      url: AllAPI.GetProfileDetails.url.replace(":UserID", user?.userId),
      method: AllAPI.GetProfileDetails.method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    };
    try {
      const { data: response } = await axios.request(config);
      if (response) {
        setUser({
          ...user,
          balance: response?.balance,
          userName: response?.user?.name,
          profileImage: response?.user?.userImage
        });
      }
    } catch (error) {
      const errorMessage = useHandleError(error);
      console.log(errorMessage);
    }
  };

  useFocusEffect(
    useCallback(() => {
      GetUserProfile();
      GetChargingSession();
    }, []),
  );

  const openBottomSheet = () => {
    setIsFilterSheetOpen(true);
  };

  const handleRefreshHome = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setRefreshTrigger((prev) => prev + 1);
    await Promise.all([GetUserProfile(), GetChargingSession()]);
    setIsRefreshing(false);
  };

  return (
    <View
      style={{
        justifyContent: "flex-start",
        alignItems: "center",
        backgroundColor: Colors[colorScheme ?? "dark"].background,
        paddingTop: inset.top,
        flex: 1,
        position: "relative",
      }}
    >
      <Image
        source={require("@/assets/images/SVG/topHalfCircle.svg")}
        style={{
          aspectRatio: 1,
          width: "30%",
          position: "absolute",
          top: 0,
          left: 0,
        }}
      />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          paddingHorizontal: 25,
          paddingTop: responsiveHeight(1),
          paddingBottom: responsiveHeight(2),
          marginBottom: 13,
        }}
      >
        <View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 5,
            }}
          >
            <Text
              style={{
                fontFamily: Outfit.Regular,
                fontSize: 30,
                marginTop: 2,
                color: Colors[colorScheme ?? "dark"].text,
              }}
            >
              Find
            </Text>
            <Text
              style={{
                fontFamily: Outfit.ExtraBold,
                fontSize: 30,
                marginTop: 2,
                color: Colors[colorScheme ?? "dark"].tint,
              }}
            >
              Charging
            </Text>
          </View>
          <Text
            style={{
              fontFamily: Outfit.ExtraBold,
              fontSize: 30,
              color: Colors[colorScheme ?? "dark"].tint,
            }}
          >
            Stations
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push("/(app)/(stack)/(settings)/addMoney")}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: Colors[colorScheme ?? "dark"].tint,
            paddingHorizontal: 15,
            paddingVertical: 10,
            borderRadius: 50,
            gap: 5,
          }}
        >
          <Image
            source={require("@/assets/images/SVG/wallet.svg")}
            style={{
              height: 16,
              width: 16,
            }}
          />
          <Text
            style={{
              fontFamily: Outfit.Bold,
              fontSize: 16,
              marginTop: 2,
              color: Colors[colorScheme ?? "dark"].background,
            }}
          >
            ₹{user?.balance ?? "N/A"}
          </Text>
        </TouchableOpacity>
      </View>
      <View
        style={{
          flex: 1,
          width: "100%",
          borderTopLeftRadius: 60,
          borderTopRightRadius: 60,
          position: "relative",
          justifyContent: "flex-end",
          alignItems: "flex-end",
        }}
      >
        <View
          style={{
            alignItems: "center",
            paddingHorizontal: 15,
            paddingVertical: 5,
            borderRadius: 50,
            borderWidth: 3,
            borderColor: Colors[colorScheme ?? "dark"].background,
            position: "absolute",
            backgroundColor: Colors[colorScheme ?? "dark"].background,
            alignSelf: "center",
            top: -25,
            width: "90%",
            height: responsiveHeight(6.5),
            elevation: isFilterSheetOpen ? 0 : 10,
            zIndex: isFilterSheetOpen ? 0 : 1,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
              flex: 1,
            }}
          >
            <TouchableOpacity
              onPress={() =>
                router.push("/(app)/(stack)/(home)/searchLocation")
              }
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
                flex: 1,
                height: "100%",
              }}
            >
              <Image
                source={require("@/assets/images/SVG/searchIcon.svg")}
                style={{
                  height: 25,
                  width: 25,
                }}
              />
              <Text
                style={{
                  fontFamily: Outfit.Regular,
                  fontSize: 16,
                  marginLeft: 5,
                  color: Colors[colorScheme ?? "dark"].text,
                }}
              >
                Search for charging stations
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={openBottomSheet}
              style={{
                justifyContent: "center",
                paddingHorizontal: 10,
              }}
            >
              <Image
                source={require("@/assets/images/SVG/filter.svg")}
                style={{
                  height: 20,
                  width: 20,
                }}
              />
            </TouchableOpacity>
          </View>
        </View>

        {SessionData?.isLive && (
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/(app)/(stack)/(home)/VehicleCharging",
                params: {
                  id: SessionData?.VehicleId,
                  connectorId: SessionData?.connector_id,
                  chargeBoxId: SessionData?.charge_box_id,
                  vehicleRegistration: SessionData?.vehicle_reg_no,
                },
              })
            }
            style={{
              position: "absolute",
              left: responsiveWidth(5),
              top: responsiveHeight(5),
              backgroundColor: Colors[colorScheme ?? "dark"].background,
              zIndex: 10,
              borderRadius: 30,
              paddingVertical: 10,
              paddingHorizontal: 10,
              flexDirection: "row",
              alignItems: "center",
              elevation: 8,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
              aspectRatio: 1,
              borderWidth: 2,
              borderColor: Colors[colorScheme ?? "dark"].tint,
            }}
          >
            <MaterialCommunityIcons
              name="battery-charging-medium"
              size={24}
              color={Colors[colorScheme ?? "dark"].tint}
            />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={() =>
            router.push("/(app)/(stack)/(ManageVehicle)/yourVehicles")
          }
          style={{
            position: "absolute",
            right: responsiveWidth(5),
            top: responsiveHeight(5),
            backgroundColor: Colors[colorScheme ?? "dark"].background,
            zIndex: 10,
            borderRadius: 30,
            paddingVertical: 10,
            paddingHorizontal: 10,
            flexDirection: "row",
            alignItems: "center",
            elevation: 8,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            aspectRatio: 1,
            borderWidth: 2,
            borderColor: Colors[colorScheme ?? "dark"].tint,
            gap: 2
          }}
        >
          <MaterialCommunityIcons
            name="car"
            size={20}
            color={Colors[colorScheme ?? "dark"].tint}
          />
          <Text style={{
            fontFamily: Outfit.Medium,
            fontSize: 12,
            color: Colors[colorScheme ?? "dark"].text,
          }}>
            {selectedVehicle ? selectedVehicle?.registration_number : "Select Vehicle"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleRefreshHome}
          disabled={isRefreshing}
          style={{
            position: "absolute",
            right: responsiveWidth(5),
            top: responsiveHeight(11.5),
            backgroundColor: Colors[colorScheme ?? "dark"].background,
            zIndex: 10,
            borderRadius: 30,
            padding: 10,
            justifyContent: "center",
            alignItems: "center",
            elevation: 8,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            borderWidth: 2,
            borderColor: Colors[colorScheme ?? "dark"].tint,
          }}
        >
          <MaterialCommunityIcons
            name="refresh"
            size={20}
            color={Colors[colorScheme ?? "dark"].tint}
          />
        </TouchableOpacity>

        <ReactNativeMap refreshTrigger={refreshTrigger} />
      </View>
    </View>
  );
};

export default index;
