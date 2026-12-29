import { useColorScheme } from '@/hooks/use-color-scheme';
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { Image, ImageBackground } from 'expo-image'
import { LinearGradient } from "expo-linear-gradient"
import React from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const SliderFour = ({ onNext }: { onNext: () => void }) => {
    const colorScheme = useColorScheme()
    const inset = useSafeAreaInsets()
    return (
        <ImageBackground
            source={require("@/assets/images/sliderFour.png")}
            style={{
                flex: 1,
                justifyContent: 'flex-end',
                alignItems: 'center',
                paddingTop: inset.top,
                backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                position: "relative",
                width: responsiveWidth(100),
                paddingBottom: responsiveHeight(10)
            }}>
            <LinearGradient
                colors={["rgba(0, 0, 0, 0.74)", "#03663960", "rgba(0, 0, 0, 0.88)"]}
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                }}
            />
            <View style={{
                width: "100%",
                paddingTop: 40,
                position: "relative",
                paddingHorizontal: 30,
            }}>
                <Text style={{
                    fontSize: 60,
                    color: Colors[colorScheme ?? 'dark'].background,
                    fontFamily: Outfit.Regular,
                    marginTop: -10
                }} >Navigate</Text>
                <Text style={{
                    fontSize: 60,
                    color: Colors[colorScheme ?? 'dark'].background,
                    fontFamily: Outfit.Regular,
                    marginTop: -10
                }} >Your Electric</Text>
                <Text style={{
                    fontSize: 60,
                    color: Colors[colorScheme ?? 'dark'].background,
                    fontFamily: Outfit.Regular,
                    marginTop: -15
                }} >Journey</Text>
                <Text
                    style={{
                        fontSize: 17,
                        color: Colors[colorScheme ?? 'dark'].background,
                        fontFamily: Outfit.Medium,
                        marginBottom: responsiveHeight(2)
                    }} >Discover Nearby Charging Station with Our EV Station App!</Text>
                <Image source={require("@/assets/images/SVG/sliderSpark.svg")} style={{
                    height: 100,
                    width: 30,
                    position: "absolute",
                    right: 0,
                    top: 15,
                    bottom: 0
                }} contentFit='contain' />
                <TouchableOpacity
                    activeOpacity={.8}
                    onPress={onNext}
                    style={{
                        backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                        borderRadius: 20,
                        justifyContent: "center",
                        alignItems: "center",
                        paddingVertical: responsiveHeight(2),
                    }} >
                    <Text style={{
                        fontSize: 19,
                        color: Colors[colorScheme ?? 'dark'].background,
                        fontFamily: Outfit.Regular,
                    }}>Start Charging</Text>
                </TouchableOpacity>
            </View>
        </ImageBackground>
    )
}

export default SliderFour