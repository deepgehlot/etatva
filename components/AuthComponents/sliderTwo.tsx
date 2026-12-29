import { useColorScheme } from '@/hooks/use-color-scheme';
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { Image } from 'expo-image'
import React from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { responsiveWidth } from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const SliderTwo = ({ onNext }: { onNext: () => void }) => {
    const colorScheme = useColorScheme()
    const inset = useSafeAreaInsets()
    return (
        <View style={{
            flex: 1,
            justifyContent: 'flex-start',
            alignItems: 'center',
            paddingTop: inset.top,
            backgroundColor: Colors[colorScheme ?? 'dark'].tint,
            position: "relative",
            width: responsiveWidth(100)
        }} >
            <View style={{
                width: "100%",
                paddingTop: 40,
                position: "relative",
                paddingHorizontal: 30,

            }}>
                <Text style={{
                    fontSize: 50,
                    color: Colors[colorScheme ?? 'dark'].background,
                    fontFamily: Outfit.Regular,
                    lineHeight: 40
                }} >Start </Text>
                <Text
                    style={{
                        fontSize: 60,
                        color: Colors[colorScheme ?? 'dark'].background,
                        fontFamily: Outfit.ExtraBold,
                    }} >Charging</Text>
                <Text
                    style={{
                        fontSize: 17,
                        color: Colors[colorScheme ?? 'dark'].background,
                        fontFamily: Outfit.Medium,
                    }} >Explore local power, verify charger readiness, and navigate with total ease—lead the charge for nature and keep track of your charging progress with live data delivered to you.</Text>
                <Image source={require("@/assets/images/SVG/sliderSpark.svg")} style={{
                    height: 100,
                    width: 30,
                    position: "absolute",
                    right: 0,
                    top: 15,
                    bottom: 0
                }} contentFit='contain' />
            </View>
            <View style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                paddingHorizontal: 25,
                paddingVertical: 50
            }} >
                <View style={{
                    flexDirection: "row",
                    gap: 2
                }} >
                    <View style={{
                        backgroundColor: "#6a9d47",
                        width: 10,
                        height: 5,
                        borderRadius: 50
                    }} />
                    <View style={{
                        backgroundColor: "#A8D5E2",
                        width: 30,
                        height: 5,
                        borderRadius: 50
                    }} />

                    <View style={{
                        backgroundColor: "#6a9d47",
                        width: 10,
                        height: 5,
                        borderRadius: 50
                    }} />
                    <View style={{
                        backgroundColor: "#6a9d47",
                        width: 10,
                        height: 5,
                        borderRadius: 50
                    }} />
                </View>
                <TouchableOpacity
                    onPress={onNext}
                    style={{
                        backgroundColor: Colors[colorScheme ?? 'dark'].background,
                        aspectRatio: 1,
                        borderRadius: 50,
                        justifyContent: "center",
                        alignItems: "center",
                        padding: 10

                    }} >
                    <Image source={require("@/assets/images/SVG/arrow-left.svg")} style={{
                        height: 40,
                        width: 40,
                        tintColor: Colors[colorScheme ?? 'dark'].text,
                    }} />
                </TouchableOpacity>
            </View>
            <Image source={require("@/assets/images/sliderTwo.png")} style={{
                height: "40%",
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                marginBottom: inset.bottom
            }}
            />
        </View>
    )
}

export default SliderTwo