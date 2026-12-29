import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from '@/API/API'
import { useHandleError } from '@/components/CommonFunctions/useHandleError'
import SimpleHeader from '@/components/ui/SimpleHeader'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import useUserStore from '@/store/auth.store'
import axios from 'axios'
import { ImageBackground } from 'expo-image'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { responsiveFontSize } from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const AddMoney = () => {
    const colorScheme = useColorScheme()
    const inset = useSafeAreaInsets()
    const { user } = useUserStore()
    const params = useLocalSearchParams<{ amount?: string; fromScreen?: string }>()

    const [amount, setAmount] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const predefinedAmounts = ['100', '200', '500', '1000']

    useEffect(() => {
        if (params.amount) {
            setAmount(params.amount)
        }
    }, [params.amount])

    const handleAddMoney = async () => {
        if (!user) return
        const config = {
            url: AllAPI.CreatePayment.url.replace(":amount", amount).replace(":userID", user?.userId),
            method: AllAPI.CreatePayment.method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            }
        }

        try {
            setIsLoading(true)
            const { data: response } = await axios.request(config)
            if (response) {
                console.log("res");
                if (params?.fromScreen === "estimatedCost") {
                    router.replace({
                        pathname: "/(app)/(stack)/(settings)/razorpayCheckout",
                        params: {
                            amount: response?.amount,
                            orderId: response?.orderId,
                            key: response?.key,
                            fromScreen: params.fromScreen
                        }
                    })
                } else {
                    router.push({
                        pathname: "/(app)/(stack)/(settings)/razorpayCheckout",
                        params: {
                            amount: response?.amount,
                            orderId: response?.orderId,
                            key: response?.key,
                            fromScreen: params.fromScreen
                        }
                    })
                }
            }
        } catch (error) {
            const err = useHandleError(error)
            console.log(error)
        }
        finally {
            setIsLoading(false)
        }

    }


    return (
        <ImageBackground
            source={colorScheme === 'dark' ? undefined : require("@/assets/images/SVG/endless-constellation.svg")}
            contentFit='cover'
            style={{ flex: 1, backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground, paddingTop: inset.top }}>
            <SimpleHeader name='Add Money' />
            <View
                style={{
                    borderRadius: 16,
                    width: '100%',
                    padding: 20,
                }}
            >
                {/* Header */}
                <Text
                    style={{
                        color: Colors[colorScheme ?? 'dark'].text,
                        fontSize: responsiveFontSize(4),
                        fontFamily: Outfit.SemiBold,
                    }}
                >
                    Add Money
                </Text>

                <Text
                    style={{
                        color: Colors[colorScheme ?? 'dark'].text,
                        fontSize: responsiveFontSize(2),
                        fontFamily: Outfit.Regular,
                        marginBottom: 20,
                    }}
                >
                    Available Balance ₹ {user?.balance}
                </Text>

                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        borderRadius: 8,
                        paddingHorizontal: 15,
                        marginBottom: 20,
                        borderWidth: 1,
                        borderColor: Colors[colorScheme ?? 'dark'].text,
                        paddingVertical: 5,
                        marginTop: 20,
                        backgroundColor: Colors[colorScheme ?? 'dark'].background,
                    }}
                >
                    <Text style={{
                        color: Colors[colorScheme ?? 'dark'].text,
                        fontSize: 18,
                        marginRight: 6,
                        fontFamily: Outfit.SemiBold,
                    }}>₹</Text>
                    <TextInput
                        autoFocus={true}
                        placeholder="Amount"
                        placeholderTextColor="#777"
                        keyboardType="numeric"
                        value={amount}
                        onChangeText={setAmount}
                        style={{
                            flex: 1,
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontSize: 18,
                            fontFamily: Outfit.Regular,
                        }}
                    />
                </View>

                <View
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        gap: 10,
                        marginBottom: 20,
                    }}
                >
                    {predefinedAmounts.map((preset) => {
                        const isSelected = amount === preset
                        return (
                            <TouchableOpacity
                                key={preset}
                                onPress={() => setAmount(preset)}
                                style={{
                                    flex: 1,
                                    paddingVertical: 10,
                                    borderRadius: 8,
                                    borderWidth: 1.5,
                                    borderColor: Colors[colorScheme ?? 'dark'].tint,
                                    backgroundColor: isSelected
                                        ? Colors[colorScheme ?? 'dark'].tint
                                        : Colors[colorScheme ?? 'dark'].background,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Text
                                    style={{
                                        fontFamily: Outfit.SemiBold,
                                        fontSize: 15,
                                        color: isSelected
                                            ? Colors[colorScheme ?? 'dark'].background
                                            : Colors[colorScheme ?? 'dark'].tint,
                                    }}
                                >
                                    ₹{preset}
                                </Text>
                            </TouchableOpacity>
                        )
                    })}
                </View>

                <TouchableOpacity
                    style={{
                        backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                        paddingVertical: 20,
                        borderRadius: 8,
                        alignItems: 'center',
                    }}
                    onPress={handleAddMoney}
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color="white" />
                    ) : (
                        <Text
                            style={{
                                color: "#fff",
                                fontSize: 16,
                                fontWeight: '600',
                            }}
                        >
                            Proceed to Add Money
                        </Text>
                    )}
                </TouchableOpacity>
            </View>
        </ImageBackground>
    )
}

export default AddMoney