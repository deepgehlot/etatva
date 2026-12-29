import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from '@/API/API'
import { useHandleError } from '@/components/CommonFunctions/useHandleError'
import ChargerTopTab from '@/components/Home/ChargerTopTab'
import DetailsTopTab from '@/components/Home/DetailsTopTab'
import ReviewTopTab from '@/components/Home/ReviewTopTab'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import useUserStore from '@/store/auth.store'
import { SingleChargerType } from '@/types/singleChargerType'
import { AntDesign, Fontisto, Ionicons } from '@expo/vector-icons'
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs'
import axios from 'axios'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import React, { useCallback, useState } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { responsiveFontSize } from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Toast from "react-native-simple-toast"


const Tab = createMaterialTopTabNavigator();


const SingleStationDetails = () => {
    const inset = useSafeAreaInsets()
    const { user } = useUserStore()
    const colorScheme = useColorScheme()
    const { stationID } = useLocalSearchParams<{
        stationID: string
    }>()
    const [loading, setLoading] = useState(false)
    const [callingFavorite, setCallingFavorite] = useState(false)
    const [stationData, setStationData] = useState<SingleChargerType | null>(null)
    const [sessionData, setSessionData] = useState<any>(null)
    const [checkingSession, setCheckingSession] = useState(false)

    const GetChargingSession = async () => {
        if (!user?.userId) return;
        setCheckingSession(true);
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
            console.log("Charging session details in details page:", response);
            setSessionData(response);
        } catch (error) {
            console.log(error);
        } finally {
            setCheckingSession(false);
        }
    };


    const GetSingleStation = async () => {
        if (!user?.userId) return
        const config = {
            url: AllAPI.GetSingleStationInformation.url.replace(":stationID", stationID).replace(":UserID", user?.userId),
            method: AllAPI.GetSingleStationInformation.method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
        }
        try {
            setLoading(true)
            const { data: response } = await axios.request(config)
            if (response) {
                const data = response
                setStationData(data)
                console.log({ data });

            }
            setLoading(false)
        }
        catch (error) {
            setLoading(false)
            const errorMessage = useHandleError(error)
            Toast.show(errorMessage, Toast.LONG)
            console.log(error)
        }
    }
    const handleFavoriteStation = async () => {
        const config = {
            url: AllAPI.addFavoriteStation.url,
            method: AllAPI.addFavoriteStation.method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            data: {
                userId: user?.userId,
                chargerId: stationData?.chargerId
            }
        }
        try {
            setCallingFavorite(true)
            const { data: response } = await axios.request(config)
            console.log(response);
            if (response && stationData) {
                setStationData({ ...stationData, isFavorite: true })
            }
            setCallingFavorite(false)
        }
        catch (error) {
            setCallingFavorite(false)
            const errorMessage = useHandleError(error)
            Toast.show(errorMessage, Toast.LONG)
            console.log(errorMessage)
        }
    }
    const handleUnFavoriteStation = async () => {
        console.log("called");

        const config = {
            url: AllAPI.removeFavoriteStation.url,
            method: AllAPI.removeFavoriteStation.method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            data: {
                userId: user?.userId,
                chargerId: stationData?.chargerId
            }
        }
        try {
            setCallingFavorite(true)
            const { data: response } = await axios.request(config)
            console.log(response);
            if (response && stationData) {
                setStationData({ ...stationData, isFavorite: false })
            }
            setCallingFavorite(false)
        }
        catch (error) {
            setCallingFavorite(false)
            const errorMessage = useHandleError(error)
            Toast.show(errorMessage, Toast.LONG)
            console.log(errorMessage)
        }
    }

    useFocusEffect(
        useCallback(() => {
            GetSingleStation()
            GetChargingSession()
        }, [stationID, user?.userId])
    )

    return (
        <View style={{
            flex: 1,
            backgroundColor: Colors[colorScheme ?? 'dark'].background,
            paddingTop: inset.top,
        }}>

            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 20,
                marginTop: 20,
                marginHorizontal: 20,
            }}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={{
                        position: "absolute",
                        zIndex: 1,
                        padding: 10,
                        borderRadius: 10,
                    }} >
                    <Ionicons name="arrow-back" size={24} color={Colors[colorScheme ?? 'dark'].text} />
                </TouchableOpacity>
                <Text style={{
                    fontSize: responsiveFontSize(2.5),
                    textAlign: 'center',
                    flex: 1,
                    textAlignVertical: 'center',
                    color: Colors[colorScheme ?? 'dark'].text,
                    fontFamily: Outfit.Bold,
                }}>
                    Details
                </Text>
                <TouchableOpacity
                    disabled={callingFavorite}
                    onPress={stationData?.isFavorite ? handleUnFavoriteStation : handleFavoriteStation}
                    style={{
                        position: "absolute",
                        right: 0
                    }} >
                    {stationData?.isFavorite ?
                        (<AntDesign name="heart" size={22} color="red" />)
                        : (<Fontisto name={"heart-alt"} size={20} color={Colors[colorScheme ?? 'dark'].text} />)
                    }
                </TouchableOpacity>
            </View>

            <Text
                numberOfLines={2}
                style={{
                    fontSize: responsiveFontSize(4),
                    color: Colors[colorScheme ?? 'dark'].text,
                    fontFamily: Outfit.SemiBold,
                    marginBottom: 10,
                    paddingHorizontal: 20,

                }}>{stationData?.chargerLocation}</Text>

            <View style={{
                flexDirection: 'row',
                marginBottom: 20,
                paddingHorizontal: 20,

            }}>
                <View style={{
                    backgroundColor: '#A8D5E2',
                    paddingHorizontal: 10,
                    paddingVertical: 10,
                    borderRadius: 20,
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginRight: 10
                }}>
                    <Ionicons name="time-outline" size={16} color="black" />
                    <Text style={{
                        marginLeft: 5,
                        fontFamily: Outfit.SemiBold,
                        color: "#11181C"
                    }}>Open Now – 24 Hours</Text>
                </View>

                <View style={{
                    backgroundColor: '#FFF6A9',
                    paddingHorizontal: 10,
                    paddingVertical: 10,
                    borderRadius: 20,
                    flexDirection: 'row',
                    alignItems: 'center'
                }}>
                    <Ionicons name="star" size={16} color="black" />
                    <Text style={{
                        marginLeft: 5,
                        fontFamily: Outfit.SemiBold,
                        color: "#11181C"
                    }}>{stationData?.averageRating} / 5 Rating</Text>
                </View>
            </View>

            <View style={{
                backgroundColor: "#b9d8e0ff",
                height: 1,
                width: "85%",
                borderRadius: 10,
                alignSelf: 'center'
            }} />
            <Text style={{
                fontSize: 15,
                color: Colors[colorScheme ?? 'dark'].text,
                fontFamily: Outfit.Medium,
                paddingVertical: 15,
                paddingHorizontal: 20,

            }}>
                Charge your EV quickly and reliably at the EVGo Supercharging Station, located in the heart of the city.
            </Text>
            {stationData && (
                <Tab.Navigator
                    initialRouteName='Charger'
                    style={{
                        paddingBottom: inset.bottom + 5
                    }}
                >
                    <Tab.Screen
                        name="Charger"
                        options={{
                            tabBarInactiveTintColor: "#777",
                            tabBarActiveTintColor: Colors[colorScheme ?? 'dark'].tint,
                            tabBarIndicatorStyle: {
                                backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                            },
                            tabBarStyle: {
                                backgroundColor: Colors[colorScheme ?? 'dark'].background,
                            },
                        }}
                    >
                        {() => <ChargerTopTab
                            connectors={stationData}
                            isLive={sessionData?.isLive}
                            checkingSession={checkingSession}
                            onRecallSession={GetChargingSession}
                        />}
                    </Tab.Screen>
                    <Tab.Screen
                        name="Details"
                        options={{
                            tabBarInactiveTintColor: "#777",
                            tabBarActiveTintColor: Colors[colorScheme ?? 'dark'].tint,
                            tabBarIndicatorStyle: {
                                backgroundColor: Colors[colorScheme ?? 'dark'].tint
                            },
                            tabBarStyle: {
                                backgroundColor: Colors[colorScheme ?? 'dark'].background
                            },
                        }}
                    >
                        {() => <DetailsTopTab
                            longitude={stationData?.locationLongitude}
                            latitude={stationData?.locationLatitude}
                            amenities={stationData?.amenities}
                            pricePerUnit={stationData?.pricePerUnit}
                            chargerLocation={stationData?.chargerLocation}
                        />}
                    </Tab.Screen>
                    <Tab.Screen
                        name="Review"
                        options={{
                            tabBarInactiveTintColor: "#777",
                            tabBarActiveTintColor: Colors[colorScheme ?? 'dark'].tint,
                            tabBarIndicatorStyle: {
                                backgroundColor: Colors[colorScheme ?? 'dark'].tint
                            },
                            tabBarStyle: {
                                backgroundColor: Colors[colorScheme ?? 'dark'].background
                            },
                        }}
                    >
                        {() => <ReviewTopTab
                            reviews={stationData?.recentReviews}
                            chargerId={String(stationData?.chargerId)}
                        />}
                    </Tab.Screen>
                </Tab.Navigator>
            )}
        </View>
    )
}

export default SingleStationDetails