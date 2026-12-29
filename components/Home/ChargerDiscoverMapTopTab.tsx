import { useColorScheme } from '@/hooks/use-color-scheme';
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { Entypo, MaterialIcons } from '@expo/vector-icons'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import React from 'react'
import { FlatList, Text, TouchableOpacity, View } from 'react-native'
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'

const ChargerDiscoverMapTopTab = () => {
    const colorScheme = useColorScheme()

    const listItem = () => {
        return (
            <TouchableOpacity
                activeOpacity={.92}
                onPress={() => router.push("/(app)/(stack)/(home)/singleStationDetails")}
                style={{
                    backgroundColor: '#fff',
                    borderRadius: 15,
                    padding: 20,
                    shadowColor: '#000',
                    shadowOpacity: 0.1,
                    shadowOffset: { width: 0, height: 2 },
                    shadowRadius: 4,
                    elevation: 3,
                    marginBottom: 10
                }}
            >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 20 }}>
                    <Text style={{ fontSize: 18, fontFamily: Outfit.Bold }}>Electrify America</Text>
                    <View
                        style={{
                            backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                            borderRadius: 20,
                        }}>
                        <Text style={{ color: 'white', fontFamily: Outfit.SemiBold, fontSize: 13 }}>2/5 Available</Text>
                    </View>
                </View>

                <View style={{ height: 2, backgroundColor: '#eee', marginVertical: 15 }} />

                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                    <Entypo name="location-pin" size={20} color="black" />
                    <Text style={{ marginLeft: 5, fontSize: 16, fontFamily: Outfit.Medium }}>Times Square, New York</Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MaterialIcons name="bolt" size={20} color="#facc15" />
                    <Text style={{ marginLeft: 5, fontSize: 16, fontFamily: Outfit.Medium }}>Up to 150kw</Text>
                </View>
            </TouchableOpacity>
        )
    }
    return (
        <View style={{
            flex: 1,
            width: "100%",
            position: "relative",
            justifyContent: "flex-end",
            alignItems: "flex-end",
            backgroundColor: Colors[colorScheme ?? 'dark'].background,
        }} >
            <Image source={require('@/assets/images/map.png')}
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                }}
                contentFit='cover'
            />
            <View style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                marginBottom: responsiveHeight(10),
            }} >
                <FlatList
                    contentContainerStyle={{
                        paddingLeft: responsiveWidth(8),
                        paddingRight: responsiveWidth(5),
                    }}
                    ItemSeparatorComponent={() => <View style={{ width: responsiveWidth(5) }} />}

                    data={[1, 2, 3]}
                    renderItem={listItem}
                    keyExtractor={(item, index) => `${index}`}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                />
            </View>
        </View>

    )
}

export default ChargerDiscoverMapTopTab