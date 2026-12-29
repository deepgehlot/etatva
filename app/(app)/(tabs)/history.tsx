import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from "@/API/API";
import { useHandleError } from "@/components/CommonFunctions/useHandleError";
import ChargerHistoryCardSkeleton from "@/components/Skeleton/ChargingHistoryCardSkeleton";
import SimpleHeader from "@/components/ui/SimpleHeader";
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import useUserStore from "@/store/auth.store";
import { FontAwesome5 } from "@expo/vector-icons";
import axios from "axios";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import {
    responsiveFontSize,
    responsiveHeight,
    responsiveWidth,
} from "react-native-responsive-dimensions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-simple-toast";

interface History {
    session_id: number;
    registration_number: string;
    connector_id: string;
    user_id: number;
    start_value: string;
    stop_value: string;
    start_time: string;
    end_time: string;
    charger_id: number;
    charge_box_pk: number;
    charger_name: string;
    rate: number;
    status: string;
    energy_kwh: number;
    actual_cost: number;
    refund_amount: number;
    duration_minutes: number;
    estimated_cost: number;
    walletBalance: number;
}
const History = () => {
    const colorScheme = useColorScheme();
    const inset = useSafeAreaInsets();
    const { user } = useUserStore();

    const [data, setData] = useState<History[]>([]);
    const [loading, setLoading] = useState(false);

    const GetAllHistory = async () => {
        if (!user?.userId) return;
        setLoading(true);
        setData([])
        const config = {
            url: AllAPI.GetAllHistory.url.replace(":uid", user?.userId),
            method: AllAPI.GetAllHistory.method,
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
        };
        try {
            const { data: response } = await axios.request(config);
            setData(response?.sessions);
            console.log(response);
        } catch (error) {
            const err = useHandleError(error);
            Toast.show(err, Toast.LONG);
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            GetAllHistory();
        }, [])
    )

    // Helper function to format date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getStatusColor = (status: string) => {
        switch (status.toUpperCase()) {
            case "FINISHED":
                return { bg: "#E9FAF0", text: "#6a9d47" };
            case "REFUNDED":
                return { bg: "#FFF4E6", text: "#FF9800" };
            case "failed":
                return { bg: "#FFEBEE", text: "#F44336" };
            case "ONGOING":
                return { bg: "#E3F2FD", text: "#2196F3" };
            default:
                return { bg: "#F5F5F5", text: "#757575" };
        }
    };



    function ChargerCard({ item }: { item: History }) {
        const colorScheme = useColorScheme();

        const formattedDate = new Date(item.start_time).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric'
        });
        const formattedTime = new Date(item.start_time).toLocaleTimeString('en-IN', {
            hour: '2-digit', minute: '2-digit'
        });

        return (
            <View
                style={{
                    backgroundColor: Colors[colorScheme ?? "dark"].background,
                    borderRadius: 16,
                    padding: 14,
                    shadowColor: Colors[colorScheme ?? "dark"].text,
                    shadowOpacity: 0.08,
                    shadowRadius: 6,
                    elevation: 2,
                    marginVertical: 6,
                    marginHorizontal: 10,
                }}
            >
                <View
                    style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 12,
                    }}
                >
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <View
                            style={{
                                width: 40,
                                height: 40,
                                borderRadius: 20,
                                backgroundColor: Colors[colorScheme ?? "dark"].tint,
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            <FontAwesome5 name="charging-station" size={20} color="#fff" />
                        </View>
                        <View>
                            <Text
                                style={{
                                    fontSize: 16,
                                    fontWeight: "600",
                                    color: Colors[colorScheme ?? "dark"].text,
                                    fontFamily: Outfit.Bold,
                                }}
                            >
                                {item.charger_name}
                            </Text>
                            <Text
                                style={{
                                    fontSize: 12,
                                    color: Colors[colorScheme ?? "dark"].icon,
                                    fontFamily: Outfit.Medium,
                                }}
                            >
                                Connector ID: {item.connector_id}
                            </Text>
                        </View>
                    </View>

                    <Text
                        style={{
                            backgroundColor: Colors[colorScheme ?? "dark"].background,
                            color: Colors[colorScheme ?? "dark"].tint,
                            fontSize: 11,
                            fontFamily: Outfit.SemiBold,
                            paddingHorizontal: 10,
                            paddingVertical: 4,
                            borderRadius: 12,
                            overflow: "hidden",
                        }}
                    >
                        {item.status}
                    </Text>
                </View>

                {/* Vehicle Info */}
                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        backgroundColor: Colors[colorScheme ?? "dark"].secondaryBackground,
                        padding: 8,
                        borderRadius: 8,
                        marginBottom: 12,
                    }}
                >
                    <FontAwesome5 name="car" size={14} color={Colors[colorScheme ?? "dark"].icon} />
                    <Text
                        style={{
                            fontSize: 13,
                            color: Colors[colorScheme ?? "dark"].text,
                            marginLeft: 8,
                            fontFamily: Outfit.SemiBold,
                        }}
                    >
                        {item.registration_number}
                    </Text>
                </View>

                {/* Session Details */}
                <View style={{ gap: 8, marginBottom: 12 }}>
                    <View
                        style={{ flexDirection: "row", justifyContent: "space-between" }}
                    >
                        <Text
                            style={{
                                fontSize: 12,
                                color: Colors[colorScheme ?? "dark"].icon,
                                fontFamily: Outfit.Medium,
                            }}
                        >
                            Energy Consumed
                        </Text>
                        <Text
                            style={{
                                fontSize: 13,
                                color: Colors[colorScheme ?? "dark"].text,
                                fontFamily: Outfit.SemiBold,
                            }}
                        >
                            {item.energy_kwh.toFixed(2)} kWh
                        </Text>
                    </View>

                    <View
                        style={{ flexDirection: "row", justifyContent: "space-between" }}
                    >
                        <Text
                            style={{
                                fontSize: 12,
                                color: Colors[colorScheme ?? "dark"].icon,
                                fontFamily: Outfit.Medium,
                            }}
                        >
                            Duration
                        </Text>
                        <Text
                            style={{
                                fontSize: 13,
                                color: Colors[colorScheme ?? "dark"].text,
                                fontFamily: Outfit.SemiBold,
                            }}
                        >
                            {item.duration_minutes} min
                        </Text>
                    </View>

                    <View
                        style={{ flexDirection: "row", justifyContent: "space-between" }}
                    >
                        <Text
                            style={{
                                fontSize: 12,
                                color: Colors[colorScheme ?? "dark"].icon,
                                fontFamily: Outfit.Medium,
                            }}
                        >
                            Rate
                        </Text>
                        <Text
                            style={{
                                fontSize: 13,
                                color: Colors[colorScheme ?? "dark"].text,
                                fontFamily: Outfit.SemiBold,
                            }}
                        >
                            ₹{item.rate.toFixed(2)}/kWh
                        </Text>
                    </View>

                    {item.refund_amount > 0 && (
                        <View
                            style={{ flexDirection: "row", justifyContent: "space-between" }}
                        >
                            <Text
                                style={{
                                    fontSize: 12,
                                    color: Colors[colorScheme ?? "dark"].icon,
                                    fontFamily: Outfit.Medium,
                                }}
                            >
                                Refund Amount
                            </Text>
                            <Text
                                style={{
                                    fontSize: 13,
                                    color: "#FF9800",
                                    fontFamily: Outfit.SemiBold,
                                }}
                            >
                                ₹{item.refund_amount.toFixed(2)}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Cost Section */}
                <View
                    style={{
                        borderTopWidth: 1,
                        borderTopColor: colorScheme === "dark" ? "#2D323B" : "#E0E0E0",
                        paddingTop: 12,
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <View>
                        <Text
                            style={{
                                fontSize: 11,
                                color: Colors[colorScheme ?? "dark"].icon,
                                fontFamily: Outfit.Medium,
                                marginBottom: 2,
                            }}
                        >
                            Total Cost
                        </Text>
                        <Text
                            style={{
                                fontSize: 18,
                                color: Colors[colorScheme ?? "dark"].text,
                                fontFamily: Outfit.Bold,
                            }}
                        >
                            ₹{item.actual_cost.toFixed(2)}
                        </Text>
                    </View>

                    <View style={{ alignItems: "flex-end" }}>
                        <Text
                            style={{
                                fontSize: 10,
                                color: "#999",
                                fontFamily: Outfit.Regular,
                                marginBottom: 2,
                            }}
                        >
                            Session #{item.session_id}
                        </Text>
                        <Text
                            style={{
                                fontSize: 11,
                                color: Colors[colorScheme ?? "dark"].icon,
                                fontFamily: Outfit.Medium,
                            }}
                        >
                            {formattedDate} • {formattedTime}
                        </Text>
                    </View>
                </View>
                <View
                    style={{
                        borderTopWidth: 1,
                        borderTopColor: colorScheme === "dark" ? "#2D323B" : "#E0E0E0",
                        paddingTop: 12,
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}>
                    <TouchableOpacity
                        style={{
                            backgroundColor: Colors[colorScheme ?? "dark"].tint,
                            padding: 10,
                            borderRadius: 10,
                            alignItems: "center",
                            justifyContent: "center",
                            width: "100%",
                        }}
                        onPress={() => {
                            router.push({
                                pathname: "/(app)/(stack)/(home)/singleStationDetails",
                                params: {
                                    stationID: item?.charger_id
                                }
                            })
                        }} >
                        <Text style={{
                            color: "#fff",
                            fontFamily: Outfit.SemiBold,
                            fontSize: 14,
                        }}>Charge Again</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
    return (
        <View
            style={{
                paddingTop: inset.top,
                backgroundColor: Colors[colorScheme ?? "dark"].secondaryBackground,
                flex: 1,
            }}
        >
            <SimpleHeader name="Charger History" />
            {loading && (
                <>
                    <ChargerHistoryCardSkeleton />
                    <ChargerHistoryCardSkeleton />
                    <ChargerHistoryCardSkeleton />
                </>
            )}
            <FlatList
                contentContainerStyle={{
                    flexGrow: 1,
                    paddingHorizontal: 10,
                    paddingBottom: responsiveHeight(12),
                    width: responsiveWidth(100),
                    backgroundColor: Colors[colorScheme ?? "dark"].secondaryBackground,
                }}
                data={data}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item, index }: { item: History; index: number }) => (
                    <ChargerCard item={item} />
                )}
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
                            No History
                        </Text>
                        <Text
                            style={{
                                fontFamily: Outfit.Light,
                                fontSize: responsiveFontSize(1.9),
                                paddingHorizontal: 20,
                                textAlign: "center",
                                marginTop: 5,
                                color: Colors[colorScheme ?? "dark"].text,
                            }}
                        >
                            Your list is empty right now. No history found.
                        </Text>
                    </View>
                )}
            />
        </View>
    );
};

export default History;
