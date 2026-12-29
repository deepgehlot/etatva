import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from '@/API/API'
import { useHandleError } from '@/components/CommonFunctions/useHandleError'
import SimpleHeader from '@/components/ui/SimpleHeader'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import useUserStore from '@/store/auth.store'
import { AntDesign, Ionicons } from '@expo/vector-icons'
import axios from 'axios'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect, useState } from 'react'
import {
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
import Toast from "react-native-simple-toast"


const AddReview = () => {
    const insets = useSafeAreaInsets()
    const colorScheme = useColorScheme()
    const { user } = useUserStore()
    const { chargerId } = useLocalSearchParams<{
        chargerId: string
    }>()


    const [message, setMessage] = useState('')
    const [rating, setRating] = useState(1)
    const [loading, setLoading] = useState(false)
    const [ratingEmoji, setRatingEmoji] = useState("")





    const handleSendReview = async () => {
        const config = {
            url: AllAPI.SendReview.url,
            method: AllAPI.SendReview.method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            data: {
                chargerBoxId: chargerId,
                userId: user?.userId,
                rating: rating,
                comment: message
            }
        }
        try {
            setLoading(true)
            const { data: response } = await axios.request(config)
            if (response) {
                setLoading(false)
                Toast.show("Review Sent Successfully", Toast.LONG)
                router.back()
            }
        }
        catch (error) {
            const errorMessage = useHandleError(error)
            Toast.show(errorMessage, Toast.LONG)
            setLoading(false)
            console.log(error)
        }
    }



    const renderStars = () => {
        const stars = []

        for (let i = 1; i <= 5; i++) {
            const full = i <= rating

            stars.push(
                <TouchableOpacity
                    key={i}
                    activeOpacity={0.7}
                    onPress={() => setRating(i)}
                    style={{ padding: responsiveWidth(1) }}
                >
                    {full ? (<AntDesign
                        name={'star'}
                        size={responsiveWidth(9)}
                        color={"#fcb322ff"}
                        style={{ marginRight: responsiveWidth(1) }}
                    />) : (
                        <Ionicons
                            name={"star-outline"}
                            size={responsiveWidth(9)}
                            color={"#fcb322ff"}
                            style={{ marginRight: responsiveWidth(1) }}
                        />
                    )}
                </TouchableOpacity>
            )
        }

        return (
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: responsiveHeight(2)
                }}
            >
                {stars}
                <Text
                    style={{
                        marginLeft: responsiveWidth(3),
                        color: Colors[colorScheme ?? 'dark'].text,
                        fontFamily: Outfit.Medium,
                        fontSize: responsiveFontSize(2)
                    }}
                >
                    {rating.toFixed(1)} / 5
                </Text>
            </View>
        )
    }

    const HandleReview = (rating: number) => {
        switch (rating) {
            case 1: setRatingEmoji("🥺");
                break
            case 2: setRatingEmoji("🙁")
                break
            case 3: setRatingEmoji("😐")
                break
            case 4: setRatingEmoji("🙂")
                break
            case 5: setRatingEmoji("😁")
                break
            default: setRatingEmoji("")
                break
        }
    }

    useEffect(() => {
        HandleReview(rating)
    }, [rating])
    return (
        <View
            style={{
                flex: 1,
                backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                paddingTop: insets.top,
            }}
        >
            <SimpleHeader name="Add Review" />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{
                    flex: 1,
                    backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                    paddingBottom: insets?.bottom
                }}
            >
                <ScrollView
                    contentContainerStyle={{
                        paddingHorizontal: responsiveWidth(5),
                        paddingVertical: responsiveHeight(2),
                        backgroundColor: Colors[colorScheme ?? 'dark'].background,
                        marginHorizontal: responsiveWidth(3),
                        marginTop: responsiveHeight(2),
                        borderRadius: 10,
                        shadowColor: '#000',
                        elevation: 3
                    }}
                    keyboardShouldPersistTaps="handled">

                    <Text style={{
                        color: Colors[colorScheme ?? 'dark'].text,
                        fontFamily: Outfit.SemiBold,
                        fontSize: responsiveFontSize(5),
                        textAlign: "center",
                    }} >{ratingEmoji}</Text>
                    <Text style={{
                        color: Colors[colorScheme ?? 'dark'].text,
                        fontFamily: Outfit.SemiBold,
                        fontSize: responsiveFontSize(1.7),
                    }} >
                        Rate this EV Station
                    </Text>
                    {renderStars()}

                    <Text style={{
                        color: Colors[colorScheme ?? 'dark'].text,
                        fontFamily: Outfit.SemiBold,
                        fontSize: responsiveFontSize(1.7),
                        marginBottom: responsiveHeight(1),
                    }} >
                        Give a Review
                    </Text>

                    <TextInput
                        placeholder="Write here"
                        placeholderTextColor={Colors[colorScheme ?? 'dark'].text + '80'}
                        value={message}
                        onChangeText={setMessage}
                        style={{
                            width: '100%',
                            height: responsiveHeight(20),
                            borderWidth: 1,
                            borderColor: Colors[colorScheme ?? 'dark'].icon + "30",
                            borderRadius: 5,
                            paddingHorizontal: responsiveWidth(4),
                            paddingVertical: responsiveHeight(1),
                            textAlignVertical: 'top',
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontSize: responsiveFontSize(1.8),
                            marginBottom: responsiveHeight(3),
                            fontFamily: Outfit.Regular
                        }}
                        multiline
                    />
                </ScrollView>
                <TouchableOpacity
                    onPress={handleSendReview}
                    disabled={loading}
                    activeOpacity={.8}
                    style={{
                        width: '90%',
                        height: responsiveHeight(6.5),
                        backgroundColor: message.length === 0 ? Colors[colorScheme ?? 'dark'].tint + "90" : Colors[colorScheme ?? 'dark'].tint,
                        borderRadius: 10,
                        justifyContent: 'center',
                        alignItems: 'center',
                        alignSelf: "center"
                    }}
                >
                    <Text
                        style={{
                            color: '#fff',
                            fontSize: responsiveFontSize(2),
                            fontFamily: Outfit.SemiBold
                        }}>
                        Submit Review
                    </Text>
                </TouchableOpacity>
            </KeyboardAvoidingView>
        </View>
    )
}

export default AddReview
