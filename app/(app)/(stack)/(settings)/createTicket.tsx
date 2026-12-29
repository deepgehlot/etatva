import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from '@/API/API'
import { useHandleError } from '@/components/CommonFunctions/useHandleError'
import SimpleHeader from '@/components/ui/SimpleHeader'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import useUserStore from '@/store/auth.store'
import axios from 'axios'
import React, { useState } from 'react'
import Toast from "react-native-simple-toast"

import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native'
import {
    responsiveFontSize,
    responsiveHeight,
    responsiveWidth
} from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const CreateTicket = () => {
    const insets = useSafeAreaInsets()
    const colorScheme = useColorScheme()
    const { user } = useUserStore()


    const [heading, setHeading] = useState('')
    const [message, setMessage] = useState('')
    const [chargeBoxId, setChargeBoxId] = useState('')
    const [loading, setLoading] = useState(false)
    const [selectedProblemType, setSelectedProblemType] = useState<string>('SOFTWARE')
    const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW')

    const priorityOptions: Array<'LOW' | 'MEDIUM' | 'HIGH'> = ['LOW', 'MEDIUM', 'HIGH']


    const CreateTicket = async () => {
        if (!user?.userId) return
        if (!heading.length || !message.length) {
            Toast.show("Please add title and description", Toast.LONG)
            return
        }
        const config = {
            url: AllAPI.CreateTicket.url,
            method: AllAPI.CreateTicket.method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            data: {
                userId: user?.userId,
                title: heading,
                description: message,
                category: selectedProblemType,
                priority: "LOW",
                chargeBoxId: chargeBoxId
            }
        }
        setLoading(true)
        try {
            const { data: response } = await axios.request(config)
            console.log({ response })
            Toast.show("Ticket Submitted", Toast.LONG)

        } catch (error) {
            const err = useHandleError(error)
            Toast.show(err, Toast.LONG)
            console.log(err)
        }
        finally {
            setLoading(false)
        }
    }


    return (
        <View
            style={{
                flex: 1,
                backgroundColor: Colors[colorScheme ?? 'dark'].background,
                paddingTop: insets.top,
            }}
        >
            <SimpleHeader name="Create Ticket" />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{
                    flex: 1,
                    backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                }}
            >
                <ScrollView
                    contentContainerStyle={{
                        paddingHorizontal: responsiveWidth(5),
                        paddingVertical: responsiveHeight(3),
                        backgroundColor: Colors[colorScheme ?? 'dark'].background,
                        marginHorizontal: responsiveWidth(3),
                        marginTop: responsiveHeight(2),
                        borderRadius: 10,
                        shadowColor: '#000',
                        elevation: 3
                    }}
                    keyboardShouldPersistTaps="handled">

                    <Text
                        style={{
                            fontSize: responsiveFontSize(1.8),
                            color: Colors[colorScheme ?? 'dark'].text,
                            marginBottom: responsiveHeight(0.5),
                            fontFamily: Outfit.Regular
                        }}>Please describe your issue or request below.</Text>
                    <TextInput
                        placeholder="Enter Ticket Title"
                        placeholderTextColor={Colors[colorScheme ?? 'dark'].text + '80'}
                        value={heading}
                        onChangeText={setHeading}
                        style={{
                            width: '100%',
                            height: responsiveHeight(6),
                            borderWidth: 1,
                            borderColor: Colors[colorScheme ?? 'dark'].tint,
                            borderRadius: 10,
                            paddingHorizontal: responsiveWidth(4),
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontSize: responsiveFontSize(2),
                            marginBottom: responsiveHeight(2),
                            fontFamily: Outfit.Regular
                        }}
                    />

                    <TextInput
                        placeholder="Enter your message..."
                        placeholderTextColor={Colors[colorScheme ?? 'dark'].text + '80'}
                        value={message}
                        onChangeText={setMessage}
                        style={{
                            width: '100%',
                            height: responsiveHeight(20),
                            borderWidth: 1,
                            borderColor: Colors[colorScheme ?? 'dark'].tint,
                            borderRadius: 10,
                            paddingHorizontal: responsiveWidth(4),
                            paddingVertical: responsiveHeight(2),
                            textAlignVertical: 'top',
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontSize: responsiveFontSize(2),
                            marginBottom: responsiveHeight(3),
                            fontFamily: Outfit.Regular
                        }}
                        multiline
                    />
                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            marginVertical: 10,
                        }}
                    >
                        {priorityOptions?.map((item) => {
                            const isActive = priority === item;
                            const activeColor = Colors[colorScheme ?? "dark"].icon;

                            return (
                                <TouchableOpacity
                                    key={item}
                                    onPress={() => setPriority(item)}
                                    style={{
                                        width: "30%",
                                        paddingVertical: 5,
                                        borderRadius: 8,
                                        justifyContent: "center",
                                        alignItems: "center",
                                        backgroundColor: isActive ? activeColor : Colors[colorScheme ?? 'dark'].background,
                                        borderWidth: 2,
                                        borderColor: isActive ? activeColor : Colors[colorScheme ?? 'dark'].icon,
                                    }}
                                >
                                    <Text
                                        style={{
                                            fontSize: responsiveFontSize(1.9),
                                            fontFamily: Outfit.SemiBold,
                                            color: isActive
                                                ? Colors[colorScheme ?? 'dark'].background
                                                : Colors[colorScheme ?? 'dark'].icon,
                                        }}
                                    >
                                        {item}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                    <View
                        style={{
                            flexDirection: "row",
                            flexWrap: "wrap",
                            justifyContent: "flex-start",
                            gap: 10,
                            paddingVertical: 10
                        }}
                    >
                        {SUPPORT_PROBLEMS?.map((item: string) => {
                            const isActive = selectedProblemType === item;
                            const activeColor = Colors[colorScheme ?? "dark"].icon;

                            return (
                                <TouchableOpacity
                                    activeOpacity={.8}
                                    key={item}
                                    onPress={() => setSelectedProblemType(item)}
                                    style={{
                                        width: "auto",
                                        paddingVertical: 5,
                                        borderRadius: 5,
                                        justifyContent: "center",
                                        alignItems: "center",
                                        paddingHorizontal: 5,
                                        backgroundColor: isActive ? activeColor : Colors[colorScheme ?? 'dark'].background,
                                        borderWidth: 2,
                                        borderColor: isActive ? activeColor : Colors[colorScheme ?? 'dark'].icon,
                                    }}
                                >
                                    <Text
                                        style={{
                                            fontSize: responsiveFontSize(1.3),
                                            fontFamily: Outfit.SemiBold,
                                            color: isActive
                                                ? Colors[colorScheme ?? 'dark'].background
                                                : Colors[colorScheme ?? 'dark'].icon,
                                        }}
                                    >
                                        {item}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                    <TouchableOpacity
                        onPress={() => CreateTicket()}
                        style={{
                            width: '100%',
                            height: responsiveHeight(6.5),
                            backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                            borderRadius: 10,
                            justifyContent: 'center',
                            alignItems: 'center',
                            marginTop: 50
                        }}>
                        {
                            loading ? (
                                <ActivityIndicator color={"white"} size={24} />
                            ) : (
                                <Text
                                    style={{
                                        color: Colors[colorScheme ?? 'dark'].background,
                                        fontSize: responsiveFontSize(2),
                                        fontFamily: Outfit.SemiBold
                                    }}
                                >
                                    Submit Ticket
                                </Text>
                            )
                        }
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    )
}

export default CreateTicket


const SUPPORT_PROBLEMS = [
    "HARDWARE",
    "SOFTWARE",
    "PAYMENT",
    "CHARGING_ISSUE",
    "NETWORK",
    "ACCOUNT",
    "OTHER",
];