import { useColorScheme } from '@/hooks/use-color-scheme';
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
// import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import React from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

// const Tab = createMaterialTopTabNavigator();

const ChargerMapAndList = () => {
    const inset = useSafeAreaInsets()
    const colorScheme = useColorScheme()

    return (
        <View style={{ flex: 1, backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground, paddingTop: inset.top }}>

            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 20,
                paddingVertical: 12,
            }}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={{
                        borderRadius: 22,
                        width: 44,
                        height: 44,
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderWidth: .5,
                        borderColor: Colors[colorScheme ?? 'dark'].tint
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
                }}>Charger Discovery</Text>

                <TouchableOpacity
                    onPress={() => router.push("/")}
                    style={{
                        borderRadius: 22,
                        borderWidth: .5,
                        borderColor: Colors[colorScheme ?? 'dark'].tint,
                        width: 44,
                        height: 44,
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}>
                    <Image source={require('@/assets/images/SVG/searchIcon.svg')}
                        style={{
                            height: "55%",
                            width: "55%",
                        }} />
                </TouchableOpacity>
            </View>
            {/* <Tab.Navigator
                screenOptions={{
                    tabBarScrollEnabled: false,
                    tabBarStyle: {
                        backgroundColor: '#fff',
                        borderRadius: 25,
                        margin: responsiveWidth(5),
                        overflow: 'hidden',
                        height: 50,
                    },
                    tabBarIndicatorStyle: {
                        backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                        height: '100%',
                        borderRadius: 25,
                    },
                    tabBarItemStyle: {
                        width: responsiveWidth(45),
                    },
                    tabBarLabelStyle: {
                        textTransform: 'none',
                        fontWeight: '600',
                        color: '#000',
                    },
                }}
            >
                <Tab.Screen
                    name="Map"
                    component={ChargerDiscoverMapTopTab}
                    options={{
                        tabBarLabel: ({ focused }) => (
                            <Text
                                style={{
                                    color: focused ? '#fff' : '#888',
                                    fontWeight: '600',
                                }}
                            >
                                Map
                            </Text>
                        ),
                    }}
                />
                <Tab.Screen
                    name="ListView"
                    component={ChargerDiscoverListTopTab}
                    options={{
                        tabBarLabel: ({ focused }) => (
                            <Text
                                style={{
                                    color: focused ? '#fff' : '#888',
                                    fontWeight: '600',
                                }}
                            >
                                List View
                            </Text>
                        ),
                    }}
                />
            </Tab.Navigator> */}
        </View>
    )
}

export default ChargerMapAndList