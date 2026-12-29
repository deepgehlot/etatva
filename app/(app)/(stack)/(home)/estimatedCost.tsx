import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from "@/API/API";
import { useHandleError } from "@/components/CommonFunctions/useHandleError";
import EstimateByAmountTopTab from "@/components/Home/EstimateByAmountTopTab";
import EstimateByPercentageTopTab from "@/components/Home/EstimateByPercentageTopTab";
import EstimateByTimeTopTab from "@/components/Home/EstimateByTimeTopTab";
import EstimateByUnitTopTab from "@/components/Home/EstimateByUnitTopTab";
import SimpleHeader from "@/components/ui/SimpleHeader";
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import { EstimateContext, useEstimateContext } from "@/hooks/EstimateContext";
import useUserStore from "@/store/auth.store";
import { useUserVehiclesStore } from "@/store/useUserVehicles.store";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import axios from "axios";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { responsiveHeight } from "react-native-responsive-dimensions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-simple-toast";

export interface EstimateCostResponse {
    maxUnit: number;
    maxAmount: number;
    maxTime: number;
    efficiency: number;
    efficiencyKwh: number;
    maxPercentage: number;
    success: boolean;
    capped: boolean;
    warnings: string[];
    estimates: Estimates;
}

interface Estimates {
    amount: number;
    unit: number;
    rangeAdded: number;
    percentage: number;
    time: number;
    totalPercentage: number;
}

const Tab = createMaterialTopTabNavigator();

const UnitScreen = () => {
    const { handleValueChange, estimateCost, maxValue } = useEstimateContext();
    return (
        <EstimateByUnitTopTab
            handleValueChange={handleValueChange}
            estimateCost={estimateCost}
            maxValue={maxValue.unit}
        />
    );
};

const AmountScreen = () => {
    const { handleValueChange, estimateCost, maxValue } = useEstimateContext();
    return (
        <EstimateByAmountTopTab
            handleValueChange={handleValueChange}
            estimateCost={estimateCost}
            maxValue={maxValue.amount}
        />
    );
};

const TimeScreen = () => {
    const { handleValueChange, estimateCost, maxValue } = useEstimateContext();
    return (
        <EstimateByTimeTopTab
            handleValueChange={handleValueChange}
            estimateCost={estimateCost}
            maxValue={maxValue.time}
        />
    );
};

const PercentageScreen = () => {
    const { handleValueChange, estimateCost, maxValue } = useEstimateContext();
    return (
        <EstimateByPercentageTopTab
            handleValueChange={handleValueChange}
            estimateCost={estimateCost}
            maxValue={maxValue.percentage}
        />
    );
};

