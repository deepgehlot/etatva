import { AllAPI, token } from '@/API/API'
import { useHandleError } from '@/components/CommonFunctions/useHandleError'
import { timeAgo } from '@/components/CommonFunctions/useTimeAgo'
import SimpleHeader from '@/components/ui/SimpleHeader'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import useUserStore from '@/store/auth.store'
import { Entypo, Feather } from '@expo/vector-icons'
import axios from 'axios'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { FlatList, Text, TouchableOpacity, useColorScheme, View } from 'react-native'
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Toast from "react-native-simple-toast"

interface TicketsData {
    ticketId: number
    userId: number
    title: string
    description: string
    category: string
    priority: string
    status: string
    createdAt: string
    chargeBoxId: string
    updatedAt: string
}

const AllTicket = () => {

    const inset = useSafeAreaInsets()
    const colorScheme = useColorScheme()
    const [loading, setLoading] = useState(false)
    const [data, setData] = useState<TicketsData[]>([])
    const { user } = useUserStore()

    const CreateTicket = async () => {
        if (!user?.userId) return
        const config = {
            url: AllAPI.GetAllTicket.url.replace(":UserID", user?.userId),
            method: AllAPI.GetAllTicket.method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        }
        setLoading(true)
        try {
            const { data: response } = await axios.request(config)
            setData(response)
        } catch (error) {
            const err = useHandleError(error)
            Toast.show(err, Toast.LONG)
            console.log(err)
        }
        finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        CreateTicket()
    }, [])

    const singleTicketItem = ({ item }: { item: TicketsData }) => {
        return (
            <TouchableOpacity
                onPress={() => router.push("/(app)/(stack)/(settings)/singleTicket")}
                style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 10,
                    paddingHorizontal: 16,
                    borderBottomWidth: 0.5,
                    borderBottomColor: "#ccc",
                    gap: 10
                }}
            >
                <View style={{
                    backgroundColor: "#eee",
                    alignItems: "center",
                    justifyContent: "center",
                    paddingHorizontal: 10,
                    aspectRatio: 1,
                    borderRadius: 50
                }} >
                    <Entypo name="user" size={30} color="#555" />
                </View>

                <View style={{ flex: 1 }}>
                    <Text
                        style={{
                            fontSize: 16,
                            fontFamily: Outfit.Medium,
                            color: Colors[colorScheme ?? 'dark'].text,
                        }}>Getting problem in {item?.category}</Text>
                    <Text
                        style={{
                            fontSize: 13,
                            color: "#666",
                            fontFamily: Outfit.Regular,
                        }}>{item?.description}</Text>
                </View>

                <Text
                    style={{
                        fontSize: 12,
                        color: Colors[colorScheme ?? 'dark'].text,
                        fontFamily: Outfit.Regular,
                        alignSelf: "flex-end"
                    }}>{timeAgo(item?.createdAt)}</Text>
            </TouchableOpacity>
        )
    }
    return (
        <View style={{ flex: 1, backgroundColor: Colors[colorScheme ?? 'dark'].background, paddingTop: inset.top }}>
            <SimpleHeader name="Ticket" rightSideChild={
                <TouchableOpacity
                    onPress={() => router.push("/(app)/(stack)/(settings)/createTicket")}
                    style={{
                        borderRadius: 22,
                        width: 44,
                        height: 44,
                        justifyContent: 'center',
                        alignItems: 'center',
                        position: "absolute",
                        backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                        right: 15
                    }}>
                    <Feather name="plus" size={24} color="white" />
                </TouchableOpacity>
            } />
            <FlatList
                data={data}
                renderItem={singleTicketItem}
                ListEmptyComponent={() => {
                    return (
                        !loading && (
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
                                }} >No Ticket Created Yet</Text>
                                <Text style={{
                                    fontFamily: Outfit.Light,
                                    fontSize: responsiveFontSize(1.9),
                                    paddingHorizontal: 20,
                                    textAlign: "center",
                                    marginTop: 5
                                }} >Your list is empty right now. No ticket has been created yet. Once you create a ticket, it’ll appear here</Text>
                                <TouchableOpacity
                                    onPress={() => router.push("/(app)/(stack)/(settings)/createTicket")}
                                    style={{
                                        backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                                        borderRadius: 5,
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        paddingHorizontal: 15,
                                        marginVertical: 15,
                                        paddingVertical: 10,
                                        alignSelf: "center"
                                    }}>
                                    <Text style={{
                                        color: Colors[colorScheme ?? "dark"].background,
                                        fontFamily: Outfit.SemiBold,
                                        fontSize: 18,
                                        marginRight: 8
                                    }}>
                                        Create Ticket
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        )
                    )
                }}
                keyExtractor={(item) => item?.ticketId?.toString()}
                showsVerticalScrollIndicator={false}
            />
        </View>
    )
}

export default AllTicket