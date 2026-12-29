import { useColorScheme } from '@/hooks/use-color-scheme';
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import React, { ReactElement } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'

const SimpleHeader = ({ name, rightSideChild, onBackPress }: { name: string, rightSideChild?: ReactElement, onBackPress?: () => void }) => {
    const colorScheme = useColorScheme()
    return (
        <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 15,
            paddingVertical: 12,
            gap: 8,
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
                }}>
                <Image source={require("@/assets/images/SVG/arrow-left.svg")} style={{
                    height: "60%",
                    width: "60%",
                    tintColor: Colors[colorScheme ?? 'dark'].text,
                    transform: [{
                        rotate: '180deg'
                    }],
                }} />
            </TouchableOpacity>

            <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{
                    flex: 1,
                    textAlign: 'center',
                    fontSize: 20,
                    fontWeight: '600',
                    color: Colors[colorScheme ?? 'dark'].text,
                    fontFamily: Outfit.Bold
                }}
            >
                {name}
            </Text>

            {rightSideChild ?? <View style={{ width: 44 }} />}
        </View>
    )
}

export default SimpleHeader