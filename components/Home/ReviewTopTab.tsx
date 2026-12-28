import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { SingleChargerReviewsType } from '@/types/singleChargerType'
import { AntDesign, FontAwesome, Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import React from 'react'
import { FlatList, Text, TouchableOpacity, useColorScheme, View } from 'react-native'
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions'

const ReViewItem = ({ item }: {
    item: SingleChargerReviewsType
}) => {
    return (
        <View style={{
            borderWidth: 1,
            borderColor: '#A8D5E2',
            borderRadius: 12,
            padding: 16,
            backgroundColor: '#fff',
            flexDirection: 'row',
            alignItems: 'center'
        }}>
            <View
                style={{
                    width: 40,
                    height: 40,
                    borderRadius: 50,
                    marginRight: 12,
                    backgroundColor: "#eee",
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                <FontAwesome name="user" size={30} color="#bbb" />
            </View>

            <View style={{ flex: 1 }}>
                <Text style={{
                    fontFamily: Outfit.SemiBold,
                    fontSize: responsiveFontSize(2.2),
                    marginBottom: 4
                }}>{item?.userName}</Text>
                <Text style={{
                    color: '#444',
                    fontSize: responsiveFontSize(1.6),
                    fontFamily: Outfit.Medium
                }}>{item?.comment}
                </Text>
            </View>
        </View>
    )
}

const ReviewTopTab = ({ reviews, chargerId }: {
    reviews: SingleChargerReviewsType[],
    chargerId: string
}) => {
    const colorScheme = useColorScheme()
    return (
        <View
            style={{
                paddingHorizontal: 20,
                justifyContent: "space-between",
                backgroundColor: Colors[colorScheme ?? 'dark'].background,
                flex: 1,
            }}>

            <View>
                <FlatList
                    data={reviews}
                    contentContainerStyle={{
                        flexGrow: 1,
                        paddingVertical: 16,
                    }}
                    ListHeaderComponent={() => (
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <Text style={{
                                fontSize: responsiveFontSize(1.9),
                                fontFamily: Outfit.SemiBold
                            }}>Reviews & Rating</Text>
                            <TouchableOpacity
                                activeOpacity={.8}
                                onPress={() => router.push({
                                    pathname: "/(app)/(stack)/(home)/addReview",
                                    params: {
                                        chargerId: chargerId
                                    }
                                })}
                                style={{
                                    position: "absolute",
                                    right: 0,
                                    marginVertical: "auto"

                                }} >
                                <Ionicons name="add-circle-outline" size={28} color="black" />
                            </TouchableOpacity>
                        </View>
                    )}
                    renderItem={({ item }: { item: SingleChargerReviewsType }) => <ReViewItem item={item} />}
                    keyExtractor={(item, index) => index?.toString()}
                    showsVerticalScrollIndicator={false}
                    ItemSeparatorComponent={() => <View style={{ height: responsiveHeight(1) }} />}
                    ListEmptyComponent={() => (
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', height: responsiveHeight(50) }}>
                            <AntDesign name="comment" size={responsiveFontSize(5)} color={Colors[colorScheme ?? "dark"].icon} />
                            <Text style={{ fontFamily: Outfit.SemiBold, fontSize: responsiveFontSize(1.8), color: Colors[colorScheme ?? "dark"].icon }}>No Reviews Yet</Text>
                        </View>
                    )}
                />
            </View>
        </View>
    )
}

export default ReviewTopTab