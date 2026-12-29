import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from '@/API/API';
import { useHandleError } from '@/components/CommonFunctions/useHandleError';
import { timeAgo } from '@/components/CommonFunctions/useTimeAgo';
import SimpleHeader from '@/components/ui/SimpleHeader';
import { Outfit } from '@/constants/outfit';
import { Colors } from '@/constants/theme';
import useUserStore from '@/store/auth.store';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from "react-native-simple-toast";

interface Notification {
    id: number
    title: string
    message: string
    type: string
    recipientType: string
    status: string
    channel: string
    isRead: boolean
    createdAt: string
}

const Notification = () => {
    const colorScheme = useColorScheme();
    const inset = useSafeAreaInsets();
    const { user } = useUserStore()

    const [data, setData] = useState<Notification[]>([])

    const GetAllNotifications = async () => {
        if (!user?.userId) return
        setData([])
        const config = {
            url: AllAPI.GetAllNotifications.url.replace(":USerID", user?.userId),
            method: AllAPI.GetAllNotifications.method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        }
        try {
            const { data: response } = await axios.request(config)
            setData(response)

        } catch (error) {
            const err = useHandleError(error)
            Toast.show(err, Toast.LONG)
            console.log(err)
        }
    }

    useFocusEffect(
        useCallback(() => {
            GetAllNotifications()
        }, [])
    )




    function NotificationCard({ notification }: { notification: Notification }) {
        const statusColor =
            notification?.type === "charging_start" ?
                Colors[colorScheme ?? "dark"].tint :
                notification?.type === "charging_stop" ?
                    Colors[colorScheme ?? "dark"].error :
                    "#d3c019ff"
        return (
            <TouchableOpacity
                activeOpacity={0.8}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: Colors[colorScheme ?? "dark"].background,
                    borderRadius: 10,
                    padding: 10,
                    shadowColor: Colors[colorScheme ?? "dark"].text,
                    shadowOpacity: 0.08,
                    shadowRadius: 6,
                    elevation: 2,
                    marginVertical: 6,
                    marginHorizontal: 6,
                    gap: 15,
                    position: "relative"
                }}>
                <View
                    style={{
                        width: 40,
                        height: 40,
                        borderRadius: 24,
                        backgroundColor: statusColor,
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                >
                    <Ionicons name="notifications" size={24} color="#fff" />
                </View>

                <View style={{
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    flex: 1
                }} >
                    <Text
                        numberOfLines={1}
                        style={{
                            fontSize: 16,
                            color: Colors[colorScheme ?? "dark"].text,
                            fontFamily: Outfit.SemiBold
                        }}
                    >{notification?.title}</Text>
                    <Text
                        numberOfLines={2}
                        style={{
                            fontSize: 14,
                            color: Colors[colorScheme ?? "dark"].text,
                            marginBottom: 6,
                            fontFamily: Outfit.Regular
                        }}
                    >{notification?.message}</Text>
                    <Text style={{
                        textAlign: "right",
                        alignSelf: "flex-end",
                        fontFamily: Outfit.SemiBold,
                        color: Colors[colorScheme ?? "dark"].tabIconSelected
                    }} >{timeAgo(notification?.createdAt)}</Text>
                </View>
            </TouchableOpacity>
        );
    }
    return (
        <View style={{
            paddingTop: inset.top,
            backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
            flex: 1,
        }} >
            <SimpleHeader name='Notifications' />
            <FlatList
                style={{
                    flex: 1
                }}
                contentContainerStyle={{
                    flexGrow: 1,
                    paddingHorizontal: 10,
                    paddingBottom: responsiveHeight(12),
                    width: responsiveWidth(100),
                    backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground
                }}
                data={data}
                keyExtractor={(item: Notification) => item?.id?.toString()}
                renderItem={({ item }: { item: Notification }) => <NotificationCard notification={item} />}
                ListEmptyComponent={() => (
                    <View>
                        <View style={{
                            height: responsiveHeight(20),
                            width: responsiveWidth(80),
                            marginTop: responsiveHeight(20),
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
                        }} >No Notifications</Text>
                        <Text style={{
                            fontFamily: Outfit.Light,
                            fontSize: responsiveFontSize(1.9),
                            paddingHorizontal: 20,
                            textAlign: "center",
                            marginTop: 5
                        }} >Your list is empty right now. No notifications found.</Text>
                    </View>
                )}
            />
        </View>
    )
}

export default Notification

