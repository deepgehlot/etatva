import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from "@/API/API";
import { CustomMapStyle, DarkMapStyle } from "@/constants/mapStyling";
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import useUIStore from "@/store/ui.store";
import { MapMarkerInterface } from "@/types/markersInMap";
import { FontAwesome, FontAwesome6, Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Platform,
    StyleSheet,
    Text,
    View,
} from "react-native";
import MapView, { Callout, Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from "react-native-maps";
import { responsiveWidth } from "react-native-responsive-dimensions";
import Toast from "react-native-simple-toast";
import { useHandleError } from "../CommonFunctions/useHandleError";
import ChargingStationsFlatList from "./ChargingStationsFlatList";

const ReactNativeMap = ({ refreshTrigger = 0 }: { refreshTrigger?: number }) => {
    const colorScheme = useColorScheme();
    const mapRef = useRef<MapView>(null);
    const flatListRef = useRef<any>(null);
    const [loading, setLoading] = useState(false);
    const [showMap, setShowMap] = useState(false);

    const { selectedFilters } = useUIStore();
    const [data, setData] = useState<MapMarkerInterface[] | null>([]);
    const [myLocation, setMyLocation] = useState<Location.LocationObject | null>(
        null,
    );

    const region = myLocation?.coords ? {
        latitude: myLocation.coords.latitude,
        longitude: myLocation.coords.longitude,
        latitudeDelta: 0.5,
        longitudeDelta: 0.6,
    } : {
        latitude: 28.6139,   // Delhi fallback
        longitude: 77.2090,
        latitudeDelta: 0.5,
        longitudeDelta: 0.6,
    };


    const GetCurrentLocation = async () => {
        console.log("called");

        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
            Toast.show("Permission to access location was denied", Toast.LONG);
            return;
        }

        let location = await Location.getCurrentPositionAsync({
            accuracy: 5,
        });
        setMyLocation(location);
    };

    const GetChargersNearMe = async () => {
        if (!myLocation?.coords?.latitude || !myLocation?.coords?.longitude) {
            Toast.show("Please allow location permission", Toast.LONG);
            return;
        }

        const queryParams: any = {
            lat: myLocation.coords.latitude,
            lng: myLocation.coords.longitude,
            radiusKm: selectedFilters?.radiusKm || 5,
        };

        if (selectedFilters?.chargerType) {
            queryParams.chargerType = selectedFilters.chargerType;
        }
        if (selectedFilters?.minPower) {
            queryParams.minPower = selectedFilters.minPower;
        }
        if (selectedFilters?.maxPower) {
            queryParams.maxPower = selectedFilters.maxPower;
        }
        if (selectedFilters?.status === "AVAILABLE") {
            queryParams.status = "AVAILABLE";
        }
        if (selectedFilters?.onlyFavorites) {
            queryParams.onlyFavorites = true;
        }
        const config = {
            url: AllAPI.GetChargersBySearchAndFilter.url,
            method: AllAPI.GetChargersBySearchAndFilter.method,
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
            params: queryParams,
        };
        try {
            setLoading(true);
            const { data: response } = await axios.request(config);
            if (response?.charger) {
                const validMarkerData = response?.charger?.filter(
                    (item: MapMarkerInterface) =>
                        item?.locationLatitude && item?.locationLongitude,
                );
                setData(validMarkerData);
            }
            setLoading(false);
        } catch (error) {
            setLoading(false);
            const errorMessage = useHandleError(error);
            Toast.show(errorMessage, Toast.LONG);
            console.log(error);
        }
    };

    useEffect(() => {
        GetCurrentLocation();
    }, []);

    useEffect(() => {
        if (refreshTrigger > 0) {
            if (myLocation) {
                GetChargersNearMe();
            } else {
                GetCurrentLocation();
            }
        }
    }, [refreshTrigger]);

    useEffect(() => {
        if (myLocation) {
            GetChargersNearMe();
        }
    }, [myLocation, selectedFilters]);




    const visibleIndex = (index: number) => {
        const visibleItem = data?.[index];
        if (mapRef.current) {
            mapRef.current.animateToRegion(
                {
                    latitude: Number(visibleItem?.locationLatitude),
                    longitude: Number(visibleItem?.locationLongitude),
                    latitudeDelta: 0.1,
                    longitudeDelta: 0.1,
                },
                100,
            );
        }
    };

    if (loading) {
        return (
            <View
                style={{
                    width: "100%",
                    height: "100%",
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: Colors[colorScheme ?? "dark"].background,
                }}
            >
                <ActivityIndicator
                    size="large"
                    color={Colors[colorScheme ?? "dark"].tint}
                />
            </View>
        );
    }


    return (
        <View
            style={{
                width: "100%",
                height: "100%",
                justifyContent: "center",
                alignItems: "center",
                borderTopLeftRadius: 60,
                borderTopRightRadius: 60,
                overflow: "hidden",
                backgroundColor: Colors[colorScheme ?? "dark"].background,
            }}
        >
            {!showMap && (
                <View
                    style={{
                        width: "100%",
                        height: "100%",
                        backgroundColor: Colors[colorScheme ?? "dark"].tint,
                    }}
                >
                    <Image
                        source={require("@/assets/images/map.png")}
                        style={{
                            height: "100%",
                            width: "100%",
                        }}
                        contentFit="contain"
                    />
                    <LinearGradient
                        colors={["rgba(0, 0, 0, 0.3)", "rgba(0, 0, 0, .5)"]}
                        style={{
                            height: "100%",
                            width: "100%",
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            zIndex: 10,
                            justifyContent: "center",
                            alignItems: "center",
                        }}
                    >
                        <Text
                            style={{ color: "white", fontFamily: Outfit.Bold, fontSize: 25 }}
                        >
                            Something went wrong!
                        </Text>
                        <Text
                            style={{
                                color: "white",
                                fontFamily: Outfit.Regular,
                                fontSize: 18,
                            }}
                        >
                            Please try again later
                        </Text>
                    </LinearGradient>
                </View>
            )}
            <MapView
                ref={mapRef}
                provider={Platform?.OS === "ios" ? PROVIDER_DEFAULT : PROVIDER_GOOGLE}
                customMapStyle={colorScheme === "dark" ? DarkMapStyle : CustomMapStyle}
                loadingEnabled
                userInterfaceStyle={colorScheme === "dark" ? "dark" : "light"}
                onMapLoaded={() => {
                    console.log("Loaded");
                    setShowMap(true);
                }}
                onMapReady={() => {
                    console.log("Ready");
                    setShowMap(true);
                }}
                focusable
                initialRegion={region}
                style={{
                    width: "100%",
                    height: Platform?.OS === "ios" ? "100%" : showMap ? "100%" : 1,
                    visibility: Platform?.OS === "ios" ? "visible" : showMap ? "visible" : "hidden",
                }}
            >
                <Marker
                    coordinate={{
                        latitude: Number(myLocation?.coords?.latitude),
                        longitude: Number(myLocation?.coords?.longitude),
                    }}
                    title={"My Location"}
                    description={`Hello `}
                >
                    <Image
                        source={require("@/assets/images/TataAltrozEV.png")}
                        style={{
                            width: responsiveWidth(20),
                            height: responsiveWidth(20),
                        }}
                        contentFit="contain"
                    />
                </Marker>
                {data?.map((item: MapMarkerInterface, index: number) => {
                    return (
                        <Marker
                            onPress={() =>
                                flatListRef.current?.scrollToIndex({
                                    index,
                                    animated: true,
                                    viewPosition: 0.5,
                                })
                            }
                            key={index}
                            coordinate={{
                                latitude: item?.locationLatitude,
                                longitude: item?.locationLongitude,
                            }}
                            title={item?.name}
                            description={`${item?.location || "Unknown Location"} | Distance: ${item?.distanceKm}`}
                        >
                            <FontAwesome6
                                name="location-dot"
                                size={responsiveWidth(5)}
                                color={
                                    item?.isAvailable
                                        ? Colors[colorScheme ?? "dark"].tint
                                        : Colors[colorScheme ?? "dark"].error
                                }
                            />
                            <Callout tooltip={true}>
                                <View style={styles.calloutContainer}>
                                    <View style={styles.card}>
                                        <View style={styles.header}>
                                            <Text style={styles.title} numberOfLines={1}>
                                                {item.name}
                                            </Text>
                                        </View>

                                        <View style={styles.divider} />

                                        <View style={styles.statsRow}>
                                            <View style={styles.statItem}>
                                                <FontAwesome
                                                    name="rupee"
                                                    size={14}
                                                    color="#F59E0B"
                                                    style={{ marginRight: 4 }}
                                                />
                                                <Text style={styles.statLabel}>
                                                    <Text style={styles.priceText}>
                                                        {item?.pricePerUnit}
                                                    </Text>
                                                    <Text style={styles.unitText}>Per unit</Text>
                                                </Text>
                                            </View>

                                            {/* Vertical Divider */}
                                            <View style={styles.verticalDivider} />

                                            {/* Distance Section */}
                                            <View style={styles.statItem}>
                                                <Ionicons
                                                    name="navigate"
                                                    size={14}
                                                    color="#3B82F6"
                                                    style={{ marginRight: 4 }}
                                                />
                                                <Text style={styles.statLabel}>
                                                    {item?.distanceKm?.toFixed(1)} km
                                                </Text>
                                            </View>
                                        </View>
                                    </View>

                                    {/* Little Triangle Arrow (Beak) at the bottom */}
                                    <View style={styles.arrowBorder} />
                                    <View style={styles.arrow} />
                                </View>
                            </Callout>
                        </Marker>
                    );
                })}
            </MapView>
            <ChargingStationsFlatList ref={flatListRef} data={data} visibleIndex={visibleIndex} />
        </View>
    );
};

