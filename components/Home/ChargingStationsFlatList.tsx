import { useColorScheme } from '@/hooks/use-color-scheme';
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { MapMarkerInterface } from '@/types/markersInMap'
import { Entypo, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons'
import { router } from 'expo-router'
import React, { forwardRef, useRef } from 'react'
import {
    Dimensions,
    FlatList,
    Text,
    TouchableOpacity,
    View,
    ViewToken
} from 'react-native'
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const { width: SCREEN_WIDTH } = Dimensions.get('window')

const ChargingStationsFlatList = forwardRef<FlatList, { data: MapMarkerInterface[] | null, visibleIndex: (index: number) => void }>(({ data, visibleIndex }, ref) => {
    const colorScheme = useColorScheme()

    const CARD_WIDTH = responsiveWidth(85)
    const insets = useSafeAreaInsets()
    const SPACING = responsiveWidth(3)

    const getItemLayout = (data: any, index: number) => ({
        length: CARD_WIDTH + SPACING,
        offset: (CARD_WIDTH + SPACING) * index,
        index,
    })


    const viewabilityConfig = useRef({
        itemVisiblePercentThreshold: 70,
    }).current

    const onViewableItemsChanged = useRef(
        ({ viewableItems }: { viewableItems: ViewToken[] }) => {
            if (viewableItems.length > 0) {
                const visibleItem = viewableItems[0].index
                visibleIndex(visibleItem || 0)
            }
        }
    ).current

    const renderItem = ({ item }: { item: MapMarkerInterface }) => (
        <TouchableOpacity
            activeOpacity={0.92}
            onPress={() => router.push({
                pathname: "/(app)/(stack)/(home)/singleStationDetails",
                params: {
                    stationID: item?.chargerId
                }
            })}
            style={{
                backgroundColor: Colors[colorScheme ?? 'dark'].background,
                borderRadius: 15,
                padding: 20,
                shadowColor: '#000',
                shadowOpacity: 0.1,
                shadowOffset: { width: 0, height: 2 },
                shadowRadius: 4,
                elevation: 3,
                width: CARD_WIDTH,
                marginBottom: responsiveHeight(2)
            }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <Text
                    numberOfLines={1}
                    style={{
                        flex: 1,
                        fontSize: 18,
                        fontFamily: Outfit.Bold,
                        color: Colors[colorScheme ?? 'dark'].text,
                    }}
                >
                    {item?.name}
                </Text>
                <View
                    style={{
                        backgroundColor: item?.isAvailable ? Colors[colorScheme ?? 'dark'].tint : Colors[colorScheme ?? 'dark'].error,
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        borderRadius: 20,
                        flexShrink: 0,
                    }}>
                    <Text style={{ color: 'white', fontFamily: Outfit.SemiBold, fontSize: 12 }}>{item?.isAvailable ? "AVAILABLE" : "UNAVAILABLE"}</Text>
                </View>
            </View>

            <View style={{ height: 2, backgroundColor: colorScheme === 'dark' ? '#2D323B' : '#eee', marginVertical: 15 }} />

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Entypo name="location-pin" size={20} color={Colors[colorScheme ?? 'dark'].text} />
                <Text style={{ marginLeft: 5, fontSize: 16, fontFamily: Outfit.Medium, color: Colors[colorScheme ?? 'dark'].text }}>{item?.location}</Text>
            </View>

            {/* <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialIcons name="bolt" size={20} color="#facc15" />
                <Text style={{ marginLeft: 5, fontSize: 16, fontFamily: Outfit.Medium }}>Up to {item?.price_per_unit}kw</Text>
            </View> */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialIcons name="currency-rupee" size={20} color="#6a9d47" />
                <Text style={{ marginLeft: 5, fontSize: 16, fontFamily: Outfit.Medium, color: Colors[colorScheme ?? 'dark'].text }}>Per unit ₹{item?.pricePerUnit}</Text>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialCommunityIcons name="map-marker-distance" size={20} color="#facc15" />
                <Text style={{ marginLeft: 5, fontSize: 16, fontFamily: Outfit.Medium, color: Colors[colorScheme ?? 'dark'].text }}>Distance {item?.distanceKm?.toFixed(2)}km</Text>
            </View>
        </TouchableOpacity>
    )

    return (
        <View
            style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                marginBottom: responsiveHeight(9) + insets.bottom / 1.2,
            }}
        >
            <FlatList
                ref={ref}
                data={data || []}
                renderItem={renderItem}
                keyExtractor={(_, index) => `${index}`}
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={CARD_WIDTH + SPACING}
                decelerationRate="fast"
                snapToAlignment="start"
                disableIntervalMomentum={true}
                pagingEnabled={false}
                contentContainerStyle={{
                    paddingHorizontal: (SCREEN_WIDTH - CARD_WIDTH) / 2,
                }}
                ItemSeparatorComponent={() => <View style={{ width: SPACING }} />}
                viewabilityConfig={viewabilityConfig}
                onViewableItemsChanged={onViewableItemsChanged}
                getItemLayout={getItemLayout}
                ListEmptyComponent={() => (
                    <View style={{
                        width: CARD_WIDTH,
                        backgroundColor: Colors[colorScheme ?? 'dark'].background,
                        borderRadius: 15,
                        paddingHorizontal: 25,
                        paddingVertical: 10,
                        marginVertical: 10,
                        justifyContent: 'center',
                        alignItems: 'center',
                        elevation: 3,
                    }}>
                        <MaterialCommunityIcons
                            name="ev-station"
                            size={50}
                            color={Colors[colorScheme ?? 'dark'].tint}
                        />
                        <Text style={{
                            fontFamily: Outfit.Bold,
                            fontSize: 18,
                            marginTop: 5,
                            color: Colors[colorScheme ?? "dark"].text,
                            textAlign: "center"
                        }}>
                            No Stations Found
                        </Text>
                        <Text style={{
                            fontFamily: Outfit.Regular,
                            fontSize: 14,
                            color: Colors[colorScheme ?? "dark"].text,
                            textAlign: "center",
                            opacity: 0.6
                        }}>
                            Try adjusting your filters or search in a different area.
                        </Text>
                    </View>
                )}
            />
        </View>
    )
})

export default ChargingStationsFlatList
