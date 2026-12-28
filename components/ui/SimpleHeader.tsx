import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import React, { ReactElement } from 'react'
import { Text, TouchableOpacity, useColorScheme, View } from 'react-native'

const SimpleHeader = ({ name, rightSideChild, onBackPress }: { name: string, rightSideChild?: ReactElement, onBackPress?: () => void }) => {
    const colorScheme = useColorScheme()
    return (
        <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 20,
            paddingVertical: 12,
        }}>
            <TouchableOpacity
                onPress={() => onBackPress ? onBackPress() : router.back()}
                style={{
                    borderRadius: 22,
                    width: 44,
                    height: 44,
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderWidth: .5,
                    borderColor: Colors[colorScheme ?? 'dark'].tint,
                    position: "absolute",
                    left: 15
                }}>
                <Image source={require("@/assets/images/SVG/arrow-left.svg")} style={{
                    height: "60%",
                    width: "60%",
                    transform: [{
                        rotate: '180deg'
                    }],
                }} />
            </TouchableOpacity>

            <Text style={{
                fontSize: 20,
                fontWeight: '600',
                color: Colors[colorScheme ?? 'dark'].text,
                fontFamily: Outfit.Bold
            }}>{name}</Text>

            {rightSideChild}
        </View>
    )
}

export default SimpleHeader