export default ReactNativeMap;

const styles = StyleSheet.create({
    calloutContainer: {
        alignItems: "center",
        justifyContent: "center",
        width: 240,
        marginBottom: 5,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 12,
        width: "100%",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6, // Strong shadow for Android map visibility
        borderWidth: Platform.OS === "android" ? 0 : 0.5, // Subtle border on iOS
        borderColor: "#e0e0e0",
    },
    header: {
        marginBottom: 8,
    },
    title: {
        fontFamily: Outfit.Bold,
        fontSize: 15,
        color: "#1F2937", // Dark gray text
        textAlign: "center",
    },
    divider: {
        height: 1,
        backgroundColor: "#F3F4F6",
        width: "100%",
        marginBottom: 8,
    },
    statsRow: {
        flexDirection: "row",
        justifyContent: "space-evenly",
        alignItems: "center",
    },
    statItem: {
        flexDirection: "row",
        alignItems: "center",
    },
    statLabel: {
        fontFamily: Outfit.Medium,
        fontSize: 13,
        color: "#4B5563",
    },
    priceText: {
        fontFamily: Outfit.Bold,
        color: "#1F2937",
    },
    unitText: {
        fontSize: 11,
        color: "#9CA3AF",
    },
    verticalDivider: {
        width: 1,
        height: "80%",
        backgroundColor: "#E5E7EB",
        marginHorizontal: 8,
    },
    // --- Triangle Arrow Styles ---
    arrow: {
        backgroundColor: "#fff",
        width: 16,
        height: 16,
        borderBottomColor: "transparent",
        borderLeftColor: "transparent",
        borderRightColor: "transparent",
        transform: [{ rotate: "45deg" }],
        marginTop: -8, // Pulls it up to overlap the card bottom
        zIndex: 1,
    },
    arrowBorder: {
        backgroundColor: "transparent",
        borderWidth: 16,
        borderColor: "transparent",
        borderTopColor: "#00000015", // Matches shadow opacity
        marginTop: -0.5, // Tiny offset
        transform: [{ translateY: -8 }],
        position: "absolute",
        bottom: -10,
        zIndex: 0,
    },
});