const EstimatedCost = () => {
    const insets = useSafeAreaInsets();
    const colorScheme = useColorScheme();
    const { user } = useUserStore();
    const { selectedVehicle } = useUserVehiclesStore();
    const [maxValue, setMaxValue] = useState({
        amount: 0,
        unit: 0,
        time: 0,
        percentage: 0,
    });
    const { vehicles } = useUserVehiclesStore();
    const { chargerId, connectorId } = useLocalSearchParams<{
        chargerId: string;
        connectorId: string;
    }>();
    const [tabType, setTabType] = useState<
        "amount" | "unit" | "time" | "percentage"
    >("amount");
    const [estimateCost, setEstimateCost] = useState<EstimateCostResponse | null>(
        null,
    );
    const [startCharging, setStartCharging] = useState(false);
    const lastTabIndexRef = useRef(0);


    const HandleGetEstimateCost = async (value: number) => {
        const isvehicleAvailable = vehicles?.find(
            (vehicle) => vehicle.id === selectedVehicle?.id,
        );

        if (!selectedVehicle || !isvehicleAvailable) {
            Toast.show("Please select a vehicle", Toast.LONG);
            router.push("/(app)/(stack)/(ManageVehicle)/yourVehicles");
            return;
        }

        if (!value) return


        const config = {
            url: AllAPI.GetEstimatedCost.url,
            method: AllAPI.GetEstimatedCost.method,
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
            data: {
                tabType: tabType,
                inputValue: String(value),
                id: String(selectedVehicle?.id),
                chargerId: String(chargerId),
                connectorId: String(connectorId),
                currentBatteryLevel: "0",
                userId: Number(user?.userId),
            },
        };
        try {
            const { data: response } = await axios.request(config);
            setEstimateCost(response);

        } catch (error) {
            const err = useHandleError(error);
            Toast.show(err, Toast.LONG);
        }
    };

    const HandleGetMaxCost = async (value: number) => {
        const isvehicleAvailable = vehicles?.find(
            (vehicle) => vehicle.id === selectedVehicle?.id,
        );

        if (!selectedVehicle || !isvehicleAvailable) {
            Toast.show("Please select a vehicle", Toast.LONG);
            router.push("/(app)/(stack)/(ManageVehicle)/yourVehicles");
            return;
        }
        const config = {
            url: AllAPI.GetEstimatedCost.url,
            method: AllAPI.GetEstimatedCost.method,
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
            data: {
                tabType: tabType,
                inputValue: String(value),
                id: String(selectedVehicle?.id),
                chargerId: String(chargerId),
                connectorId: String(connectorId),
                currentBatteryLevel: "0",
                userId: Number(user?.userId),
            },
        };
        try {
            const { data: response } = await axios.request(config);
            setMaxValue({
                amount: response?.maxAmount,
                unit: response?.maxUnit,
                time: response?.maxTime,
                percentage: response?.maxPercentage,
            });
        } catch (error) {
            const err = useHandleError(error);
            Toast.show(err, Toast.LONG);
        }
    };

    useEffect(() => {
        HandleGetMaxCost(1);
    }, []);

    const HandleStartCharging = async () => {
        if (!selectedVehicle) {
            Toast.show("Please select a vehicle", Toast.LONG);
            return;
        }
        if (!estimateCost) return;
        const config = {
            url: AllAPI.startCharging.url,
            method: AllAPI.startCharging.method,
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
            data: {
                userId: Number(user?.userId),
                id: Number(selectedVehicle?.id),
                chargeBoxId: Number(chargerId),
                connectorId: Number(connectorId),
                estimatedCost: Number(estimateCost?.estimates?.amount),
            },
        };
        setStartCharging(true);
        try {
            const { data: response } = await axios.request(config);
            if (response) {
                setStartCharging(false);
                router.push({
                    pathname: "/(app)/(stack)/(home)/VehicleCharging",
                    params: {
                        chargeBoxId: Number(chargerId),
                        connectorId: Number(connectorId),
                        id: response?.Id,
                        vehicleRegistration: response?.vehicleRegistration,
                    },
                });
            }
        } catch (error) {
            const err = useHandleError(error);
            Toast.show(err, Toast.LONG);
            setStartCharging(false);
        }
    };

    const HandleTabChange = (index: number) => {
        switch (index) {
            case 0:
                setTabType("amount");
                break;
            case 1:
                setTabType("unit");
                break;
            case 2:
                setTabType("time");
                break;
            case 3:
                setTabType("percentage");
                break;
            default:
                break;
        }
    };

    const handleValueChange = (value: number) => {
        console.log({ value });

        if (value === 0) {
            setEstimateCost(null);
            return;
        }
        if (value < 1) return;
        if (
            value > 0 &&
            typeof value === "number" &&
            !isNaN(value) &&
            value < 10000
        ) {
            HandleGetEstimateCost(value);
        } else {
            Toast.show("Please enter a valid amount", Toast.LONG);
        }
    };

    return (
        <EstimateContext.Provider value={{ handleValueChange, estimateCost, maxValue }}>

            <View
                style={{
                    flex: 1,
                    backgroundColor: Colors[colorScheme ?? "dark"].background,
                    paddingTop: insets.top,
                    paddingBottom: insets.bottom,
                }}
            >
                <SimpleHeader
                    name="Estimated Cost"
                    rightSideChild={
                        <TouchableOpacity
                            onPress={() => router.push("/(app)/(stack)/(ManageVehicle)/yourVehicles")}
                            style={{
                                paddingHorizontal: 10,
                                paddingVertical: 6,
                                borderRadius: 8,
                                backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                                maxWidth: 115,
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}
                        >
                            <Text
                                numberOfLines={1}
                                ellipsizeMode="tail"
                                style={{
                                    color: '#fff',
                                    fontFamily: Outfit.Bold,
                                    fontSize: 12
                                }}
                            >
                                {selectedVehicle?.registration_number || "Select"}
                            </Text>
                        </TouchableOpacity>
                    }
                />
                <Text
                    style={{
                        fontSize: 15,
                        color: Colors[colorScheme ?? "dark"].text,
                        fontFamily: Outfit.Bold,
                        paddingVertical: 15,
                        paddingHorizontal: 20,
                        textTransform: "uppercase",
                    }}
                >
                    Select Charging Type
                </Text>

                <Tab.Navigator
                    initialRouteName="Amount"
                    screenOptions={{ swipeEnabled: false }}
                    onTabSelect={(e: any) => {
                        const newIndex = e?.index;
                        if (newIndex === lastTabIndexRef.current) {
                            return;
                        }
                        lastTabIndexRef.current = newIndex;
                        setEstimateCost(null);
                        HandleTabChange(newIndex);
                    }}

                >
                    <Tab.Screen
                        name="Amount"
                        component={AmountScreen}
                        options={{
                            tabBarInactiveTintColor: "#777",
                            tabBarActiveTintColor: Colors[colorScheme ?? "dark"].tint,
                            tabBarIndicatorStyle: {
                                backgroundColor: Colors[colorScheme ?? "dark"].tint,
                            },
                            tabBarStyle: {
                                backgroundColor: Colors[colorScheme ?? "dark"].background,
                            },
                        }} />
                    <Tab.Screen
                        name="Unit"
                        component={UnitScreen}
                        options={{
                            tabBarInactiveTintColor: "#777",
                            tabBarActiveTintColor: Colors[colorScheme ?? "dark"].tint,
                            tabBarIndicatorStyle: {
                                backgroundColor: Colors[colorScheme ?? "dark"].tint,
                            },
                            tabBarStyle: {
                                backgroundColor: Colors[colorScheme ?? "dark"].background,
                            },
                        }} />
                    <Tab.Screen name="Time" component={TimeScreen} options={{
                        tabBarInactiveTintColor: "#777",
                        tabBarActiveTintColor: Colors[colorScheme ?? "dark"].tint,
                        tabBarIndicatorStyle: {
                            backgroundColor: Colors[colorScheme ?? "dark"].tint,
                        },
                        tabBarStyle: {
                            backgroundColor: Colors[colorScheme ?? "dark"].background,
                        },
                    }} />
                    <Tab.Screen name="percentage" component={PercentageScreen} options={{
                        tabBarInactiveTintColor: "#777",
                        tabBarActiveTintColor: Colors[colorScheme ?? "dark"].tint,
                        tabBarIndicatorStyle: {
                            backgroundColor: Colors[colorScheme ?? "dark"].tint,
                        },
                        tabBarStyle: {
                            backgroundColor: Colors[colorScheme ?? "dark"].background,
                        },
                    }} />

                </Tab.Navigator>

                <View
                    style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderTopWidth: 0.5,
                        borderTopColor: Colors[colorScheme ?? "dark"].icon + "20",
                    }}
                >
                    <Text
                        style={{
                            fontSize: 15,
                            color: Colors[colorScheme ?? "dark"].text,
                            fontFamily: Outfit.Medium,
                            paddingVertical: 10,
                            paddingHorizontal: 20,
                        }}
                    >
                        Available Wallet Balance
                    </Text>
                    <Text
                        style={{
                            fontSize: 13,
                            color: Colors[colorScheme ?? "dark"].text,
                            fontFamily: Outfit.Medium,
                            paddingVertical: 10,
                            paddingHorizontal: 20,
                            textTransform: "uppercase",
                        }}
                    >
                        ₹{Number(user?.balance ?? 0).toFixed(2)}
                    </Text>
                </View>
                <View
                    style={{
                        flexDirection: "row",
                        justifyContent: "flex-start",
                        alignItems: "center",
                        paddingHorizontal: 20,
                        gap: 5,
                    }}
                >
                    <Image
                        source={require("@/assets/images/SVG/logo.svg")}
                        style={{
                            height: 20,
                            width: 20,
                            tintColor: Colors[colorScheme ?? "dark"].text,
                            transform: [{ scale: 0.6 }]
                        }}
                    />
                    <Text
                        style={{
                            fontSize: 13,
                            color: Colors[colorScheme ?? "dark"].text,
                            fontFamily: Outfit.Medium,
                            textTransform: "uppercase",
                        }}
                    >
                        E-Tatva Wallet
                    </Text>
                </View>

                {(user?.balance ?? 0) > (estimateCost?.estimates?.amount ?? 0) || (estimateCost?.estimates?.amount ?? 0) < 50 ? (
                    <TouchableOpacity
                        disabled={!estimateCost || !user?.balance || (estimateCost?.estimates?.amount ?? 0) < 50}
                        onPress={HandleStartCharging}
                        activeOpacity={0.8}
                        style={{
                            backgroundColor:
                                !estimateCost || !user?.balance || (estimateCost?.estimates?.amount ?? 0) < 50
                                    ? Colors[colorScheme ?? "dark"].tint + "90"
                                    : Colors[colorScheme ?? "dark"].tint,
                            paddingVertical: 14,
                            borderRadius: 10,
                            alignItems: "center",
                            marginTop: responsiveHeight(1),
                            marginHorizontal: 20,
                        }}
                    >
                        {startCharging ? (
                            <ActivityIndicator size="small" color="white" />
                        ) : (
                            <Text
                                style={{
                                    color: "white",
                                    fontSize: 16,
                                    fontFamily: Outfit.Bold,
                                }}
                            >
                                Start Charging
                            </Text>
                        )}
                    </TouchableOpacity>
                ) : user?.balance !== undefined &&
                    estimateCost?.estimates?.amount !== undefined ? (
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => {
                            const neededAmount = Math.ceil((estimateCost?.estimates?.amount ?? 0) - (user?.balance ?? 0));
                            router.push({
                                pathname: "/(app)/(stack)/(settings)/addMoney",
                                params: {
                                    amount: neededAmount.toString(),
                                    fromScreen: "estimatedCost"
                                }
                            });
                        }}
                        style={{
                            backgroundColor:
                                !estimateCost || !user?.balance
                                    ? Colors[colorScheme ?? "dark"].tint + "90"
                                    : Colors[colorScheme ?? "dark"].tint,
                            paddingVertical: 14,
                            borderRadius: 10,
                            alignItems: "center",
                            marginTop: responsiveHeight(1),
                            marginHorizontal: 20,
                        }}
                    >
                        <Text
                            style={{
                                color: "white",
                                fontSize: 16,
                                fontFamily: Outfit.Bold,
                            }}
                        >
                            Add {Number((estimateCost?.estimates?.amount ?? 0) - (user?.balance ?? 0)).toFixed(2)}{" "}
                            to wallet to start charging
                        </Text>
                    </TouchableOpacity>
                ) : null}
            </View>
        </EstimateContext.Provider>
    );
};

export default EstimatedCost;
