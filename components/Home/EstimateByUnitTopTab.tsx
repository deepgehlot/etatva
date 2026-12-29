import { useColorScheme } from '@/hooks/use-color-scheme';
import { EstimateCostResponse } from '@/app/(app)/(stack)/(home)/estimatedCost'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { Ionicons } from '@expo/vector-icons'
import Slider from '@react-native-community/slider'
import { useDebounce } from "@uidotdev/usehooks"
import { useFocusEffect } from 'expo-router'
import React, { useCallback, useEffect, useState } from 'react'
import { Animated, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions'


const EstimateByUnitTopTab = ({ handleValueChange, estimateCost, maxValue }: {
    handleValueChange: (value: number) => void
    estimateCost: EstimateCostResponse | null
    maxValue: number | null
}) => {
    const colorScheme = useColorScheme()
    const [units, setUnits] = useState<string>("")
    const [showMaxWarning, setShowMaxWarning] = useState(false)
    const [scaleAnim] = useState(new Animated.Value(1))
    const debounceUnits = useDebounce(units, 500)

    const isDark = colorScheme === 'dark'

    useEffect(() => {
        handleValueChange(Number(debounceUnits))
    }, [debounceUnits])

    useFocusEffect(
        useCallback(() => {
            console.log("🟡 useFocusEffect ran — resetting units to empty");

            setUnits("");
            setShowMaxWarning(false);
            handleValueChange(0);
        }, [])
    );

    const handleUnitsChange = (value: string) => {
        console.log("🟢 handleUnitsChange called with:", value);

        const numValue = Number(value);
        if (maxValue && numValue > maxValue) {
            setUnits(maxValue.toString());
            setShowMaxWarning(true);
        } else {
            setUnits(value);
            setShowMaxWarning(false);
        }

        triggerAnimation();
    }

    const handleSliderChange = (value: number) => {
        console.log("🔵 handleSliderChange called with:", value);
        const roundedValue = Math.round(value);
        if (maxValue && roundedValue >= maxValue) {
            setUnits(maxValue.toString());
            setShowMaxWarning(true);
        } else {
            setUnits(roundedValue.toString());
            setShowMaxWarning(false);
        }
        triggerAnimation();
    }

    const triggerAnimation = () => {
        Animated.sequence([
            Animated.timing(scaleAnim, {
                toValue: 1.2,
                duration: 100,
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
            }),
        ]).start()
    }

    return (
        <ScrollView style={[styles.container, {
            backgroundColor: Colors[colorScheme ?? 'dark'].background
        }]}
            contentContainerStyle={{ paddingBottom: 50 }}
        >
            <View style={[
                styles.sliderCard,
                {
                    backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                    shadowColor: isDark ? '#000' : '#666',
                }
            ]}>
                <View style={styles.sliderHeader}>
                    <Text style={[styles.sliderLabel, { color: Colors[colorScheme ?? 'dark'].text }]}>
                        How many units do you need?
                    </Text>
                    <Animated.View style={[
                        styles.unitsBadge,
                        {
                            backgroundColor: Colors[colorScheme ?? 'dark'].tint + '20',
                            transform: [{ scale: scaleAnim }]
                        }
                    ]}>
                        <TextInput
                            keyboardType='numeric'
                            style={[styles.unitsValue, { color: Colors[colorScheme ?? 'dark'].tint }]}
                            value={units}
                            onChangeText={handleUnitsChange}
                            placeholder="0"
                            placeholderTextColor={Colors[colorScheme ?? 'dark'].tint + '80'}
                        />
                        <Text style={[styles.unitsText, { color: Colors[colorScheme ?? 'dark'].tint }]}>
                            kWh
                        </Text>
                    </Animated.View>
                </View>

                <View style={styles.sliderContainer}>
                    <Slider
                        style={styles.slider}
                        minimumValue={0}
                        maximumValue={maxValue || 100}
                        minimumTrackTintColor={Colors[colorScheme ?? 'dark'].tint}
                        maximumTrackTintColor={Colors[colorScheme ?? 'dark'].icon + '30'}
                        thumbTintColor={Colors[colorScheme ?? 'dark'].tint}
                        value={Number(units)}
                        onValueChange={handleSliderChange}
                    />
                    <View style={styles.sliderLabels}>
                        <View style={styles.sliderLabelItem}>
                            <View style={[styles.sliderDot, { backgroundColor: Colors[colorScheme ?? 'dark'].icon + '50' }]} />
                            <Text style={[styles.sliderLabelText, { color: Colors[colorScheme ?? 'dark'].icon }]}>
                                0 kWh
                            </Text>
                        </View>
                        <View style={styles.sliderLabelItem}>
                            <View style={[styles.sliderDot, { backgroundColor: Colors[colorScheme ?? 'dark'].icon + '50' }]} />
                            <Text style={[styles.sliderLabelText, { color: Colors[colorScheme ?? 'dark'].icon }]}>
                                {maxValue || 100} kWh
                            </Text>
                        </View>
                    </View>
                </View>
            </View>

            {!!(showMaxWarning && maxValue) && (
                <View style={[
                    styles.warningCard,
                    {
                        backgroundColor: Colors[colorScheme ?? 'dark'].tint + '10',
                        borderColor: Colors[colorScheme ?? 'dark'].tint + '30',
                    }
                ]}>
                    <View style={styles.warningHeader}>
                        <Ionicons name="information-circle" size={20} color={Colors[colorScheme ?? 'dark'].tint} />
                        <Text style={[styles.warningTitle, { color: Colors[colorScheme ?? 'dark'].text }]}>
                            Smart Limit
                        </Text>
                    </View>
                    <Text style={[styles.warningText, { color: Colors[colorScheme ?? 'dark'].text + 'CC' }]}>
                        Your maximum estimated charging unit is <Text style={{ fontFamily: Outfit.Bold, color: Colors[colorScheme ?? 'dark'].tint }}>{maxValue} kWh</Text>. This helps you avoid unnecessary spending.
                    </Text>
                </View>
            )}

            {/* Quick Stats Section */}
            <View style={styles.statsSection}>
                <Text style={[styles.sectionTitle, { color: Colors[colorScheme ?? 'dark'].text }]}>
                    Quick Estimate
                </Text>

                <View style={styles.statsGrid}>
                    {/* Time Card */}
                    <View style={[
                        styles.statCard,
                        {
                            backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                            shadowColor: isDark ? '#000' : '#666',
                        }
                    ]}>
                        <View style={[styles.iconCircle, { backgroundColor: Colors[colorScheme ?? 'dark'].tint + '20' }]}>
                            <Ionicons name="time-outline" size={20} color={Colors[colorScheme ?? 'dark'].tint} />
                        </View>
                        <Text style={[styles.statLabel, { color: Colors[colorScheme ?? 'dark'].icon }]}>
                            Time
                        </Text>
                        <Text style={[styles.statValue, { color: Colors[colorScheme ?? 'dark'].text }]}>
                            {estimateCost?.estimates?.time ?? 0} mins
                        </Text>
                    </View>

                    {/* Percentage Card */}
                    <View style={[
                        styles.statCard,
                        {
                            backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                            shadowColor: isDark ? '#000' : '#666',
                        }
                    ]}>
                        <View style={[styles.iconCircle, { backgroundColor: Colors[colorScheme ?? 'dark'].tint + '20' }]}>
                            <Ionicons name="battery-charging" size={20} color={Colors[colorScheme ?? 'dark'].tint} />
                        </View>
                        <Text style={[styles.statLabel, { color: Colors[colorScheme ?? 'dark'].icon }]}>
                            Percentage
                        </Text>
                        <Text style={[styles.statValue, { color: Colors[colorScheme ?? 'dark'].text }]}>
                            {estimateCost?.estimates?.percentage ?? 0}%
                        </Text>
                    </View>

                    <View style={[
                        styles.statCard,
                        {
                            backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                            shadowColor: isDark ? '#000' : '#666',
                        }
                    ]}>
                        <View style={[styles.iconCircle, { backgroundColor: Colors[colorScheme ?? 'dark'].tint + '20' }]}>
                            <Ionicons name="cash-outline" size={20} color={Colors[colorScheme ?? 'dark'].tint} />
                        </View>
                        <Text style={[styles.statLabel, { color: Colors[colorScheme ?? 'dark'].icon }]}>
                            Amount
                        </Text>
                        <Text style={[styles.statValue, { color: Colors[colorScheme ?? 'dark'].text }]}>
                            ₹{estimateCost?.estimates?.amount ?? 0}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={[
                styles.invoiceCard,
                {
                    backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                    shadowColor: isDark ? '#000' : '#666',
                }
            ]}>
                <View style={styles.invoiceHeader}>
                    <View style={styles.invoiceHeaderLeft}>
                        <Ionicons
                            name="document-text"
                            size={24}
                            color={Colors[colorScheme ?? 'dark'].tint}
                        />
                        <Text style={[styles.invoiceTitle, { color: Colors[colorScheme ?? 'dark'].text }]}>
                            Invoice Summary
                        </Text>
                    </View>
                </View>

                <View style={[styles.divider, { backgroundColor: Colors[colorScheme ?? 'dark'].icon + '20' }]} />

                <View style={styles.invoiceDetails}>
                    <View style={styles.invoiceRow}>
                        <View style={styles.invoiceRowLeft}>
                            <View style={[styles.invoiceDot, { backgroundColor: Colors[colorScheme ?? 'dark'].tint }]} />
                            <Text style={[styles.invoiceLabel, { color: Colors[colorScheme ?? 'dark'].text }]}>
                                Base Price
                            </Text>
                        </View>
                        <Text style={[styles.invoiceValue, { color: Colors[colorScheme ?? 'dark'].icon }]}>
                            ₹ {estimateCost?.estimates?.amount ?? 0.00}
                        </Text>
                    </View>

                    <View style={styles.invoiceRow}>
                        <View style={styles.invoiceRowLeft}>
                            <View style={[styles.invoiceDot, { backgroundColor: Colors[colorScheme ?? 'dark'].tint }]} />
                            <Text style={[styles.invoiceLabel, { color: Colors[colorScheme ?? 'dark'].text }]}>
                                Taxes & Fees
                            </Text>
                        </View>
                        <Text style={[styles.invoiceValue, { color: Colors[colorScheme ?? 'dark'].icon }]}>
                            ₹ 0.00
                        </Text>
                    </View>

                    <View style={[styles.divider, { backgroundColor: Colors[colorScheme ?? 'dark'].icon + '20' }]} />

                    <View style={styles.invoiceRow}>
                        <View style={styles.invoiceRowLeft}>
                            <Ionicons
                                name="checkmark-circle"
                                size={20}
                                color={Colors[colorScheme ?? 'dark'].tint}
                            />
                            <Text style={[styles.totalLabel, { color: Colors[colorScheme ?? 'dark'].text }]}>
                                Total Amount
                            </Text>
                        </View>
                        <Text style={[styles.totalValue, { color: Colors[colorScheme ?? 'dark'].tint }]}>
                            ₹ {estimateCost?.estimates?.amount ?? 0.00}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Invoice Summary Card */}
            {!!estimateCost?.warnings?.length && (
                <View
                    style={{
                        width: "100%",
                        borderRadius: 10,
                        overflow: "hidden",
                        backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                        marginBottom: responsiveHeight(3),
                        marginTop: responsiveHeight(2),
                        shadowColor: isDark ? '#000' : '#666',
                        shadowOffset: { width: 0, height: 6 },
                        shadowOpacity: 0.12,
                        shadowRadius: 16,
                        elevation: 2,
                    }}
                >
                    <View
                        style={{
                            padding: 12,
                            borderLeftWidth: 5,
                            borderLeftColor: "#FFC107",
                        }}
                    >
                        <Text
                            style={{
                                fontSize: responsiveFontSize(1.7),
                                fontWeight: "600",
                                color: Colors[colorScheme ?? 'dark'].text,
                            }}
                        >
                            ⚠️ Notice
                        </Text>
                        {estimateCost?.warnings?.map((warning, index) => (
                            <Text
                                key={index}
                                style={{
                                    marginTop: 4,
                                    fontSize: responsiveFontSize(1.5),
                                    color: Colors[colorScheme ?? 'dark'].text,
                                }}>
                                {warning}
                            </Text>
                        ))}
                    </View>
                </View>)}
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    headerSection: {
        marginBottom: 24,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    headerIcon: {
        marginRight: 12,
    },
    headerTitle: {
        fontSize: 24,
        fontFamily: Outfit.Bold,
        letterSpacing: 0.5,
    },
    headerSubtitle: {
        fontSize: 14,
        fontFamily: Outfit.Regular,
        marginLeft: 36,
        opacity: 0.8,
    },
    sliderCard: {
        borderRadius: 10,
        padding: 15,
        marginBottom: 24,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    sliderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sliderLabel: {
        fontSize: 15,
        fontFamily: Outfit.Medium,
        flex: 1,
    },
    unitsBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        borderRadius: 7,
    },
    unitsValue: {
        fontSize: 16,
        fontFamily: Outfit.Bold,
        minWidth: 30,
        textAlign: 'left',
        padding: 0,
    },
    unitsText: {
        fontSize: 11,
        fontFamily: Outfit.Medium,
    },
    sliderContainer: {
        width: '100%',
    },
    slider: {
        width: '100%',
        height: 40,
    },
    sliderLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 4,
        marginTop: 8,
    },
    sliderLabelItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    sliderDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    sliderLabelText: {
        fontSize: 12,
        fontFamily: Outfit.Regular,
    },
    statsSection: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontFamily: Outfit.SemiBold,
        marginBottom: 16,
    },
    statsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    statCard: {
        flex: 1,
        borderRadius: 8,
        padding: 10,
        alignItems: 'center',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 6,
    },
    statLabel: {
        fontSize: 12,
        fontFamily: Outfit.Regular,
        opacity: 0.8,
    },
    statValue: {
        fontSize: 16,
        fontFamily: Outfit.SemiBold,
    },
    invoiceCard: {
        borderRadius: 10,
        padding: 15,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 2,
    },
    invoiceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    invoiceHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    invoiceTitle: {
        fontSize: 18,
        fontFamily: Outfit.SemiBold,
    },
    totalBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    totalBadgeText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: Outfit.Bold,
    },
    divider: {
        height: 1,
        width: '100%',
        marginVertical: 10,
    },
    invoiceDetails: {
        gap: 6,
    },
    invoiceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    invoiceRowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    invoiceDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    invoiceLabel: {
        fontSize: 15,
        fontFamily: Outfit.Regular,
    },
    invoiceValue: {
        fontSize: 15,
        fontFamily: Outfit.Medium,
    },
    totalLabel: {
        fontSize: 16,
        fontFamily: Outfit.SemiBold,
    },
    totalValue: {
        fontSize: 18,
        fontFamily: Outfit.Bold,
    },
    warningCard: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 15,
        borderWidth: 1,
    },
    warningHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 6,
    },
    warningTitle: {
        fontSize: 15,
        fontFamily: Outfit.SemiBold,
    },
    warningText: {
        fontSize: 13,
        fontFamily: Outfit.Regular,
        lineHeight: 18,
    },
})

export default EstimateByUnitTopTab