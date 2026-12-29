import { useColorScheme } from '@/hooks/use-color-scheme';
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { SingleChargerReviewsType } from '@/types/singleChargerType'
import { AntDesign, FontAwesome, Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import React from 'react'
import { FlatList, Text, TouchableOpacity, View } from 'react-native'
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions'

const ReViewItem = ({ item }: {
    item: SingleChargerReviewsType
}) => {
    const colorScheme = useColorScheme()
    return (
        <View style={{
            borderWidth: 1,
            borderColor: colorScheme === 'dark' ? '#2D323B' : '#A8D5E2',
            borderRadius: 12,
            padding: 16,
            backgroundColor: Colors[colorScheme ?? 'dark'].background,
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
                <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 4,
                    gap: 8,
                }}>
                    <Text
                        numberOfLines={1}
                        style={{
                            fontFamily: Outfit.SemiBold,
                            fontSize: responsiveFontSize(2.2),
                            color: Colors[colorScheme ?? 'dark'].text,
                            flexShrink: 1,
                        }}
                    >
                        {item?.userName}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                        {[1, 2, 3, 4, 5].map((star) =>
                            star <= Math.round(item?.rating || 0) ? (
                                <AntDesign key={star} name="star" size={14} color="#fcb322ff" />
                            ) : (
                                <Ionicons key={star} name="star-outline" size={14} color="#fcb322ff" />
                            )
                        )}
                    </View>
                </View>
                <Text style={{
                    color: Colors[colorScheme ?? 'dark'].icon,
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
                                fontFamily: Outfit.SemiBold,
                                color: Colors[colorScheme ?? 'dark'].text,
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
                                <Ionicons name="add-circle-outline" size={28} color={Colors[colorScheme ?? 'dark'].text} />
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