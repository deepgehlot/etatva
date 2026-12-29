import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from "@/API/API";
import { useHandleError } from "@/components/CommonFunctions/useHandleError";
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import useUserStore from "@/store/auth.store";
import { useUserVehiclesStore } from "@/store/useUserVehicles.store";
import { userVehicleType } from "@/types/userVehicleType";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import axios from "axios";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Modal from "react-native-modal";
import {
    responsiveFontSize,
    responsiveHeight,
    responsiveWidth,
} from "react-native-responsive-dimensions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-simple-toast";

const YourVehicles = () => {
    const inset = useSafeAreaInsets();
    const colorScheme = useColorScheme();
    const { chargerId, connectorId } = useLocalSearchParams<{ chargerId?: string; connectorId?: string }>();
    const {
        setUserVehicles,
        vehicles,
        removeVehicle,
        setSelectedVehicle,
        selectedVehicle,
    } = useUserVehiclesStore();
    const { user } = useUserStore();

    const [loading, setLoading] = useState(false);
    const [removingVehicleID, setRemovingVehicleID] = useState<null | number>(
        null,
    );
    const [isModalVisible, setModalVisible] = useState(false);
    const [vehicleToRemove, setVehicleToRemove] = useState<number | null>(null);

    const GetUserVehicles = async () => {
        const config = {
            url: AllAPI.GetUserAllVehicles.url.replace(
                ":userID",
                String(user?.userId),
            ),
            method: AllAPI.GetUserAllVehicles.method,
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
        };
        try {
            setLoading(true);
            const { data: response } = await axios.request(config);
            setUserVehicles(response?.vehicles);
            setLoading(false);
        } catch (error) {
            setLoading(false);
            const errorMessage = useHandleError(error);
            Toast.show(errorMessage, Toast.LONG);
            console.log(error);
        }
    };

    const RemoveVehicle = async (vehicleID: number) => {
        const config = {
            url: AllAPI.RemoveUserVehicle.url
                .replace(":userID", String(user?.userId))
                .replace(":id", vehicleID?.toString()),
            method: AllAPI.RemoveUserVehicle.method,
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
        };
        try {
            setRemovingVehicleID(vehicleID);
            const { data: response } = await axios.request(config);
            console.log(response);
            removeVehicle(vehicleID);
            setRemovingVehicleID(null);
            setModalVisible(false);
            setVehicleToRemove(null);
        } catch (error) {
            setRemovingVehicleID(null);
            setModalVisible(false);
            setVehicleToRemove(null);
            const errorMessage = useHandleError(error);
            Toast.show(errorMessage, Toast.LONG);
            console.log(error);
        }
    };

    const toggleModal = (id: number | null = null) => {
        setVehicleToRemove(id);
        setModalVisible(!isModalVisible);
    };

    useEffect(() => {
        GetUserVehicles();
    }, []);

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: Colors[colorScheme ?? "dark"].background,
                paddingTop: inset.top,
            }}
        >
            <View
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingHorizontal: 20,
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: "#f0f0f0",
                }}
            >
                <TouchableOpacity
                    onPress={() => {
                        if (router.canGoBack()) {
                            console.log("CALLED");
                            router.back();
                        }
                        else if (vehicles.length >= 1) {
                            router.replace("/(app)/(tabs)");
                        }
                        else {
                            Toast.show("Please add a vehicle to continue.", Toast.LONG);
                        }
                    }}
                    style={{
                        borderRadius: 22,
                        width: 44,
                        height: 44,
                        justifyContent: "center",
                        alignItems: "center",
                        borderWidth: 0.5,
                        borderColor: Colors[colorScheme ?? "dark"].tint,
                    }}
                >
                    <Image
                        source={require("@/assets/images/SVG/arrow-left.svg")}
                        style={{
                            height: "60%",
                            width: "60%",
                            tintColor: Colors[colorScheme ?? "dark"].text,
                            transform: [
                                {
                                    rotate: "180deg",
                                },
                            ],
                        }}
                    />
                </TouchableOpacity>

                <Text
                    style={{
                        fontSize: 20,
                        fontWeight: "600",
                        color: Colors[colorScheme ?? "dark"].text,
                        fontFamily: Outfit.Bold,
                    }}
                >
                    Manage Vehicle
                </Text>

                <TouchableOpacity
                    onPress={() =>
                        router.push("/(app)/(stack)/(ManageVehicle)/addNewVehicles")
                    }
                    style={{
                        backgroundColor: Colors[colorScheme ?? "dark"].tint,
                        borderRadius: 22,
                        width: 44,
                        height: 44,
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <Feather name="plus" size={24} color="white" />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View
                    style={{
                        flex: 1,
                        justifyContent: "center",
                        alignItems: "center",
                        backgroundColor: Colors[colorScheme ?? "dark"].background,
                    }}
                >
                    <ActivityIndicator size="large" color="blue" />
                </View>
            ) : (
                <FlatList
                    data={vehicles}
                    contentContainerStyle={{
                        flexGrow: 1,
                        paddingTop: 16,
                        paddingHorizontal: 20,
                    }}
                    ListEmptyComponent={() => (
                        <View>
                            <View
                                style={{
                                    height: responsiveHeight(20),
                                    width: responsiveWidth(80),
                                    marginTop: responsiveHeight(10),
                                    marginHorizontal: "auto",
                                }}
                            >
                                <Image
                                    source={require("@/assets/images/emptyList.png")}
                                    style={{
                                        height: "100%",
                                    }}
                                    contentFit="contain"
                                />
                            </View>
                            <Text
                                style={{
                                    fontFamily: Outfit.Bold,
                                    fontSize: responsiveFontSize(2.8),
                                    color: "#1A3C6E",
                                    textAlign: "center",
                                    marginTop: 15,
                                }}
                            >
                                No vehicle added yet
                            </Text>
                            <Text
                                style={{
                                    fontFamily: Outfit.Light,
                                    fontSize: responsiveFontSize(1.9),
                                    paddingHorizontal: 20,
                                    textAlign: "center",
                                    marginTop: 5,
                                }}
                            >
                                Your list is empty right now. No vehicle added yet. Once you add
                                a vehicle, it’ll appear here
                            </Text>
                        </View>
                    )}
                    renderItem={({ item }: { item: userVehicleType }) => {
                        const isSelected = selectedVehicle?.id === item?.id;
                        return (
                            <View
                                style={{
                                    backgroundColor: Colors[colorScheme ?? "dark"].background,
                                    borderRadius: 15,
                                    borderWidth: 1,
                                    borderColor: isSelected
                                        ? Colors[colorScheme ?? "dark"].tint
                                        : "transparent",
                                    shadowColor: "#000",
                                    shadowOffset: { width: 0, height: 6 },
                                    shadowOpacity: 0.12,
                                    shadowRadius: 5,
                                    elevation: 6,
                                    marginBottom: responsiveHeight(2),
                                    overflow: "hidden",
                                }}
                            >
                                <TouchableOpacity
                                    activeOpacity={0.9}
                                    onPress={() => {
                                        setSelectedVehicle(item);
                                    }}
                                    style={{
                                        flexDirection: "row",
                                        alignItems: "center",
                                        padding: 20,
                                        position: "relative",
                                    }}
                                >
                                    {isSelected && (
                                        <View
                                            style={{
                                                position: "absolute",
                                                top: 0,
                                                right: 0,
                                                bottom: 0,
                                                left: 0,
                                                backgroundColor: Colors[colorScheme ?? "dark"].tint,
                                                opacity: 0.1,
                                            }}
                                        />
                                    )}
                                    <View style={{ flex: 1 }}>
                                        <View
                                            style={{
                                                flexDirection: "row",
                                                alignItems: "center",
                                                marginBottom: 2,
                                            }}
                                        >
                                            <Text
                                                style={{
                                                    fontSize: 18,
                                                    fontFamily: Outfit.Bold,
                                                    color: Colors[colorScheme ?? "dark"].text,
                                                }}
                                            >
                                                {item?.model}
                                            </Text>
                                            {isSelected && (
                                                <MaterialIcons
                                                    name="check-circle"
                                                    size={20}
                                                    color={Colors[colorScheme ?? "dark"].tint}
                                                    style={{ marginLeft: 8 }}
                                                />
                                            )}
                                        </View>

                                        <Text
                                            style={{
                                                fontFamily: Outfit.Medium,
                                                fontSize: 14,
                                                color: Colors[colorScheme ?? "dark"].icon,
                                                marginBottom: 12,
                                            }}
                                        >
                                            {item?.make} • {item?.registration_number}
                                        </Text>

                                        <View
                                            style={{
                                                flexDirection: "row",
                                                alignItems: "center",
                                            }}
                                        >
                                            <View
                                                style={{
                                                    backgroundColor: `${Colors[colorScheme ?? "dark"].tint}20`,
                                                    paddingHorizontal: 8,
                                                    paddingVertical: 4,
                                                    borderRadius: 8,
                                                    flexDirection: "row",
                                                    alignItems: "center",
                                                }}
                                            >
                                                <MaterialIcons
                                                    name="ev-station"
                                                    size={14}
                                                    color={Colors[colorScheme ?? "dark"].tint}
                                                />
                                                <Text
                                                    style={{
                                                        color: Colors[colorScheme ?? "dark"].tint,
                                                        fontFamily: Outfit.SemiBold,
                                                        fontSize: 11,
                                                        marginLeft: 4,
                                                    }}
                                                >
                                                    Auto Charge
                                                </Text>
                                            </View>
                                        </View>
                                    </View>

                                    <View
                                        style={{
                                            width: responsiveWidth(28),
                                            height: responsiveHeight(8),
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
                                </TouchableOpacity>

                                {/* Divider */}
                                <View
                                    style={{
                                        height: 1,
                                        backgroundColor: Colors[colorScheme ?? "dark"].text + "10",
                                    }}
                                />

                                {/* Action Buttons - Flush with Card Borders */}
                                <View
                                    style={{
                                        flexDirection: "row",
                                        alignItems: "stretch",
                                    }}
                                >
                                    <TouchableOpacity
                                        onPress={() => {
                                            router.push({
                                                pathname:
                                                    "/(app)/(stack)/(ManageVehicle)/singleVehicle",
                                                params: { id: item?.id },
                                            });
                                        }}
                                        style={{
                                            flex: 1,
                                            paddingVertical: 14,
                                            flexDirection: "row",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            gap: 8,
                                        }}
                                    >
                                        <Feather
                                            name="info"
                                            size={16}
                                            color={
                                                isSelected ? Colors[colorScheme ?? "dark"].tint : Colors[colorScheme ?? "dark"].icon
                                            }
                                        />
                                        <Text
                                            style={{
                                                fontFamily: Outfit.SemiBold,
                                                fontSize: 14,
                                                color: isSelected
                                                    ? Colors[colorScheme ?? "dark"].tint
                                                    : Colors[colorScheme ?? "dark"].icon,
                                            }}
                                        >
                                            Details
                                        </Text>
                                    </TouchableOpacity>

                                    {/* Vertical Separator */}
                                    <View
                                        style={{
                                            width: 1,
                                            backgroundColor:
                                                Colors[colorScheme ?? "dark"].text + "10",
                                        }}
                                    />

                                    <TouchableOpacity
                                        onPress={() => toggleModal(item?.id)}
                                        disabled={removingVehicleID === item?.id}
                                        style={{
                                            flex: 1,
                                            paddingVertical: 14,
                                            backgroundColor: isSelected
                                                ? `${Colors[colorScheme ?? "dark"].tint}08`
                                                : Colors[colorScheme ?? "dark"].background,
                                            flexDirection: "row",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            gap: 8,
                                        }}
                                    >
                                        {removingVehicleID === item?.id ? (
                                            <ActivityIndicator size="small" color="#FF4D4D" />
                                        ) : (
                                            <>
                                                <Feather name="trash-2" size={16} color="#FF4D4D" />
                                                <Text
                                                    style={{
                                                        fontFamily: Outfit.SemiBold,
                                                        fontSize: 14,
                                                        color: "#FF4D4D",
                                                    }}
                                                >
                                                    Remove
                                                </Text>
                                            </>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>
                        );
                    }}
                    keyExtractor={(item) => item?.id?.toString()}
                />
            )}

            {chargerId && connectorId && (
                <View
                    style={{
                        paddingHorizontal: 20,
                        paddingVertical: 12,
                        backgroundColor: Colors[colorScheme ?? "dark"].background,
                        borderTopWidth: 1,
                        borderTopColor: "#f0f0f0",
                        paddingBottom: inset.bottom > 0 ? inset.bottom : 12,
                    }}
                >
                    <TouchableOpacity
                        activeOpacity={0.8}
                        disabled={!selectedVehicle}
                        onPress={() => {
                            if (!selectedVehicle) {
                                Toast.show("Please select a vehicle first", Toast.LONG);
                                return;
                            }
                            router.replace({
                                pathname: "/(app)/(stack)/(home)/estimatedCost",
                                params: {
                                    chargerId,
                                    connectorId,
                                },
                            });
                        }}
                        style={{
                            backgroundColor: selectedVehicle
                                ? Colors[colorScheme ?? "dark"].tint
                                : Colors[colorScheme ?? "dark"].tint + "90",
                            paddingVertical: 14,
                            borderRadius: 30,
                            alignItems: "center",
                            elevation: 3,
                            shadowColor: "#046437ff",
                        }}
                    >
                        <Text
                            style={{
                                color: "white",
                                fontSize: 16,
                                fontFamily: Outfit.Bold,
                            }}
                        >
                            Start charging with connector {connectorId}
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            <Modal
                isVisible={isModalVisible}
                onBackdropPress={() => setModalVisible(false)}
                animationIn="zoomIn"
                animationOut="zoomOut"
                backdropOpacity={0.5}
            >
                <View
                    style={{
                        backgroundColor: Colors[colorScheme ?? "dark"].background,
                        padding: 24,
                        borderRadius: 20,
                        alignItems: "center",
                    }}
                >
                    <View
                        style={{
                            width: 60,
                            height: 60,
                            borderRadius: 30,
                            backgroundColor: "#FF4D4D20",
                            justifyContent: "center",
                            alignItems: "center",
                            marginBottom: 16,
                        }}
                    >
                        <Feather name="trash-2" size={30} color="#FF4D4D" />
                    </View>

                    <Text
                        style={{
                            fontSize: 20,
                            fontFamily: Outfit.Bold,
                            color: Colors[colorScheme ?? "dark"].text,
                            marginBottom: 8,
                            textAlign: "center",
                        }}
                    >
                        Remove Vehicle?
                    </Text>

                    <Text
                        style={{
                            fontSize: 16,
                            fontFamily: Outfit.Medium,
                            color: Colors[colorScheme ?? "dark"].icon,
                            textAlign: "center",
                            marginBottom: 24,
                            lineHeight: 22,
                        }}
                    >
                        Are you sure you want to remove this vehicle? This action cannot be
                        undone.
                    </Text>

                    <View style={{ flexDirection: "row", gap: 12, width: "100%" }}>
                        <TouchableOpacity
                            onPress={() => setModalVisible(false)}
                            style={{
                                flex: 1,
                                paddingVertical: 14,
                                borderRadius: 12,
                                borderWidth: 1,
                                borderColor: colorScheme === "dark" ? "#2D323B" : "#ddd",
                                alignItems: "center",
                            }}
                        >
                            <Text
                                style={{
                                    fontFamily: Outfit.SemiBold,
                                    fontSize: 16,
                                    color: Colors[colorScheme ?? "dark"].text,
                                }}
                            >
                                Cancel
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => {
                                if (vehicleToRemove) {
                                    RemoveVehicle(vehicleToRemove);
                                }
                            }}
                            style={{
                                flex: 1,
                                paddingVertical: 14,
                                borderRadius: 12,
                                backgroundColor: "#FF4D4D",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            {removingVehicleID ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Text
                                    style={{
                                        fontFamily: Outfit.SemiBold,
                                        fontSize: 16,
                                        color: "#fff",
                                    }}
                                >
                                    Remove
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

export default YourVehicles;
