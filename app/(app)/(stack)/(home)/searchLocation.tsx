import { AllAPI, token } from '@/API/API';
import { useHandleError } from '@/components/CommonFunctions/useHandleError';
import SimpleHeader from '@/components/ui/SimpleHeader';
import { Outfit } from '@/constants/outfit';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { MapMarkerInterface } from '@/types/markersInMap';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useDebounce } from "@uidotdev/usehooks";
import axios from 'axios';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-simple-toast';

const SearchLocation = () => {
    const colorScheme = useColorScheme()
    const insets = useSafeAreaInsets()
    const currentColors = Colors[colorScheme ?? 'dark']
    const [searchQuery, setSearchQuery] = useState('')
    const debouncedSearchQuery = useDebounce(searchQuery, 500)

    const [data, setData] = useState<MapMarkerInterface[] | null>([])
    const [loading, setLoading] = useState(false)
    const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null)

    useEffect(() => {
        const loadLocation = async () => {
            try {
                let { status: permStatus } = await Location.getForegroundPermissionsAsync()
                if (permStatus !== 'granted') {
                    const req = await Location.requestForegroundPermissionsAsync()
                    permStatus = req.status
                }
                if (permStatus !== 'granted') return
                const lastKnown = await Location.getLastKnownPositionAsync()
                if (lastKnown?.coords) {
                    setCoords({ latitude: lastKnown.coords.latitude, longitude: lastKnown.coords.longitude })
                    return
                }
                const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
                setCoords({ latitude: current.coords.latitude, longitude: current.coords.longitude })
            } catch (err) {
                console.log('Search location fetch error:', err)
            }
        }
        loadLocation()
    }, [])

    // --- Filter State ---
    const [radiusKm, setRadiusKm] = useState(5)
    const [chargerType, setChargerType] = useState<string>('') // '' for BOTH, 'AC', 'DC'
    const [status, setStatus] = useState('') // '' for all, 'AVAILABLE'
    const [onlyFavorites, setOnlyFavorites] = useState(false)

    const GetChargersBySearch = async (query: string, radius: number, type: string, stat: string, fav: boolean) => {
        if (!query && !fav) {
            setData([])
            return
        }
        const queryParams: any = {
            text: query,
            radiusKm: radius,
        }

        if (coords) {
            queryParams.lat = coords.latitude;
            queryParams.lng = coords.longitude;
        }
        if (type) queryParams.chargerType = type;
        if (stat) queryParams.status = stat;
        if (fav) queryParams.onlyFavorites = true;

        const config = {
            url: AllAPI.GetChargersBySearchAndFilter.url,
            method: AllAPI.GetChargersBySearchAndFilter.method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            params: queryParams
        }
        try {
            setLoading(true)
            const { data: response } = await axios.request(config)
            if (response?.charger) {
                const validMarkerData = response?.charger?.filter((item: MapMarkerInterface) => item?.name)
                setData(validMarkerData)
            } else {
                setData([])
            }
            setLoading(false)
        }
        catch (error) {
            setLoading(false)
            const errorMessage = useHandleError(error)
            Toast.show(errorMessage, Toast.LONG)
            console.log(error)
        }
    }


    useEffect(() => {
        GetChargersBySearch(debouncedSearchQuery, radiusKm, chargerType, status, onlyFavorites)
    }, [debouncedSearchQuery, radiusKm, chargerType, status, onlyFavorites, coords])


    function ChargerCard({ item }: {
        item: MapMarkerInterface
    }) {
        return (
            <TouchableOpacity
                onPress={() => router.push({
                    pathname: "/(app)/(stack)/(home)/singleStationDetails",
                    params: {
                        stationID: item?.chargerId
                    }
                })}
                activeOpacity={0.8}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: Colors[colorScheme ?? "dark"].background,
                    borderRadius: 16,
                    padding: 12,
                    shadowColor: Colors[colorScheme ?? "dark"].text,
                    shadowOpacity: 0.08,
                    shadowRadius: 6,
                    elevation: 2,
                    marginBottom: 6,
                }}
            >
                <View style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2
                }} >
                    <View
                        style={{
                            width: 48,
                            height: 48,
                            borderRadius: 24,
                            backgroundColor: '#6a9d47',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <FontAwesome5 name="charging-station" size={22} color="#fff" />
                    </View>
                    <Text style={{ color: Colors[colorScheme ?? "dark"].text, fontFamily: Outfit.Bold, fontSize: responsiveFontSize(1.2) }}>
                        {item?.chargerType}
                    </Text>
                </View>

                <View style={{ flex: 1, marginLeft: 12 }}>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: 4,
                        }}
                    >
                        <Text
                            style={{
                                backgroundColor: '#E9FAF0',
                                color: '#6a9d47',
                                fontSize: 11,
                                fontFamily: Outfit.SemiBold,
                                paddingHorizontal: 10,
                                paddingVertical: 1,
                                borderRadius: 12,
                                overflow: 'hidden'
                            }}
                            numberOfLines={1}
                        >{item?.name}</Text>

                        <View style={{
                            backgroundColor: item?.isAvailable ? `${currentColors.tint}15` : '#FF4D4D15',
                            paddingHorizontal: 8,
                            paddingVertical: 2,
                            borderRadius: 6,
                            borderWidth: 0.5,
                            borderColor: item?.isAvailable ? currentColors.tint : '#FF4D4D'
                        }}>
                            <Text style={{
                                color: item?.isAvailable ? currentColors.tint : '#FF4D4D',
                                fontSize: 9,
                                fontFamily: Outfit.Bold,
                                textTransform: 'uppercase'
                            }}>
                                {item?.isAvailable ? "Available" : "Not Available"}
                            </Text>
                        </View>
                    </View>

                    <Text
                        style={{
                            fontSize: 16,
                            fontWeight: '600',
                            color: Colors[colorScheme ?? "dark"].text,
                            marginBottom: 6,
                            fontFamily: Outfit.Bold
                        }}
                    >{item?.location}</Text>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 1
                            }}
                        >
                            <FontAwesome5 name="rupee-sign" size={12} color="black" />
                            <Text style={{
                                fontSize: 12,
                                color: Colors[colorScheme ?? "dark"].text,
                                fontFamily: Outfit.Medium
                            }}>
                                {item?.pricePerUnit} P/U
                            </Text>
                        </View>

                        <Text
                            style={{
                                fontSize: 12,
                                color: '#007AFF',
                                borderLeftWidth: 1,
                                borderColor: '#007AFF',
                                paddingLeft: 5,
                                fontFamily: Outfit.Medium
                            }}
                        >
                            Distance: {item?.distanceKm !== null ? `${item.distanceKm.toFixed(2)} km away` : 'N/A'}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

    const ListEmptyComponent = () => (
        <View style={styles.emptyContainer}>
            {loading ? (
                <ActivityIndicator size="large" color={currentColors.tint} />
            ) : (
                <>
                    <Ionicons name="search-outline" size={responsiveFontSize(8)} color={currentColors.icon + '40'} />
                    <Text style={[styles.emptyText, { color: currentColors.text + '60' }]}>
                        {searchQuery.length > 0 ? "No station available" : "Start searching for charging stations"}
                    </Text>
                </>
            )}
        </View>
    )

    const FilterPill = ({ label, active, onPress, icon }: { label: string, active: boolean, onPress: () => void, icon?: any }) => (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
            style={[
                styles.filterPill,
                {
                    backgroundColor: active ? currentColors.tint : currentColors.background,
                    borderColor: active ? currentColors.tint : currentColors.icon + '40'
                }
            ]}
        >
            {icon}
            <Text style={[
                styles.filterPillText,
                {
                    color: active ? '#fff' : currentColors.text,
                    fontFamily: active ? Outfit.SemiBold : Outfit.Medium
                }
            ]}>{label}</Text>
        </TouchableOpacity>
    )

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: currentColors.secondaryBackground,
                paddingTop: insets.top,
            }}
        >
            <SimpleHeader name="Search Location" />

            <View style={styles.searchContainer}>
                <View style={[styles.inputWrapper, { backgroundColor: currentColors.background, borderColor: currentColors.icon + '40' }]}>
                    <Ionicons name="search" size={responsiveFontSize(2.5)} color={currentColors.icon} style={styles.searchIcon} />
                    <TextInput
                        placeholder="Search charging stations..."
                        placeholderTextColor={currentColors.icon}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        style={[styles.input, { color: currentColors.text }]}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={responsiveFontSize(2.5)} color={currentColors.icon} />
                        </TouchableOpacity>
                    )}
                </View>

                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={[
                        { id: 'fav', label: 'Favorites', active: onlyFavorites, onPress: () => setOnlyFavorites(!onlyFavorites), icon: <Ionicons name={onlyFavorites ? "heart" : "heart-outline"} size={14} color={onlyFavorites ? "#fff" : currentColors.text} style={{ marginRight: 4 }} /> },
                        { id: 'available', label: 'Available', active: status === 'AVAILABLE', onPress: () => setStatus(status === 'AVAILABLE' ? '' : 'AVAILABLE') },
                        { id: 'ac', label: 'AC Only', active: chargerType === 'AC', onPress: () => setChargerType(chargerType === 'AC' ? '' : 'AC') },
                        { id: 'dc', label: 'DC Only', active: chargerType === 'DC', onPress: () => setChargerType(chargerType === 'DC' ? '' : 'DC') },
                        { id: '3km', label: '3 km', active: radiusKm === 3, onPress: () => setRadiusKm(3) },
                        { id: '5km', label: '5 km', active: radiusKm === 5, onPress: () => setRadiusKm(5) },
                        { id: '10km', label: '10 km', active: radiusKm === 10, onPress: () => setRadiusKm(10) },
                    ]}
                    renderItem={({ item }) => (
                        <FilterPill
                            label={item.label}
                            active={item.active}
                            onPress={item.onPress}
                            icon={item.icon}
                        />
                    )}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.filterList}
                />
            </View>

            <FlatList
                data={data}
                keyExtractor={(item) => item.chargerId.toString()}
                renderItem={ChargerCard}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={ListEmptyComponent}
                showsVerticalScrollIndicator={false}
            />

        </View>
    )
}

