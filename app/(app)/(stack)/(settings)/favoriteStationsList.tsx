import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from '@/API/API';
import { useHandleError } from '@/components/CommonFunctions/useHandleError';
import SimpleHeader from '@/components/ui/SimpleHeader';
import { Outfit } from '@/constants/outfit';
import { Colors } from '@/constants/theme';
import useUserStore from '@/store/auth.store';
import { FontAwesome5, FontAwesome6 } from '@expo/vector-icons';
import axios from 'axios';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from "react-native-simple-toast";

interface SingleStation {
    chargerId: number
    name: string
    location: string
    latitude: number
    longitude: number
    pricePerUnit: number
}

const FavoriteStationsList = () => {
    const colorScheme = useColorScheme();
    const inset = useSafeAreaInsets();
    const { user } = useUserStore()

    const [data, setData] = useState<SingleStation[] | null>(null)
    const [loading, setLoading] = useState(false)


    const GetFavoriteList = async () => {
        if (!user?.userId) return
        const config = {
            url: AllAPI.FavoriteStationList.url?.replace(":UserID", user?.userId),
            method: AllAPI.FavoriteStationList.method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        }
        setLoading(true)
        try {
            const { data: response } = await axios.request(config)
            if (response) {
                setData(response)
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

    useEffect(() => {
        GetFavoriteList()
    }, [])

    function ChargerCard({ item }: {
        item: SingleStation
    }) {
        return (
            <TouchableOpacity
                onPress={() => router.push({
                    pathname: "/(app)/(stack)/(home)/singleStationDetails",
                    params: {
                        stationID: item?.chargerId
                    }
                })}
                activeOpacity={0.8}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: Colors[colorScheme ?? "dark"].background,
                    borderRadius: 16,
                    padding: 12,
                    shadowColor: Colors[colorScheme ?? "dark"].text,
                    shadowOpacity: 0.08,
                    shadowRadius: 6,
                    elevation: 2,
                    marginVertical: 6,
                    marginHorizontal: 10,
                }}
            >
                <View style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5
                }} >
                    <View
                        style={{
                            width: 48,
                            height: 48,
                            borderRadius: 24,
                            backgroundColor: '#6a9d47',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <FontAwesome5 name="charging-station" size={22} color="#fff" />
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <FontAwesome5 name="plug" size={12} color={Colors[colorScheme ?? "dark"].text} />
                        <Text style={{
                            fontSize: 12,
                            color: Colors[colorScheme ?? "dark"].text,
                            marginLeft: 3,
                            fontFamily: Outfit.SemiBold
                        }}>
                            AC
                        </Text>
                    </View>
                </View>

                <View style={{ flex: 1, marginLeft: 12 }}>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            marginBottom: 4,
                        }}
                    >
                        <Text
                            style={{
                                backgroundColor: '#E9FAF0',
                                color: '#6a9d47',
                                fontSize: 12,
                                fontFamily: Outfit.SemiBold,
                                paddingHorizontal: 10,
                                paddingVertical: 3,
                                borderRadius: 12,
                                overflow: 'hidden',
                            }}
                        >{item?.name}</Text>
                    </View>

                    <Text
                        style={{
                            fontSize: 16,
                            fontWeight: '600',
                            color: Colors[colorScheme ?? "dark"].text,
                            marginBottom: 6,
                            fontFamily: Outfit.Bold
                        }}
                    >{item?.location}</Text>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 5
                            }}
                        >
                            <FontAwesome6 name="location-dot" size={12} color={Colors[colorScheme ?? "dark"].text} />
                            <Text style={{
                                fontSize: 12,
                                color: Colors[colorScheme ?? "dark"].text,
                                fontFamily: Outfit.Medium
                            }}>
                                {item?.location}
                            </Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
    return (
        <FlatList
            contentContainerStyle={{
                flexGrow: 1,
                paddingTop: inset.top,
                paddingHorizontal: 10,
                width: responsiveWidth(100),
                backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground
            }}
            ListHeaderComponent={() => {
                return (
                    <SimpleHeader name='Favorite Stations' />
                )
            }}
            data={data}
            keyExtractor={(item, index) => index.toString()}
            renderItem={ChargerCard}
            ListEmptyComponent={() => (
                <View>
                    <View style={{
                        height: responsiveHeight(20),
                        width: responsiveWidth(80),
                        marginTop: responsiveHeight(10),
                        marginHorizontal: "auto"
                    }} >
                        <Image
                            source={require("@/assets/images/emptyList.png")}
                            style={{
                                height: "100%",
                            }}
                            contentFit='contain'
                        />
                    </View>
                    <Text style={{
                        fontFamily: Outfit.Bold,
                        fontSize: responsiveFontSize(2.8),
                        color: "#1A3C6E",
                        textAlign: "center",
                        marginTop: 15
                    }} >No Favorite Stations</Text>
                    <Text style={{
                        fontFamily: Outfit.Light,
                        fontSize: responsiveFontSize(1.9),
                        paddingHorizontal: 20,
                        textAlign: "center",
                        marginTop: 5,
                        color: Colors[colorScheme ?? "dark"].text,
                    }} >Your list is empty right now. No favorite stations found.</Text>
                </View>
            )}
        />
    )
}

export default FavoriteStationsList