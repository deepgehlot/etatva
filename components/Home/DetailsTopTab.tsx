import { useColorScheme } from '@/hooks/use-color-scheme';
import { CustomMapStyle, DarkMapStyle } from '@/constants/mapStyling'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { SingleChargerAmenitiesType } from '@/types/singleChargerType'
import { FontAwesome6 } from '@expo/vector-icons'
import { Image } from 'expo-image'
import React, { useCallback } from 'react'
import { Linking, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps'
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import Toast from "react-native-simple-toast"

const DetailsTopTab = ({ longitude, latitude, amenities, pricePerUnit, chargerLocation }: {
    longitude: number,
    latitude: number,
    amenities: SingleChargerAmenitiesType[],
    pricePerUnit: number,
    chargerLocation: string
}) => {
    const colorScheme = useColorScheme()


    const openInGoogleMaps = useCallback(async () => {
        const coords = `${latitude},${longitude}`;

        const browserMapUrl = `https://www.google.com/maps/dir/?api=1&query=${coords}`;

        const androidUrl = `google.navigation:q=${coords}`;
        const iOSUrl = `comgooglemaps://?daddr=${coords}&directionsmode=driving`;

        let mapUrl;

        if (Platform.OS === 'ios') {
            const supported = await Linking.canOpenURL(iOSUrl);
            mapUrl = supported ? iOSUrl : browserMapUrl;
        } else if (Platform.OS === 'android') {
            mapUrl = androidUrl;
        } else {
            mapUrl = browserMapUrl;
        }

        try {
            const supported = await Linking.canOpenURL(mapUrl);

            if (supported) {
                await Linking.openURL(mapUrl);
            } else {
                console.warn(`Attempting to open Map: ${browserMapUrl}`);
                await Linking.openURL(browserMapUrl);
            }
        } catch (error) {
            console.error("An error occurred while trying to open the map: ", error);
            Toast.show("Can't open map right now", Toast.LONG)
        }
    }, []);

    return (
        <ScrollView style={{
            flex: 1,
            backgroundColor: Colors[colorScheme ?? 'dark'].background,
            padding: 20,

        }}>
            <TouchableOpacity
                onPress={openInGoogleMaps}
                activeOpacity={.8}
                style={{
                    height: responsiveHeight(13),
                    borderRadius: 10,
                    backgroundColor: '#aaa',
                    justifyContent: "center",
                    alignItems: "center",
                    width: "100%",
                    overflow: "hidden",
                }}>
                <MapView
                    provider={PROVIDER_GOOGLE}
                    scrollEnabled={false}
                    zoomEnabled={false}
                    rotateEnabled={false}
                    pitchEnabled={false}
                    moveOnMarkerPress={false}
                    toolbarEnabled={false}
                    zoomControlEnabled={false}
                    customMapStyle={colorScheme === 'dark' ? DarkMapStyle : CustomMapStyle}
                    userInterfaceStyle={colorScheme === 'dark' ? 'dark' : 'light'}
                    initialRegion={{
                        latitude: latitude,
                        longitude: longitude,
                        latitudeDelta: 0.08,
                        longitudeDelta: 0.08,
                    }}
                    style={{
                        height: "150%",
                        width: "100%",
                        backgroundColor: "#aaa"
                    }}
                >
                    <Marker
                        coordinate={{
                            latitude: latitude,
                            longitude: longitude,
                        }}>
                        <Image
                            source={require("@/assets/images/SVG/mapMarker.svg")}
                            style={{
                                width: responsiveWidth(8),
                                height: responsiveWidth(8),
                            }}
                            contentFit='contain'
                        />
                    </Marker>
                </MapView>
            </TouchableOpacity>

            <View style={{
                paddingVertical: 20,
                paddingHorizontal: 5
            }}>
                <View style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 10
                }} >
                    <FontAwesome6 name="location-dot" size={24} color="#1877F2" />
                    <Text style={{
                        fontSize: responsiveFontSize(1.9),
                        fontFamily: Outfit.Medium,
                        color: Colors[colorScheme ?? 'dark'].text,
                        flex: 1,
                    }}>{chargerLocation}</Text>
                </View>

                {/* Pricing Information */}
                <Text style={{
                    fontSize: responsiveFontSize(2.4),
                    fontFamily: Outfit.SemiBold,
                    color: Colors[colorScheme ?? 'dark'].text,
                    marginBottom: 5
                }}>
                    Pricing Information
                </Text>
                <Text style={{
                    fontSize: 16,
                    marginBottom: 3,
                    fontFamily: Outfit.Regular,
                    color: Colors[colorScheme ?? 'dark'].text,
                }}>
                    • Per kWh Pricing: <Text style={{
                        fontFamily: Outfit.Medium,
                    }}>{pricePerUnit} per kWh</Text>
                </Text>
                {/* <Text style={{
                    fontSize: 16,
                    marginBottom: 10,
                    fontFamily: Outfit.Regular,
                }}>
                    • Per Minute Pricing: <Text style={{ fontFamily: Outfit.SemiBold, }}>$5 per minute</Text> (if applicable)
                </Text> */}

                {/* Divider */}
                <View style={{ borderBottomColor: colorScheme === 'dark' ? '#2D323B' : '#A8D5E2', borderBottomWidth: 1, marginVertical: 10 }} />

                {/* Amenities */}

                <Text style={{
                    fontSize: responsiveFontSize(2.4),
                    fontFamily: Outfit.SemiBold,
                    color: Colors[colorScheme ?? 'dark'].text,
                    marginBottom: 10
                }}>Amenities</Text>
                <View style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 5,
                }} >
                    {amenities?.length > 0 ? amenities?.map((item, index) => {
                        return (
                            <View
                                key={index}
                                style={{
                                    backgroundColor: '#e0f0f8',
                                    borderRadius: 20,
                                    paddingVertical: 10,
                                    paddingHorizontal: 15,
                                    alignSelf: "flex-start"
                                }}
                            >
                                <Text style={{ fontSize: 14, fontFamily: Outfit.Medium, color: '#11181C' }}>{item?.amenityName}</Text>
                            </View>
                        )
                    }) : <Text style={{ fontSize: 14, fontFamily: Outfit.Medium, color: Colors[colorScheme ?? 'dark'].icon, textAlign: "center", width: "100%" }}>No Amenities</Text>}
                </View>
            </View>
        </ScrollView>
    )
}

export default DetailsTopTab