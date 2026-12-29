import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from '@/API/API'
import { useHandleError } from '@/components/CommonFunctions/useHandleError'
import ItemSeparator from '@/components/Setting/ItemSeparator'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import useUserStore from '@/store/auth.store'
import { useUserVehiclesStore } from '@/store/useUserVehicles.store'
import { Entypo, Feather, FontAwesome5 } from '@expo/vector-icons'
import BottomSheet, { BottomSheetBackdrop, BottomSheetTextInput, BottomSheetView } from '@gorhom/bottom-sheet'
import BlurView from '@sbaiahmed1/react-native-blur'
import axios from 'axios'
import { Image } from 'expo-image'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useCallback, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, Keyboard, Text, TouchableOpacity, View } from 'react-native'
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Toast from 'react-native-simple-toast'

const SingleVehicle = () => {
    const { id } = useLocalSearchParams()
    const inset = useSafeAreaInsets()
    const colorScheme = useColorScheme()
    const { vehicles, updateVehicle } = useUserVehiclesStore()
    const { user } = useUserStore()
    const thisVehicle = vehicles?.find((item) => item?.id == +id)
    const [newRegistrationNumber, setNewRegistrationNumber] = useState(thisVehicle?.registration_number ?? "")
    const [loading, setLoading] = useState(false)

    // Bottom sheet state and refs
    const bottomSheetRef = useRef<BottomSheet>(null);
    const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
    const snapPoints = useMemo(() => ['50%'], []);

    const UpdateVehicle = async () => {
        if (!thisVehicle) {
            return Toast.show("Vehicle not found", Toast.LONG);
        }
        if (thisVehicle?.registration_number === newRegistrationNumber) {
            return Toast.show("Please enter a new registration number", Toast.LONG)
        }
        const config = {
            url: AllAPI.UpdateVehicle.url
                .replace(":VehicleID", id?.toString())
                .replace(":UserID", String(user?.userId))
                .replace(":newRegistrationNumber", String(newRegistrationNumber)),
            method: AllAPI.UpdateVehicle.method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
        }
        setLoading(true)
        try {
            const { data: response } = await axios.request(config)
            console.log({ response });
            updateVehicle({
                ...thisVehicle,
                registration_number: newRegistrationNumber
            })
            setLoading(false)
            Toast.show("Vehicle updated successfully", Toast.LONG)
            Keyboard.dismiss()
            closeBottomSheet()
        } catch (error) {
            const errorMessage = useHandleError(error)
            Toast.show(errorMessage, Toast.LONG)
            console.log(error)
            setLoading(false)
        }
    }

    const openBottomSheet = () => {
        setIsBottomSheetVisible(true);
        bottomSheetRef.current?.snapToIndex(0);
    };

    const closeBottomSheet = () => {
        setIsBottomSheetVisible(false);
        bottomSheetRef.current?.close();
    };

    const renderBackdrop = useCallback(
        (props: any) => {
            return (
                <BottomSheetBackdrop
                    {...props}
                    style={{
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        position: "absolute",
                        backgroundColor: "transparent"
                    }}
                    animatedIndex={-1}
                    disappearsOnIndex={2}
                    appearsOnIndex={-1}
                >
                    <BlurView
                        type="liquidGlass"
                        glassType="regular"
                        glassTintColor="#007AFF"
                        glassOpacity={25}
                        blurAmount={20}
                        blurType='dark'
                        style={{
                            flex: 1,
                            backgroundColor: "rgba(4, 2, 34, 0.3)"
                        }}
                    />
                </BottomSheetBackdrop >
            )

        },
        []
    );



    return (
        <View style={{ flex: 1, backgroundColor: Colors[colorScheme ?? 'dark'].background, paddingTop: inset.top, position: "relative" }}>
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
                        tintColor: Colors[colorScheme ?? 'dark'].text,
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
                }}>
                    Manage Vehicle
                </Text>

                <TouchableOpacity
                    onPress={() => router.push("/(app)/(stack)/(ManageVehicle)/addNewVehicles")}
                    style={{
                        backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                        borderRadius: 22,
                        width: 44,
                        height: 44,
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}>
                    <Feather name="plus" size={24} color="white" />
                </TouchableOpacity>
            </View>
            <View style={{
                backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : '#fff',
                borderRadius: 10,
                padding: responsiveWidth(5),
                alignItems: 'center',
                justifyContent: 'space-between',
                shadowColor: '#555',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
                elevation: 3,
                gap: 10,
                width: responsiveWidth(90),
                marginTop: responsiveHeight(2),
                marginHorizontal: "auto"
            }}>
                <TouchableOpacity
                    onPress={openBottomSheet}
                    activeOpacity={.8}
                    style={{
                        position: "absolute",
                        top: 0,
                        right: 0,
                        backgroundColor: Colors[colorScheme ?? 'dark'].icon + "95",
                        borderRadius: 5,
                        aspectRatio: 1,
                        justifyContent: "center",
                        alignItems: "center",
                        padding: 4
                    }} >
                    <Entypo name="edit" size={20} color="#fff" />
                </TouchableOpacity>
                <View style={{
                    width: "100%",
                    height: responsiveHeight(13)
                }} >
                    <Image
                        source={{ uri: thisVehicle?.image_url }}
                        style={{
                            width: '100%',
                            height: "100%",
                        }}
                        contentFit='contain'
                    />
                </View>
                <View style={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    flexDirection: "row"
                }}>
                    <View>
                        <Text style={{
                            fontSize: 18,
                            fontFamily: Outfit.SemiBold,
                            color: Colors[colorScheme ?? 'dark'].text,
                        }}>
                            {thisVehicle?.make} {thisVehicle?.model}
                        </Text>


                        <Text style={{
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontFamily: Outfit.SemiBold,
                            fontSize: 14,
                        }} >{thisVehicle?.registration_number}</Text>



                        <Text style={{
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontFamily: Outfit.Medium,
                            fontSize: 13,
                        }}>Capacity <Text style={{
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontFamily: Outfit.Regular,
                            fontSize: 12,
                        }} >{thisVehicle?.battery_capacity}wt</Text></Text>


                        <Text style={{
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontFamily: Outfit.Medium,
                            fontSize: 13,
                        }}>Estimated Mileage <Text style={{
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontFamily: Outfit.Regular,
                            fontSize: 12,
                        }} >{thisVehicle?.range_km}km</Text></Text>


                        <Text style={{
                            color: Colors[colorScheme ?? 'dark'].tint,
                            fontFamily: Outfit.Medium,
                            fontSize: 13,
                        }}>Auto Charge</Text>
                    </View>
                    <View style={{
                        backgroundColor: "#D9EAFF",
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 20,
                        alignSelf: "flex-end"
                    }} >
                        <Text style={{
                            color: '#11181C',
                            fontFamily: Outfit.SemiBold,
                            fontSize: 13,
                            textTransform: "uppercase"
                        }}>{thisVehicle?.registration_number} </Text>
                    </View>
                </View>
                <ItemSeparator />
                <View style={{
                    alignItems: "center",
                    justifyContent: "space-around",
                    width: "100%",
                    flexDirection: "row"
                }}>
                    {
                        [1].map((item, index) => (
                            <View
                                key={index}
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    gap: 5
                                }} >
                                <FontAwesome5 name="plug" size={15} color={Colors[colorScheme ?? 'dark'].icon} />
                                <Text style={{
                                    color: Colors[colorScheme ?? 'dark'].icon,
                                    fontFamily: Outfit.SemiBold,
                                    fontSize: 13,
                                }}>{thisVehicle?.charge_port}</Text>
                            </View>
                        ))
                    }
                </View>
            </View>

            {/* <View style={{
                alignItems: "center",
                marginTop: responsiveHeight(1),
                position: "absolute",
                bottom: responsiveHeight(5),
                left: 0,
                right: 0
            }} >
                <TouchableOpacity
                    onPress={() => router.push("/(app)/(stack)/(home)/chargerMapAndList")}
                    activeOpacity={.8}
                    style={{
                        backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                        width: '90%',
                        borderRadius: 30,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        paddingHorizontal: 15,
                        marginVertical: 15,
                        paddingVertical: 15,
                    }}>
                    <Text style={{
                        color: Colors[colorScheme ?? "dark"].background,
                        fontFamily: Outfit.SemiBold,
                        fontSize: 18,
                        marginRight: 8
                    }}>Select Station</Text>
                </TouchableOpacity>
            </View> */}

            <BottomSheet
                enableOverDrag
                backdropComponent={isBottomSheetVisible ? renderBackdrop : undefined}
                ref={bottomSheetRef}
                snapPoints={snapPoints}
                index={-1}
                backgroundStyle={{
                    backgroundColor: Colors[colorScheme ?? 'dark'].background,
                    borderTopLeftRadius: 60,
                    borderTopRightRadius: 60,
                    elevation: 30
                }}
                handleIndicatorStyle={{ backgroundColor: '#ccc' }}>
                <BottomSheetView style={{
                    flex: 1,
                    width: responsiveWidth(100),
                    height: responsiveHeight(50),
                    paddingHorizontal: 36,
                    paddingVertical: 36,
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                }}>
                    <Text style={{
                        fontFamily: Outfit.Bold,
                        fontSize: responsiveFontSize(5),
                        marginTop: 2,
                        color: Colors[colorScheme ?? 'dark'].tint,
                        textAlign: 'center'
                    }}>Update Vehicle Number</Text>

                    <Text style={{
                        textAlign: 'center',
                        color: Colors[colorScheme ?? 'dark'].icon,
                        marginBottom: 15,
                        fontFamily: Outfit.Regular,
                        fontSize: responsiveFontSize(1.7),
                        paddingHorizontal: 20
                    }}>
                        Update your <Text style={{ fontWeight: '700' }}>{thisVehicle?.make} {thisVehicle?.model} </Text>registration number.
                    </Text>

                    <View style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 15
                    }}>
                        <BottomSheetTextInput
                            value={newRegistrationNumber}
                            onChangeText={setNewRegistrationNumber}
                            autoCapitalize="characters"
                            autoCorrect={false}
                            spellCheck={false}
                            style={{
                                flex: 1,
                                height: 60,
                                borderRadius: 50,
                                textAlign: 'center',
                                fontSize: 15,
                                color: Colors[colorScheme ?? 'dark'].text,
                                fontWeight: '600',
                                borderWidth: 1,
                                borderColor: '#aaa',
                                fontFamily: Outfit.Medium,
                            }}
                            placeholder='Enter New Vehicle Number'
                            placeholderTextColor={Colors[colorScheme ?? 'dark'].icon}
                        />
                    </View>
                    <Text style={{
                        color: Colors[colorScheme ?? "dark"].text,
                        fontFamily: Outfit.Regular,
                        fontWeight: '500',
                        fontSize: 16,
                        textAlign: "center"
                    }}>Update your vehicle registration number to keep your profile current</Text>

                    <TouchableOpacity
                        onPress={UpdateVehicle}
                        disabled={loading}
                        style={{
                            backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                            width: '100%',
                            borderRadius: 30,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingHorizontal: 15,
                            marginVertical: 15,
                            paddingVertical: 15,
                        }}>
                        {loading ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (<Text style={{
                            color: "#fff",
                            fontFamily: Outfit.SemiBold,
                            fontSize: 18,
                            marginRight: 8
                        }}>
                            Update
                        </Text>)}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={closeBottomSheet} >
                        <Text style={{
                            color: Colors[colorScheme ?? "dark"].text,
                            fontFamily: Outfit.SemiBold,
                            fontWeight: '500',
                            fontSize: 16,
                            textAlign: "center"
                        }}>Cancel</Text>
                    </TouchableOpacity>
                </BottomSheetView>
            </BottomSheet>
        </View>
    )
}

export default SingleVehicle