const styles = StyleSheet.create({
    searchContainer: {
        paddingHorizontal: responsiveWidth(4),
        paddingVertical: responsiveHeight(1),
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        height: responsiveHeight(6),
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: responsiveWidth(3),
        marginBottom: responsiveHeight(1.5),
    },
    searchIcon: {
        marginRight: responsiveWidth(2),
    },
    input: {
        flex: 1,
        fontSize: responsiveFontSize(1.8),
        fontFamily: Outfit.Regular,
    },
    filterList: {
        paddingBottom: responsiveHeight(1),
        gap: responsiveWidth(2),
    },
    filterPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: responsiveWidth(3.5),
        paddingVertical: responsiveHeight(1),
        borderRadius: 10,
        borderWidth: 1,
        marginRight: responsiveWidth(2),
    },
    filterPillText: {
        fontSize: responsiveFontSize(1.4),
    },
    listContent: {
        paddingHorizontal: responsiveWidth(4),
        paddingBottom: responsiveHeight(3),
        flexGrow: 1,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: responsiveHeight(10),
    },
    emptyText: {
        fontSize: responsiveFontSize(2),
        fontFamily: Outfit.Medium,
        marginTop: responsiveHeight(2),
        textAlign: 'center',
        paddingHorizontal: responsiveWidth(10),
    },
})

export default SearchLocation
