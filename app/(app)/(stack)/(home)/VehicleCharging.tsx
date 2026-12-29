import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from "@/API/API";
import SimpleHeader from "@/components/ui/SimpleHeader";
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import useUserStore from "@/store/auth.store";
import { useUserVehiclesStore } from "@/store/useUserVehicles.store";
import {
    FontAwesome5,
    Ionicons,
    MaterialCommunityIcons,
} from "@expo/vector-icons";
import axios from "axios";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    BackHandler,
    PanResponder,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    Vibration,
    View
} from "react-native";
import {
    responsiveFontSize,
    responsiveHeight,
    responsiveWidth,
} from "react-native-responsive-dimensions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import toast from "react-native-simple-toast";

interface liveData {
    isLive: boolean;
    CurrentPrice: string;
    success: boolean;
    BatteryPercentage: string;
    VehicleName: string;
    VehicleId: string;
    PowerKw: string;
    EnergyDeliveredKwh: string;
    ElapsedTime: string;
    message: string;
    RangeKm: string;
    CurrentCost: string;
    imageUrl: string;
    status: string;
}

const VehicleCharging = () => {
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? "dark";
    const { user } = useUserStore();
    const { selectedVehicle } = useUserVehiclesStore()
    const insets = useSafeAreaInsets();
    const { id, connectorId, chargeBoxId, vehicleRegistration } =
        useLocalSearchParams<{
            id: string;
            connectorId: string;
            chargeBoxId: string;
            vehicleRegistration: string;
        }>();

    const [liveData, setLiveData] = useState<liveData>();
    const [isStopping, setIsStopping] = useState(false);
    const [isFinished, setIsFinished] = useState(false);

    const slideAnim = useRef(new Animated.Value(0)).current;
    const [isSliding, setIsSliding] = useState(false);
    const SLIDE_THRESHOLD = responsiveWidth(75);

    const isDark = theme === "dark";

    // Slide to stop handler
    const handleStopCharging = async () => {
        if (!user?.userId && !liveData?.isLive) return;
        setIsStopping(true);
        const config = {
            method: AllAPI?.stopCharging?.method,
            url: AllAPI?.stopCharging?.url,
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            data: {
                userId: user?.userId,
                id: id,
                chargeBoxId: chargeBoxId,
                connectorId: connectorId,
            },
        };
        try {
            const { data: response } = await axios.request(config);
            if (response?.success) {
                setIsStopping(false);
                setIsFinished(true);
                toast.show("Charging Stopped", toast.LONG);
            }
        } catch (error) {
            setIsStopping(false);
            console.log(error);
        }
    };

    const GetLiveData = async () => {
        if (!user?.userId || isFinished) return;
        const config = {
            method: AllAPI?.GetLiveData?.method,
            url: AllAPI?.GetLiveData?.url
                ?.replace(":UserID", user?.userId)
                ?.replace(":vehicleRegNo", vehicleRegistration),
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        };
        try {
            const { data: response } = await axios.request(config);
            if (response) {
                const status = response?.status;
                if (status.toLowerCase() === "preparing") {
                    router.replace({
                        pathname: "/(app)/(stack)/(home)/PlugConnector",
                        params: {
                            vehicleRegistration: vehicleRegistration,
                            chargerId: chargeBoxId,
                            connectorId: connectorId,
                            id: id,
                        },
                    })
                }
                if (status.toLowerCase() === "finished") {
                    setIsFinished(true);
                    toast.show("Charging Finished", toast.LONG);
                }
                setLiveData(response);
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        if (!user?.userId || isFinished) return;
        GetLiveData();
        const interval = setInterval(() => {
            GetLiveData();
        }, 10000);

        return () => clearInterval(interval);
    }, [user?.userId, vehicleRegistration, isFinished]);

    const handleBackPress = () => {
        router.navigate("/(app)/(tabs)");
    };

    useEffect(() => {
        const backAction = () => {
            handleBackPress();
            return true;
        };

        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            backAction,
        );

        return () => backHandler.remove();
    }, []);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: () => {
                setIsSliding(true);
                Vibration.vibrate(10);
            },
            onPanResponderMove: (_, gestureState) => {
                if (gestureState.dx > 0 && gestureState.dx <= SLIDE_THRESHOLD) {
                    slideAnim.setValue(gestureState.dx);
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dx >= SLIDE_THRESHOLD) {
                    // Success - slide completed
                    Vibration.vibrate([0, 50, 100, 50]);
                    Animated.spring(slideAnim, {
                        toValue: SLIDE_THRESHOLD,
                        useNativeDriver: false,
                    }).start(() => {
                        handleStopCharging();
                        // Reset after a delay
                        setTimeout(() => {
                            Animated.spring(slideAnim, {
                                toValue: 0,
                                useNativeDriver: false,
                            }).start();
                        }, 500);
                    });
                } else {
                    // Failed - reset
                    Animated.spring(slideAnim, {
                        toValue: 0,
                        tension: 50,
                        friction: 7,
                        useNativeDriver: false,
                    }).start();
                }
                setIsSliding(false);
            },
        }),
    ).current;

    const sliderOpacity = slideAnim.interpolate({
        inputRange: [0, SLIDE_THRESHOLD],
        outputRange: [1, 0],
    });

    const sliderBackgroundColor = slideAnim.interpolate({
        inputRange: [0, SLIDE_THRESHOLD],
        outputRange: [
            Colors[colorScheme ?? "dark"].background,
            Colors[colorScheme ?? "dark"].tint,
        ],
    });

    return (
        <View
            style={[
                styles.container,
                {
                    paddingTop: insets.top,
                    paddingBottom: insets.bottom,
                    backgroundColor: Colors[colorScheme ?? "dark"].secondaryBackground,
                },
            ]}
        >
            <SimpleHeader
                name={liveData?.VehicleName || "Vehicle Charging"}
                onBackPress={handleBackPress}
            />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
            >
                {/* 1. Car Visualization Section */}
                <View style={styles.carSection}>
                    <LinearGradient
                        colors={["transparent", "rgba(0, 230, 118, 0.1)", "transparent"]}
                        style={styles.carGlow}
                    />
                    <Image
                        source={{ uri: selectedVehicle?.image_url }}
                        style={styles.carImage}
                        contentFit="contain"
                    />
                    <Text
                        style={{
                            color: Colors[theme].tint,
                            fontFamily: Outfit.Bold,
                            fontSize: responsiveFontSize(1.8),
                            marginTop: 5,
                            letterSpacing: 1,
                        }}
                    >
                        {vehicleRegistration || "KA-01-MJ-1234"}
                    </Text>

                    <View style={styles.progressWrapper}>
                        <View style={styles.progressContainer}>
                            <LinearGradient
                                colors={["#00e677ff", "#038439ff", "#024725ff"]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={[
                                    styles.progressFill,
                                    {
                                        width: `${Number(liveData?.BatteryPercentage?.replace("%", "")) || 0}%`,
                                    },
                                ]}
                            />
                        </View>
                        <View style={styles.progressLabels}>
                            <Text
                                style={[styles.progressLabel, { color: Colors[theme].icon }]}
                            >
                                {liveData?.BatteryPercentage || "0"}
                            </Text>
                            <Text
                                style={[styles.progressLabel, { color: Colors[theme].icon }]}
                            >
                                {liveData?.message || "Charging..."}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.dashboardGrid}>
                    <View style={styles.row}>
                        <View style={styles.leftColumn}>
                            {/* Price Card */}
                            <View
                                style={[
                                    styles.card,
                                    styles.smallCard,
                                    {
                                        backgroundColor:
                                            Colors[colorScheme ?? "dark"].secondaryBackground,
                                        shadowColor: isDark ? "#000" : "#666",
                                    },
                                ]}
                            >
                                <View style={styles.cardHeader}>
                                    <View
                                        style={[
                                            styles.iconBadge,
                                            {
                                                backgroundColor:
                                                    Colors[colorScheme ?? "dark"].tint + "20",
                                            },
                                        ]}
                                    >
                                        <Ionicons
                                            name="wallet-outline"
                                            size={18}
                                            color={Colors[colorScheme ?? "dark"].tint}
                                        />
                                    </View>
                                    <Text
                                        style={[styles.cardLabel, { color: Colors[theme].icon }]}
                                    >
                                        Current Cost
                                    </Text>
                                </View>
                                <Text style={[styles.cardValue, { color: Colors[theme].text }]}>
                                    {liveData?.CurrentCost || "0.0"}
                                </Text>
                                {/* <View style={styles.trendIndicator}>
                                    <Ionicons name="trending-up" size={12} color={Colors[colorScheme ?? 'dark'].tint} />
                                    <Text style={[styles.trendText, { color: Colors[colorScheme ?? 'dark'].tint }]}>+2.5%</Text>
                                </View> */}
                            </View>

                            {/* Units Card */}
                            <View
                                style={[
                                    styles.card,
                                    styles.smallCard,
                                    {
                                        backgroundColor:
                                            Colors[colorScheme ?? "dark"].secondaryBackground,
                                        shadowColor: isDark ? "#000" : "#666",
                                    },
                                ]}
                            >
                                <View style={styles.cardHeader}>
                                    <View
                                        style={[
                                            styles.iconBadge,
                                            {
                                                backgroundColor:
                                                    Colors[colorScheme ?? "dark"].tint + "20",
                                            },
                                        ]}
                                    >
                                        <Ionicons
                                            name="flash"
                                            size={18}
                                            color={Colors[colorScheme ?? "dark"].tint}
                                        />
                                    </View>
                                    <Text
                                        style={[styles.cardLabel, { color: Colors[theme].icon }]}
                                    >
                                        Units Consumed
                                    </Text>
                                </View>
                                <Text style={[styles.cardValue, { color: Colors[theme].text }]}>
                                    {liveData?.EnergyDeliveredKwh || "0"}
                                </Text>
                                <View style={styles.miniProgressBar}>
                                    <View
                                        style={[
                                            styles.miniProgressFill,
                                            {
                                                width: `${Number(liveData?.BatteryPercentage?.replace("%", "")) || 0}%`,
                                                backgroundColor: Colors[colorScheme ?? "dark"].tint,
                                            },
                                        ]}
                                    />
                                </View>
                            </View>
                        </View>

                        {/* Right Column (Tall Battery Card) */}
                        <View style={styles.rightColumn}>
                            <View
                                style={[
                                    styles.card,
                                    styles.tallCard,
                                    {
                                        backgroundColor:
                                            Colors[colorScheme ?? "dark"].secondaryBackground,
                                        shadowColor: isDark ? "#000" : "#666",
                                    },
                                ]}
                            >
                                <View style={styles.batteryHeader}>
                                    <Text
                                        style={[styles.cardLabel, { color: Colors[theme].icon }]}
                                    >
                                        Battery Status
                                    </Text>
                                    <View
                                        style={[
                                            styles.statusBadge,
                                            {
                                                backgroundColor:
                                                    Colors[colorScheme ?? "dark"].tint + "20",
                                            },
                                        ]}
                                    >
                                        <View
                                            style={[
                                                styles.statusDot,
                                                { backgroundColor: Colors[colorScheme ?? "dark"].tint },
                                            ]}
                                        />
                                        <Text
                                            style={[
                                                styles.statusText,
                                                { color: Colors[colorScheme ?? "dark"].tint },
                                            ]}
                                        >
                                            Active
                                        </Text>
                                    </View>
                                </View>

                                {/* Battery Graphic */}
                                <View style={styles.batteryGraphic}>
                                    <FontAwesome5
                                        name="battery-three-quarters"
                                        size={48}
                                        color={Colors[colorScheme ?? "dark"].tint}
                                    />
                                </View>

                                <View style={styles.batteryStats}>
                                    <Text
                                        style={[styles.cardBigValue, { color: Colors[theme].text }]}
                                    >
                                        {liveData?.RangeKm || "0"}
                                    </Text>
                                    <Text
                                        style={[
                                            styles.cardSubValue,
                                            { color: Colors[colorScheme ?? "dark"].tint },
                                        ]}
                                    >
                                        {liveData?.BatteryPercentage || "0"}
                                    </Text>
                                </View>

                                <View style={styles.batteryFooter}>
                                    <MaterialCommunityIcons
                                        name="clock-outline"
                                        size={14}
                                        color={Colors[theme].icon}
                                    />
                                    <Text
                                        style={[
                                            styles.cardFooterText,
                                            { color: Colors[theme].icon },
                                        ]}
                                    >
                                        {liveData?.ElapsedTime || "0 min"} passed
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Bottom Row: Fixed Layout */}
                    <View style={styles.row}>
                        {/* Output Power Card (60% width) */}
                        <View
                            style={[
                                styles.card,
                                {
                                    backgroundColor:
                                        Colors[colorScheme ?? "dark"].secondaryBackground,
                                    shadowColor: isDark ? "#000" : "#666",
                                    flexGrow: 1,
                                },
                            ]}
                        >
                            <View style={styles.cardHeader}>
                                <View
                                    style={[
                                        styles.iconBadge,
                                        {
                                            backgroundColor:
                                                Colors[colorScheme ?? "dark"].tint + "20",
                                        },
                                    ]}
                                >
                                    <MaterialCommunityIcons
                                        name="lightning-bolt"
                                        size={18}
                                        color={Colors[colorScheme ?? "dark"].tint}
                                    />
                                </View>
                                <Text
                                    style={[styles.cardLabel, { color: Colors[theme].icon }]}
                                >
                                    Output Power
                                </Text>
                            </View>
                            <Text style={[styles.cardValue, { color: Colors[theme].text }]}>
                                {liveData?.PowerKw || "0"}
                            </Text>
                        </View>

                        {/* Eco Stats Card (40% width) */}

                    </View>
                </View>
            </ScrollView>

            {/* 3. Premium Slide to Stop Button */}
            <View style={styles.footer}>
                {isFinished ? (
                    <TouchableOpacity
                        style={[styles.backHomeButton, { backgroundColor: Colors[theme].tint }]}
                        onPress={() => router.replace("/(app)/(tabs)")}
                    >
                        <Text style={styles.backHomeText}>Back to Home</Text>
                    </TouchableOpacity>
                ) : (
                    <Animated.View
                        style={[
                            styles.sliderButton,
                            { backgroundColor: sliderBackgroundColor },
                        ]}
                    >
                        <Animated.View
                            style={[styles.sliderTrack, { opacity: sliderOpacity }]}
                        >
                            <Text
                                style={[
                                    styles.sliderText,
                                    {
                                        color: Colors[theme].icon,
                                    },
                                ]}
                            >
                                Slide to Stop Charging
                            </Text>
                            <View style={styles.chevronContainer}>
                                <Ionicons
                                    name="chevron-forward"
                                    size={16}
                                    color={Colors[theme].icon + "50"}
                                />
                                <Ionicons
                                    name="chevron-forward"
                                    size={16}
                                    color={Colors[theme].icon + "70"}
                                    style={{ marginLeft: -8 }}
                                />
                                <Ionicons
                                    name="chevron-forward"
                                    size={16}
                                    color={Colors[theme].icon + "90"}
                                    style={{ marginLeft: -8 }}
                                />
                            </View>
                        </Animated.View>

                        <Animated.View
                            {...panResponder.panHandlers}
                            style={[
                                styles.sliderThumb,
                                {
                                    transform: [{ translateX: slideAnim }],
                                },
                            ]}
                        >
                            <LinearGradient
                                colors={
                                    isSliding ? ["#00E676", "#00C853"] : ["#ffffff", "#f0f0f0"]
                                }
                                style={styles.sliderThumbGradient}
                            >
                                {isStopping ? (
                                    <ActivityIndicator
                                        size="small"
                                        color={isSliding ? "#fff" : Colors[theme].tint}
                                    />
                                ) : (
                                    <Ionicons
                                        name="power"
                                        size={24}
                                        color={isSliding ? "#fff" : "#2c3e50"}
                                    />
                                )}
                            </LinearGradient>
                        </Animated.View>
                    </Animated.View>
                )}
            </View>

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    carSection: {
        minHeight: responsiveHeight(25),
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
        marginBottom: 24,
        paddingVertical: 10,
    },
    carGlow: {
        position: "absolute",
        width: "100%",
        height: "100%",
        top: 0,
    },
    carImage: {
        width: "85%",
        height: 150,
    },
    progressWrapper: {
        width: "85%",
        marginTop: 16,
    },
    progressContainer: {
        width: "100%",
        height: 6,
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        borderRadius: 3,
        overflow: "hidden",
        position: "relative",
    },
    progressFill: {
        height: "100%",
        borderRadius: 3,
    },
    progressLabels: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 8,
    },
    progressLabel: {
        fontSize: 11,
        fontFamily: Outfit.Medium,
    },
    dashboardGrid: {
        paddingHorizontal: 16,
        gap: 16,
    },
    row: {
        flexDirection: "row",
        gap: 16,
        flexWrap: "wrap",
    },
    leftColumn: {
        flex: 1,
        gap: 10,
    },
    rightColumn: {
        flex: 1,
    },
    narrowCard: {
        flex: 1,
    },
    card: {
        borderRadius: 7,
        padding: 16,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 4,
    },
    smallCard: {
        minHeight: 110,
        justifyContent: "space-between",
    },
    tallCard: {
        flex: 1,
        justifyContent: "space-between",
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 8,
    },
    iconBadge: {
        width: 32,
        height: 32,
        borderRadius: 7,
        justifyContent: "center",
        alignItems: "center",
    },
    cardLabel: {
        fontSize: responsiveFontSize(1.4),
        fontFamily: Outfit.Medium,
        opacity: 0.7,
        flex: 1,
    },
    cardValue: {
        fontSize: responsiveFontSize(2.8),
        fontFamily: Outfit.Bold,
        marginBottom: 4,
    },
    cardBigValue: {
        fontSize: responsiveFontSize(3.5),
        fontFamily: Outfit.Bold,
        lineHeight: 38,
    },
    cardSubValue: {
        fontSize: responsiveFontSize(2.2),
        fontFamily: Outfit.SemiBold,
    },
    cardFooterText: {
        fontSize: responsiveFontSize(1.3),
        fontFamily: Outfit.Regular,
        marginLeft: 4,
    },
    trendIndicator: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    trendText: {
        fontSize: 11,
        fontFamily: Outfit.SemiBold,
    },
    miniProgressBar: {
        height: 3,
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        borderRadius: 2,
        overflow: "hidden",
        marginTop: 4,
    },
    miniProgressFill: {
        height: "100%",
        borderRadius: 2,
    },
    batteryHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    statusText: {
        fontSize: 10,
        fontFamily: Outfit.SemiBold,
    },
    batteryGraphic: {
        alignItems: "center",
        justifyContent: "center",
        marginVertical: 12,
    },
    batteryStats: {
        alignItems: "center",
        gap: 4,
    },
    batteryFooter: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
    },
    graphContainer: {
        height: 40,
        marginTop: 12,
        position: "relative",
    },
    graphFill: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: "70%",
        borderTopLeftRadius: 4,
        borderTopRightRadius: 4,
    },
    graphLine: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 1,
    },
    ecoStats: {
        gap: 16,
    },
    ecoItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    ecoContent: {
        flex: 1,
    },
    ecoLabel: {
        fontSize: responsiveFontSize(1.2),
        fontFamily: Outfit.Regular,
        marginBottom: 2,
    },
    ecoValue: {
        fontSize: responsiveFontSize(2),
        fontFamily: Outfit.Bold,
    },
    divider: {
        height: 1,
    },
    footer: {
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    sliderButton: {
        height: 64,
        borderRadius: 32,
        position: "relative",
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    sliderTrack: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
    },
    sliderText: {
        fontFamily: Outfit.SemiBold,
        fontSize: 16,
        letterSpacing: 0.5,
    },
    chevronContainer: {
        flexDirection: "row",
        position: "absolute",
        right: 24,
    },
    sliderThumb: {
        position: "absolute",
        left: 6,
        top: 6,
        width: 52,
        height: 52,
        borderRadius: 26,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    sliderThumbGradient: {
        width: "100%",
        height: "100%",
        borderRadius: 26,
        justifyContent: "center",
        alignItems: "center",
    },
    backHomeButton: {
        height: 64,
        borderRadius: 32,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    backHomeText: {
        fontFamily: Outfit.Bold,
        fontSize: 18,
        color: "#fff",
    },
});

export default VehicleCharging;
