import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from "@/API/API";
import { useHandleError } from "@/components/CommonFunctions/useHandleError";
import AddVehicleTopTab from "@/components/Home/AddVehicleTopTab";
import AddVehicleWithSearchTopTab from "@/components/Home/AddVehicleWithSearchTopTab";
import SimpleHeader from "@/components/ui/SimpleHeader";
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import useUserStore from "@/store/auth.store";
import { useUserVehiclesStore } from "@/store/useUserVehicles.store";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetTextInput,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import BlurView from "@sbaiahmed1/react-native-blur";
import axios from "axios";
import { Image } from "expo-image";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-simple-toast";

export interface allVehiclesType {
  id: number;
  make: string;
  model: string;
  vehicleType: string;
  batteryCapacity: number;
  rangeKm: number;
  chargePort: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  efficiencyPercent: number;
}

const Tab = createMaterialTopTabNavigator();

const AddNewVehicles = () => {
  const inset = useSafeAreaInsets();
  const colorScheme = useColorScheme();

  const { vehicles, addVehicle, setSelectedVehicle } = useUserVehiclesStore();
  const { user } = useUserStore();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const bottomSheetTwoRef = useRef<BottomSheet>(null);

  const snapPoints = useMemo(() => ["50%"], []);

  const [loading, setLoading] = useState(false);
  const [addingVehicleLoading, setAddingVehicleLoading] = useState(false);
  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
  const [isBottomSheetTwoVisible, setIsBottomSheetTwoVisible] = useState(false);
  const [vehicleRegistrationNumber, setVehicleRegistrationNumber] =
    useState("");
  const [allVehicles, setAllVehicles] = useState<allVehiclesType[]>([]);
  const [VehicleCategory, setVehicleCategory] = useState<
    {
      id: string;
      category: string;
    }[]
  >([]);

  const [selectedVehicles, setSelectedVehicles] =
    useState<allVehiclesType | null>(null);

  const FilterCategory = (allVehicles: allVehiclesType[]) => {
    const newCategories = [...VehicleCategory];

    allVehicles.forEach((item) => {
      if (!newCategories.find((veh) => veh.category === item?.make)) {
        newCategories.push({
          id: item?.id.toString(),
          category: item?.make,
        });
      }
    });
    setVehicleCategory(newCategories);
  };

  const GetAllVehicles = async () => {
    const config = {
      url: AllAPI.GetAllVehicles.url,
      method: AllAPI.GetAllVehicles.method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    };
    try {
      setLoading(true);
      const { data: response } = await axios.request(config);
      setAllVehicles(response);
      FilterCategory(response);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      const errorMessage = useHandleError(error);
      Toast.show(errorMessage, Toast.LONG);
      console.log(error);
    }
  };

  useEffect(() => {
    GetAllVehicles();
  }, []);

  const AddVehicleInYourList = async () => {
    const config = {
      url: AllAPI.AddUserVehicle.url,
      method: AllAPI.AddUserVehicle.method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      data: {
        vehicleId: selectedVehicles?.id.toString(),
        registrationNumber: vehicleRegistrationNumber,
        currentBatteryLevel: 0.0,
        isDefault: true,
        mobileNumber: user?.mobileNumber,
      },
    };
    try {
      setAddingVehicleLoading(true);
      const { data: response } = await axios.request(config);
      if (response?.vehicles) {
        addVehicle(response?.vehicles?.[0]);
        setSelectedVehicle(response?.vehicles?.[0]);
      }
      setVehicleRegistrationNumber("");
      Keyboard.dismiss();
      openBottomSheetTwo();
      setAddingVehicleLoading(false);
    } catch (error) {
      setAddingVehicleLoading(false);
      const errorMessage = useHandleError(error);
      Toast.show(errorMessage, Toast.LONG);
      console.log(error);
      setVehicleRegistrationNumber("");
      Keyboard.dismiss();
    }
  };

  const openBottomSheet = (vehicle: allVehiclesType) => {
    setSelectedVehicles(vehicle);
    setIsBottomSheetVisible(true);
    bottomSheetRef.current?.snapToIndex(0);
  };
  const openBottomSheetTwo = () => {
    closeBottomSheetOne();
    setIsBottomSheetTwoVisible(true);
    bottomSheetTwoRef.current?.snapToIndex(0);
  };

  const closeBottomSheetOne = () => {
    setIsBottomSheetVisible(false);
    bottomSheetRef.current?.close();
  };
  const closeBottomSheetTwo = () => {
    setIsBottomSheetTwoVisible(false);
    bottomSheetTwoRef.current?.close();

    // if (vehicles.length === 1) {
    //     router.replace("/(app)")
    // }
  };

  const renderBackdrop = useCallback((props: any) => {
    return (
      <BottomSheetBackdrop
        {...props}
        style={{
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          position: "absolute",
          backgroundColor: "transparent",
        }}
        animatedIndex={-1}
        // animatedPosition={undefined}
        disappearsOnIndex={2}
        appearsOnIndex={-1}
      >
        <BlurView
          type="liquidGlass"
          glassType="regular"
          glassTintColor="#007AFF"
          glassOpacity={25}
          blurAmount={20}
          blurType="dark"
          style={{
            flex: 1,
            backgroundColor: "rgba(4, 2, 34, 0.3)",
          }}
        />
      </BottomSheetBackdrop>
    );
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: Colors[colorScheme ?? "dark"].secondaryBackground,
        paddingTop: inset.top,
      }}
    >
      <SimpleHeader name="Add New Vehicle" />
      {vehicles.length > 0 && (
        <>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "600",
              color: Colors[colorScheme ?? "dark"].text,
              fontFamily: Outfit.Bold,
              paddingTop: 15,
              paddingHorizontal: 20,
            }}
          >
            My Vehicle
          </Text>
          <View>
            <FlatList
              horizontal
              data={vehicles}
              contentContainerStyle={{
                alignSelf: "flex-start",
                paddingTop: 16,
                paddingHorizontal: 20,
                paddingBottom: 10,
              }}
              renderItem={({ item, index }) => (
                <View
                  style={{
                    backgroundColor: "#fff",
                    borderRadius: 10,
                    padding: responsiveWidth(5),
                    alignItems: "center",
                    justifyContent: "space-between",
                    shadowColor: "#555",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                    elevation: 3,
                    marginRight: 16,
                    width: responsiveWidth(35),
                  }}
                >
                  <View
                    style={{
                      width: "100%",
                      height: responsiveHeight(7),
                    }}
                  >
                    <Image
                      source={{ uri: item?.image_url }}
                      style={{
                        width: "100%",
                        height: "100%",
                      }}
                      contentFit="contain"
                    />
                  </View>
                  <View
                    style={{
                      alignItems: "center",
                      justifyContent: "center",
                      width: "100%",
                    }}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: responsiveFontSize(1.5),
                        fontFamily: Outfit.SemiBold,
                        color: Colors[colorScheme ?? "dark"].text,
                      }}
                    >
                      {item?.make} {item?.model}
                    </Text>
                    <Text
                      style={{
                        color: "#1877F2",
                        fontFamily: Outfit.Medium,
                        fontSize: 13,
                      }}
                    >
                      {item?.registration_number}
                    </Text>
                  </View>
                </View>
              )}
              keyExtractor={(item, index) => index.toString()}
            />
          </View>
        </>
      )}
      <Text
        style={{
          fontSize: 20,
          fontWeight: "600",
          color: Colors[colorScheme ?? "dark"].text,
          fontFamily: Outfit.Bold,
          paddingTop: 15,
          paddingHorizontal: 20,
        }}
      >
        Add New
      </Text>

      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: Colors[colorScheme ?? "dark"].tint,
          tabBarInactiveTintColor: Colors[colorScheme ?? "dark"].text,
          tabBarLabelStyle: {
            fontSize: 16,
            textTransform: "capitalize",
            fontFamily: Outfit.Bold,
          },
          tabBarIndicatorStyle: {
            backgroundColor: Colors[colorScheme ?? "dark"].tint,
          },
          tabBarStyle: {
            backgroundColor: Colors[colorScheme ?? "dark"].secondaryBackground,
            borderBottomWidth: 2,
            borderBottomColor: "#CFE6EE",
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarItemStyle: {
            width: "auto",
            paddingHorizontal: responsiveWidth(5),
          },
          tabBarScrollEnabled: true,
        }}
      >
        <Tab.Screen
          key={"123456"}
          name={"all "}
          children={() => (
            <AddVehicleWithSearchTopTab
              openBottomSheet={openBottomSheet}
              data={allVehicles}
            />
          )}
        />
        {VehicleCategory?.map((category) => (
          <Tab.Screen
            key={category.id}
            name={category.category}
            children={() => (
              <AddVehicleTopTab
                openBottomSheet={openBottomSheet}
                data={allVehicles.filter(
                  (item) => item?.make === category.category,
                )}
              />
            )}
          />
        ))}
      </Tab.Navigator>

      <BottomSheet
        enableOverDrag
        backdropComponent={isBottomSheetVisible ? renderBackdrop : undefined}
        ref={bottomSheetRef}
        snapPoints={snapPoints}
        index={-1}
        backgroundStyle={{
          backgroundColor: Colors[colorScheme ?? "dark"].background,
          borderTopLeftRadius: 60,
          borderTopRightRadius: 60,
          elevation: 30,
        }}
        handleIndicatorStyle={{ backgroundColor: "#ccc" }}
      >
        <BottomSheetView
          style={{
            flex: 1,
            width: responsiveWidth(100),
            height: responsiveHeight(50),
            paddingHorizontal: 36,
            paddingVertical: 36,
            alignItems: "center",
            justifyContent: "flex-start",
          }}
        >
          <Text
            style={{
              fontFamily: Outfit.Bold,
              fontSize: responsiveFontSize(5),
              marginTop: 2,
              color: Colors[colorScheme ?? "dark"].tint,
              textAlign: "center",
            }}
          >
            Enter your Vehicle Number
          </Text>

          <Text
            style={{
              textAlign: "center",
              color: Colors[colorScheme ?? "dark"].icon,
              marginBottom: 15,
              fontFamily: Outfit.Regular,
              fontSize: responsiveFontSize(1.7),
              paddingHorizontal: 20,
            }}
          >
            Enter Your
            <Text style={{ fontWeight: "700" }}>
              {" "}
              {selectedVehicles?.make} {selectedVehicles?.model}{" "}
            </Text>
            registration number.
          </Text>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 15,
            }}
          >
            <BottomSheetTextInput
              value={vehicleRegistrationNumber}
              onChangeText={setVehicleRegistrationNumber}
              autoCapitalize="characters"
              autoCorrect={false}
              spellCheck={false}
              style={{
                flex: 1,
                height: 60,
                borderRadius: 50,
                textAlign: "center",
                fontSize: 15,
                color: Colors[colorScheme ?? "dark"].text,
                fontWeight: "600",
                borderWidth: 1,
                borderColor: "#aaa",
                fontFamily: Outfit.Medium,
              }}
              placeholder="Add Vehicle Number"
              placeholderTextColor={Colors[colorScheme ?? "dark"].icon}
            />
          </View>
          <Text
            style={{
              color: Colors[colorScheme ?? "dark"].text,
              fontFamily: Outfit.Regular,
              fontWeight: "500",
              fontSize: 16,
              textAlign: "center",
            }}
          >
            Just once! Register your vehicle now, and we’ll remember it for you
          </Text>

          <TouchableOpacity
            onPress={AddVehicleInYourList}
            disabled={addingVehicleLoading}
            style={{
              backgroundColor: Colors[colorScheme ?? "dark"].tint,
              width: "100%",
              borderRadius: 30,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 15,
              marginVertical: 15,
              paddingVertical: 15,
            }}
          >
            {addingVehicleLoading ? (
              <ActivityIndicator
                size="small"
                color={Colors[colorScheme ?? "dark"].background}
              />
            ) : (
              <Text
                style={{
                  color: "#fff",
                  fontFamily: Outfit.SemiBold,
                  fontSize: 18,
                  marginRight: 8,
                }}
              >
                Save
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={closeBottomSheetOne}>
            <Text
              style={{
                color: Colors[colorScheme ?? "dark"].text,
                fontFamily: Outfit.SemiBold,
                fontWeight: "500",
                fontSize: 16,
                textAlign: "center",
              }}
            >
              Back
            </Text>
          </TouchableOpacity>
        </BottomSheetView>
      </BottomSheet>
      <BottomSheet
        enableOverDrag
        backdropComponent={isBottomSheetTwoVisible ? renderBackdrop : undefined}
        ref={bottomSheetTwoRef}
        snapPoints={snapPoints}
        index={-1}
        backgroundStyle={{
          backgroundColor: Colors[colorScheme ?? "dark"].background,
          borderTopLeftRadius: 60,
          borderTopRightRadius: 60,
          elevation: 30,
        }}
        handleIndicatorStyle={{ backgroundColor: "#ccc" }}
      >
        <BottomSheetView
          style={{
            flex: 1,
            width: responsiveWidth(100),
            height: responsiveHeight(50),
            paddingHorizontal: 36,
            paddingVertical: 36,
            alignItems: "center",
            justifyContent: "flex-start",
          }}
        >
          <Image
            source={require("@/assets/images/SVG/congratulationsMark.svg")}
            style={{
              width: "40%",
              aspectRatio: 1,
              marginBottom: 10,
            }}
            contentFit="contain"
          />
          <Text
            style={{
              fontFamily: Outfit.Bold,
              fontSize: responsiveFontSize(4.5),
              marginTop: 2,
              color: Colors[colorScheme ?? "dark"].tint,
              textAlign: "center",
            }}
          >
            Congratulations!
          </Text>

          <Text
            style={{
              color: Colors[colorScheme ?? "dark"].text,
              fontFamily: Outfit.Light,
              fontWeight: "500",
              fontSize: 16,
              textAlign: "center",
            }}
          >
            Vehicle number added successfully! You can now manage your rides and
            bookings seamlessly.
          </Text>
          <TouchableOpacity
            onPress={closeBottomSheetTwo}
            style={{
              backgroundColor: Colors[colorScheme ?? "dark"].tint,
              width: "100%",
              borderRadius: 30,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 15,
              marginVertical: 15,
              paddingVertical: 15,
            }}
          >
            <Text
              style={{
                color: "#fff",
                fontFamily: Outfit.SemiBold,
                fontSize: 18,
                marginRight: 8,
              }}
            >
              Continue
            </Text>
          </TouchableOpacity>
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
};

export default AddNewVehicles;

// Add this StyleSheet to your App.js file
const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: "#fff", // Main background
  },
  searchWrapper: {
    // This wrapper gives the white background and padding
    backgroundColor: "#fff",
    padding: 16,
  },
  searchContainer: {
    // This is the rounded gray container
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f4f4f4", // Light gray background
    borderRadius: 30, // Makes it rounded
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8, // Add space if you have an icon
  },
  listItem: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
});
