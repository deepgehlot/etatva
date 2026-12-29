import { useColorScheme } from '@/hooks/use-color-scheme';
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { useUserVehiclesStore } from '@/store/useUserVehicles.store'
import { SingleChargerConnectorType, SingleChargerType } from '@/types/singleChargerType'
import { FontAwesome6, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { FlatList, Text, TouchableOpacity, View } from 'react-native'
import { responsiveFontSize, responsiveWidth } from 'react-native-responsive-dimensions'
import Toast from "react-native-simple-toast"

interface ChargerTopTabProps {
    connectors: SingleChargerType | null;
    isLive?: boolean;
    checkingSession?: boolean;
    onRecallSession?: () => void;
}

const ChargerTopTab = ({
    connectors,
    isLive = false,
    checkingSession = false,
    onRecallSession,
}: ChargerTopTabProps) => {
    const colorScheme = useColorScheme()
    const [selectedConnectorId, setSelectedConnectorId] = useState<number | null>(null)
    const { selectedVehicle, vehicles } = useUserVehiclesStore()
    const isVehicleAvailable = vehicles?.find(
        (vehicle) => vehicle.id === selectedVehicle?.id,
    )
    const hasVehicle = !!(selectedVehicle && isVehicleAvailable)

    const ConnectorItem = ({ item }: { item: SingleChargerConnectorType }) => {
        return (
            <TouchableOpacity
                activeOpacity={.8}
                onPress={() => {
                    if (item?.status === "Available") {
                        setSelectedConnectorId(item?.connectorId)
                    } else {
                        Toast.show("Connector is not available at the moment", Toast.LONG)
                    }
                }}
                style={{
                    backgroundColor: selectedConnectorId === item?.connectorId
                        ? (colorScheme === 'dark' ? '#1E3A5F' : '#b9d8f0ff')
                        : (colorScheme === 'dark' ? '#252A32' : '#F5F9FC'),
                    padding: 10,
                    borderRadius: 10,
                    marginBottom: 10,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginHorizontal: 15
                }}>
                <View>
                    <Text style={{
                        fontFamily: Outfit.SemiBold,
                        marginBottom: 4,
                        color: Colors[colorScheme ?? "dark"].text,
                        fontSize: responsiveFontSize(1.9),
                        paddingVertical: 3
                    }}>Connector {item?.name}</Text>
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8
                    }}>
                        <View style={{
                            backgroundColor: item?.status === 'Available' ? '#E0F7FA' : '#fae3e0ff',
                            paddingHorizontal: 10,
                            paddingVertical: 5,
                            borderRadius: 50,
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 2
                        }}>
                            <MaterialCommunityIcons name={item?.status === "Available" ? "check-decagram-outline" : "close-circle-outline"} size={14} color="#11181C" />
                            <Text style={{
                                fontSize: responsiveFontSize(1.2),
                                fontFamily: Outfit.SemiBold,
                                color: "#11181C"
                            }}>{item?.status}</Text>
                        </View>
                        <View style={{
                            backgroundColor: '#FFF3C4',
                            paddingHorizontal: 10,
                            paddingVertical: 5,
                            borderRadius: 50,
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 4
                        }}>
                            <MaterialIcons name="electric-bolt" size={14} color="#11181C" />
                            <Text style={{
                                fontSize: responsiveFontSize(1.2),
                                fontFamily: Outfit.SemiBold,
                                color: "#11181C"
                            }}>Upto {item?.maxPower}kW</Text>
                        </View>
                    </View>
                </View>
                <View style={{
                    alignItems: 'center'
                }} >
                    <FontAwesome6 name="plug" size={16} color={Colors[colorScheme ?? "dark"].text} />
                    <Text style={{
                        fontSize: 14,
                        fontFamily: Outfit.Medium,
                        color: Colors[colorScheme ?? "dark"].text
                    }}>CCS-2</Text>
                </View>
            </TouchableOpacity>
        )
    }

    return (
        <View style={{
            flex: 1,
            backgroundColor: Colors[colorScheme ?? 'dark'].background,
            paddingHorizontal: 15,
            paddingTop: 15,
            paddingBottom: 5,
        }}>
            <View style={{
                flex: 1,
                backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
                borderRadius: 12,
                shadowColor: '#000',
                shadowOpacity: 0.1,
                shadowOffset: { width: 0, height: 2 },
                shadowRadius: 4,
                elevation: 3,
                paddingTop: 10,
                overflow: 'hidden'
            }}>
                <FlatList
                    data={connectors?.connectors}
                    renderItem={ConnectorItem}
                    keyExtractor={(item, index) => index.toString()}
                    showsVerticalScrollIndicator={false}
                    style={{ flex: 1 }}
                    contentContainerStyle={{ paddingBottom: 10 }}
                    ListHeaderComponent={() => (
                        <>
                            <View style={{
                                marginBottom: 8,
                                paddingHorizontal: 20,
                                paddingTop: 5
                            }}>
                                <Text style={{
                                    fontFamily: Outfit.SemiBold,
                                    fontSize: responsiveFontSize(2.4),
                                    color: Colors[colorScheme ?? "dark"].text,
                                }}>{connectors?.name}-{connectors?.chargerType}</Text>
                                <Text style={{
                                    fontFamily: Outfit.SemiBold,
                                    textAlign: "right",
                                    fontSize: responsiveFontSize(1.8),
                                    color: Colors[colorScheme ?? "dark"].text,
                                }}>₹{connectors?.pricePerUnit} Per kWh</Text>
                                <Text style={{
                                    fontSize: responsiveFontSize(1.6),
                                    color: 'gray',
                                    fontFamily: Outfit.Medium,
                                }}>{connectors?.lastUsedAt}</Text>
                                {connectors?.message && (<View style={{
                                    backgroundColor: Colors[colorScheme ?? "dark"].tint,
                                    paddingHorizontal: 10,
                                    paddingVertical: 8,
                                    borderRadius: 20,
                                    alignSelf: 'flex-start',
                                    marginTop: 8
                                }}>
                                    <Text style={{ color: "#fff", fontSize: responsiveFontSize(1.3), fontFamily: Outfit.SemiBold }}>{connectors?.message}</Text>
                                </View>)}
                            </View>
                            <View style={{
                                backgroundColor: '#E6F5F0',
                                padding: 10,
                                marginTop: 8,
                                marginBottom: 12,
                                paddingHorizontal: responsiveWidth(6)
                            }}>
                                <Text style={{
                                    fontFamily: Outfit.SemiBold,
                                    marginBottom: 4,
                                    color: "#11181C",
                                    fontSize: responsiveFontSize(2.0)
                                }}>Charger Analytics</Text>
                                <View style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    gap: 5
                                }} >
                                    <MaterialIcons name="electric-bolt" size={16} color="#11181C" />
                                    <Text style={{
                                        fontSize: 13,
                                        fontFamily: Outfit.Regular,
                                        color: "#11181C",
                                    }}>1k+ charging sessions done so far.</Text>
                                </View>
                            </View>
                        </>
                    )}
                />

                <View style={{
                    paddingBottom: 15,
                    paddingTop: 10,
                    backgroundColor: colorScheme === 'dark' ? Colors.dark.secondaryBackground : 'white',
                    borderTopWidth: 1,
                    borderTopColor: colorScheme === 'dark' ? '#2D323B' : '#f0f0f0'
                }}>
                    <TouchableOpacity
                        activeOpacity={.8}
                        disabled={hasVehicle && (isLive || checkingSession || !selectedConnectorId)}
                        onPress={() => {
                            if (!hasVehicle) {
                                router.push("/(app)/(stack)/(ManageVehicle)/yourVehicles")
                                return
                            }
                            if (isLive) {
                                Toast.show("A charging session is already live", Toast.LONG)
                                return
                            }
                            if (!selectedConnectorId) {
                                Toast.show("Please select a connector", Toast.LONG)
                            } else {
                                router.push({
                                    pathname: "/(app)/(stack)/(home)/estimatedCost",
                                    params: {
                                        chargerId: connectors?.chargerId,
                                        connectorId: selectedConnectorId
                                    }
                                })
                            }
                        }}
                        style={{
                            backgroundColor: (!hasVehicle || (selectedConnectorId && !isLive && !checkingSession))
                                ? Colors[colorScheme ?? "dark"].tint
                                : Colors[colorScheme ?? "dark"].tint + "90",
                            paddingVertical: 11,
                            borderRadius: 30,
                            alignItems: 'center',
                            marginHorizontal: 15,
                            elevation: 3,
                            shadowColor: '#046437ff',
                        }}>
                        <Text style={{
                            color: 'white',
                            fontSize: 15,
                            fontFamily: Outfit.Bold
                        }}>
                            {checkingSession
                                ? "Checking status..."
                                : isLive
                                    ? "Session Live (Disabled)"
                                    : hasVehicle
                                        ? `Start Charging - ${selectedVehicle?.registration_number}`
                                        : "Please select a vehicle first"}
                        </Text>
                    </TouchableOpacity>

                    {hasVehicle && (
                        <TouchableOpacity
                            activeOpacity={.8}
                            onPress={() => {
                                router.push({
                                    pathname: "/(app)/(stack)/(ManageVehicle)/yourVehicles",
                                    params: {
                                        chargerId: connectors?.chargerId,
                                        connectorId: selectedConnectorId ?? undefined,
                                    }
                                })
                            }}
                            style={{
                                backgroundColor: '#fff',
                                borderWidth: 1,
                                borderColor: Colors[colorScheme ?? "dark"].tint,
                                paddingVertical: 11,
                                borderRadius: 30,
                                alignItems: 'center',
                                marginTop: 8,
                                marginHorizontal: 15,
                            }}>
                            <Text style={{
                                color: Colors[colorScheme ?? "dark"].tint,
                                fontSize: 15,
                                fontFamily: Outfit.Bold
                            }}>
                                Change Vehicle
                            </Text>
                        </TouchableOpacity>
                    )}

                    {isLive && (
                        <TouchableOpacity
                            activeOpacity={.8}
                            disabled={checkingSession}
                            onPress={() => {
                                if (onRecallSession) {
                                    onRecallSession()
                                }
                            }}
                            style={{
                                backgroundColor: '#fff',
                                borderWidth: 1,
                                borderColor: Colors[colorScheme ?? "dark"].tint,
                                paddingVertical: 11,
                                borderRadius: 30,
                                alignItems: 'center',
                                marginTop: 8,
                                marginHorizontal: 15,
                            }}>
                            <Text style={{
                                color: Colors[colorScheme ?? "dark"].tint,
                                fontSize: 15,
                                fontFamily: Outfit.Bold
                            }}>
                                {checkingSession ? "Refreshing..." : "Refresh Session Status"}
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    )
}

export default ChargerTopTab