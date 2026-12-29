import { useColorScheme } from '@/hooks/use-color-scheme';
import { allVehiclesType } from '@/app/(app)/(stack)/(ManageVehicle)/addNewVehicles';
import { Outfit } from '@/constants/outfit';
import { Colors } from '@/constants/theme';
import { Image } from 'expo-image';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AddVehicleTopTab = ({ data, openBottomSheet }: {
    data: allVehiclesType[],
    openBottomSheet: (item: any) => void
}) => {
    const colorScheme = useColorScheme();
    const inset = useSafeAreaInsets();


    return (
        <View style={{
            flex: 1,
            backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
            paddingBottom: inset.bottom,
        }}>
            <FlatList
                data={data}
                numColumns={2}
                contentContainerStyle={{
                    flexGrow: 1,
                    paddingTop: 16,
                    paddingHorizontal: 20,
                }}
                columnWrapperStyle={{
                    justifyContent: 'space-between',
                    gap: 5
                }}
                ItemSeparatorComponent={() => (
                    <View style={{
                        height: responsiveWidth(4),
                    }} />
                )}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        onPress={() => openBottomSheet(item)}
                        style={{
                            width: "49%",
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
                            gap: 10,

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
                keyExtractor={(item) => item?.id?.toString()}
            />
        </View>
    )
}

export default AddVehicleTopTab

// Add this StyleSheet to your App.js file
const styles = StyleSheet.create({
    screenContainer: {
        flex: 1,
        backgroundColor: '#fff', // Main background
    },
    searchWrapper: {
        // This wrapper gives the white background and padding
        backgroundColor: '#fff',
        padding: 16,
    },
    searchContainer: {
        // This is the rounded gray container
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f4f4f4', // Light gray background
        borderRadius: 30, // Makes it rounded
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        marginLeft: 8, // Add space if you have an icon
    },
    listItem: {
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
});