import { useColorScheme } from '@/hooks/use-color-scheme';
import { allVehiclesType } from '@/app/(app)/(stack)/(ManageVehicle)/addNewVehicles';
import { Outfit } from '@/constants/outfit';
import { Colors } from '@/constants/theme';
import { Image } from 'expo-image';
import React from 'react';
import { FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AddVehicleWithSearchTopTab = ({ data, openBottomSheet }: {
    data: allVehiclesType[],
    openBottomSheet: (item: any) => void
}) => {
    const colorScheme = useColorScheme()
    const inset = useSafeAreaInsets();
    return (
        <View style={{
            flex: 1,
            backgroundColor: Colors[colorScheme ?? "dark"].secondaryBackground,
            paddingBottom: inset.bottom,
        }}>
            <FlatList
                data={data}
                numColumns={2}
                contentContainerStyle={{
                    flexGrow: 1,
                    paddingTop: 10,
                    paddingHorizontal: 20,
                }}
                columnWrapperStyle={{
                    justifyContent: 'space-between',
                    gap: 10
                }}
                ItemSeparatorComponent={() => (
                    <View style={{
                        height: responsiveWidth(4),
                    }} />
                )}
                ListHeaderComponent={() => (
                    <View
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            paddingHorizontal: 15,
                            paddingVertical: 5,
                            borderRadius: 50,
                            borderWidth: 2,
                            borderColor: "#eee",
                            backgroundColor: Colors[colorScheme ?? 'dark'].background,
                            overflow: "hidden",
                            marginBottom: 10
                        }} >
                        <View style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between"
                        }} >
                            <Image source={require('@/assets/images/SVG/searchIcon.svg')}
                                style={{
                                    height: 25,
                                    width: 25,
                                }} />
                            <TextInput
                                placeholder='Search for Vehicle Name'
                                placeholderTextColor={Colors[colorScheme ?? 'dark'].text}
                                style={{
                                    fontFamily: Outfit.Regular,
                                    fontSize: 16,
                                    marginLeft: 5,
                                    color: Colors[colorScheme ?? 'dark'].text,
                                    flex: 1
                                }}
                            />
                        </View>
                    </View>
                )}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        onPress={() => openBottomSheet(item)}
                        style={{
                            flex: 1,
                            backgroundColor: '#fff',
                            borderRadius: 20,
                            paddingHorizontal: responsiveWidth(3),
                            paddingVertical: responsiveWidth(5),
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            shadowColor: '#555',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.1,
                            shadowRadius: 8,
                            elevation: 3,
                            gap: 10
                        }}>
                        <View style={{
                            width: "100%",
                            height: responsiveHeight(7)
                        }} >
                            <Image
                                source={{ uri: item?.imageUrl }}
                                style={{
                                    width: '100%',
                                    height: "100%",
                                }}
                                contentFit='contain'
                            />
                        </View>
                        <View style={{
                            alignItems: "center",
                            justifyContent: "center",
                            width: "100%",
                        }}>
                            <Text style={{
                                fontSize: responsiveFontSize(1.8),
                                fontFamily: Outfit.SemiBold,
                                color: Colors[colorScheme ?? 'dark'].text,
                                textAlign: "center"
                            }}>
                                {item?.make} {item?.model}
                            </Text>
                        </View>
                    </TouchableOpacity>
                )}
                keyExtractor={(item, index) => item?.id?.toString()}
            />
        </View>
    )
}

export default AddVehicleWithSearchTopTab
