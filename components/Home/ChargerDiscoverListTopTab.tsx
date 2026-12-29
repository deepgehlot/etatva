import { Outfit } from '@/constants/outfit';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { FontAwesome5, FontAwesome6 } from '@expo/vector-icons';
import React from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { responsiveWidth } from 'react-native-responsive-dimensions';

const ChargerDiscoverListTopTab = () => {
    const colorScheme = useColorScheme()


    function ChargerCard() {
        return (
            <TouchableOpacity
                activeOpacity={0.8}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: '#fff',
                    borderRadius: 16,
                    padding: 12,
                    shadowColor: Colors[colorScheme ?? "dark"].text,
                    shadowOpacity: 0.08,
                    shadowRadius: 6,
                    elevation: 2,
                    marginVertical: 6,
                    marginHorizontal: 10,
                }}
            >
                <View style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5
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
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <FontAwesome5 name="plug" size={12} color="#222" />
                        <Text style={{
                            fontSize: 12,
                            color: '#222',
                            marginLeft: 3,
                            fontFamily: Outfit.SemiBold
                        }}>
                            AC
                        </Text>
                    </View>
                </View>

                <View style={{ flex: 1, marginLeft: 12 }}>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            marginBottom: 4,
                        }}
                    >
                        <Text
                            style={{
                                backgroundColor: '#E9FAF0',
                                color: '#6a9d47',
                                fontSize: 12,
                                fontFamily: Outfit.SemiBold,
                                paddingHorizontal: 10,
                                paddingVertical: 3,
                                borderRadius: 12,
                                overflow: 'hidden',
                            }}
                        >
                            Available
                        </Text>
                    </View>

                    <Text
                        style={{
                            fontSize: 16,
                            fontWeight: '600',
                            color: Colors[colorScheme ?? "dark"].text,
                            marginBottom: 6,
                            fontFamily: Outfit.Bold
                        }}
                    >
                        Electrify America – Times Sq
                    </Text>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 5
                            }}
                        >
                            <FontAwesome6 name="location-dot" size={12} color="black" />
                            <Text style={{
                                fontSize: 12,
                                color: Colors[colorScheme ?? "dark"].text,
                                fontFamily: Outfit.Medium
                            }}>
                                Times Square, New York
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
                            2Km away
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }
    return (
        <FlatList
            contentContainerStyle={{
                flexGrow: 1,
                paddingTop: 16,
                paddingHorizontal: 10,
                width: responsiveWidth(100),
                backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground
            }}
            data={[1, 2, 3, 4, 5]}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }: any) => <ChargerCard />}
        />
    )
}

export default ChargerDiscoverListTopTab