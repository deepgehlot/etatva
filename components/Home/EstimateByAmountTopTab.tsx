import { useColorScheme } from '@/hooks/use-color-scheme';
import { EstimateCostResponse } from '@/app/(app)/(stack)/(home)/estimatedCost'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { Ionicons } from '@expo/vector-icons'
import { useDebounce } from "@uidotdev/usehooks"
import { useFocusEffect } from 'expo-router'
import React, { useCallback, useEffect, useState } from 'react'
import { Animated, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions'


const EstimateByAmountTopTab = ({ handleValueChange, estimateCost, maxValue }: {
    handleValueChange: (value: number) => void
    estimateCost: EstimateCostResponse | null
    maxValue: number | null
}) => {
    const colorScheme = useColorScheme()
    const [amount, setAmount] = useState<string>("")
    const [showMaxWarning, setShowMaxWarning] = useState(false)
    const [scaleAnim] = useState(new Animated.Value(1))

    const debounceAmount = useDebounce(amount, 500)

    const isDark = colorScheme === 'dark'

    useEffect(() => {
        handleValueChange(Number(debounceAmount))
    }, [debounceAmount])

    useFocusEffect(
        useCallback(() => {
            console.log(maxValue);
            setAmount("");
            setShowMaxWarning(false);
            handleValueChange(0);
        }, [])
    );

    const handleAmountChange = (value: string) => {
        const numValue = Number(value);
        if (maxValue && numValue > maxValue) {
            setAmount(maxValue.toString());
            setShowMaxWarning(true);
        } else {
            setAmount(value);
            setShowMaxWarning(false);
        }

        Animated.sequence([
            Animated.timing(scaleAnim, {
                toValue: 1.01,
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
                styles.inputCard,
                {
                    backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                    shadowColor: isDark ? '#000' : '#666',
                }
            ]}>
                <View style={styles.inputHeader}>
                    <Text style={[styles.inputLabel, { color: Colors[colorScheme ?? 'dark'].text }]}>
                        How much amount do you want to charge for
                    </Text>
                </View>
                <Text style={[styles.inputSubtitle, { color: Colors[colorScheme ?? 'dark'].icon }]}>
                    (Excl. of Taxes)
                </Text>

                <Animated.View style={[
                    styles.amountInputContainer,
                    {
                        borderColor: Colors[colorScheme ?? 'dark'].icon + '40',
                        backgroundColor: Colors[colorScheme ?? 'dark'].background,
                        transform: [{ scale: scaleAnim }]
                    }
                ]}>
                    <View style={styles.currencyBadge}>
                        <Text style={[styles.currencySymbol, { color: Colors[colorScheme ?? 'dark'].text }]}>
                            ₹
                        </Text>
                    </View>
                    <TextInput
                        placeholder='Enter amount'
                        keyboardType='numeric'
                        placeholderTextColor={Colors[colorScheme ?? 'dark'].icon + '80'}
                        style={[styles.amountInput, { color: Colors[colorScheme ?? 'dark'].text }]}
                        value={amount?.toString()}

                        onChangeText={handleAmountChange}
                    />
                </Animated.View>
                <Text style={{
                    marginTop: 8,
                    fontSize: responsiveFontSize(1.5),
                    fontFamily: Outfit.Medium,
                    color: (amount !== "" && Number(amount) < 50) ? '#e74c3c' : Colors[colorScheme ?? 'dark'].icon + 'bb',
                }}>
                    * Minimum ₹50 charging required
                </Text>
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
                        Your maximum estimated charging cost is <Text style={{ fontFamily: Outfit.Bold, color: Colors[colorScheme ?? 'dark'].tint }}>₹{maxValue}</Text>. This helps you avoid unnecessary spending.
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

                    {/* Units Card */}
                    <View style={[
                        styles.statCard,
                        {
                            backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                            shadowColor: isDark ? '#000' : '#666',
                        }
                    ]}>
                        <View style={[styles.iconCircle, { backgroundColor: Colors[colorScheme ?? 'dark'].tint + '20' }]}>
                            <Ionicons name="flash" size={20} color={Colors[colorScheme ?? 'dark'].tint} />
                        </View>
                        <Text style={[styles.statLabel, { color: Colors[colorScheme ?? 'dark'].icon }]}>
                            Units
                        </Text>
                        <Text style={[styles.statValue, { color: Colors[colorScheme ?? 'dark'].text }]}>
                            {estimateCost?.estimates?.unit ?? 0} kWh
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
                            {estimateCost?.estimates?.percentage ?? 0} %
                        </Text>
                    </View>
                </View>
            </View>

            {/* Invoice Summary Card */}
            <View style={[
                styles.invoiceCard,
                {
                    backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                    shadowColor: isDark ? '#000' : '#666',
                    marginBottom: 20,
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
                            ₹ {estimateCost?.estimates?.amount?.toFixed(2) ?? 0.00}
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
                            ₹ {estimateCost?.estimates?.amount?.toFixed(2) ?? 0.00}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Invoice Summary Card */}
            {!!estimateCost?.warnings?.length && (<View
                style={{
                    width: "100%",
                    borderRadius: 10,
                    overflow: "hidden",
                    backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                    marginBottom: responsiveHeight(3),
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
    inputCard: {
        borderRadius: 10,
        padding: 15,
        marginBottom: 24,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    inputHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    inputIcon: {
        marginRight: 8,
    },
    inputLabel: {
        fontSize: 15,
        fontFamily: Outfit.Medium,
        flex: 1,
    },
    inputSubtitle: {
        fontSize: 10,
        fontFamily: Outfit.Light,
        marginBottom: 16,
        opacity: 0.8,
    },
    amountInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 10,
        borderWidth: 2,
        paddingHorizontal: 12,
        paddingVertical: 4,
    },
    currencyBadge: {
        width: 28,
        height: 28,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    currencySymbol: {
        fontSize: 18,
        fontFamily: Outfit.SemiBold,
    },
    amountInput: {
        flex: 1,
        fontFamily: Outfit.SemiBold,
        fontSize: 18,
        paddingVertical: 8,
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
        marginBottom: 20,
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

export default EstimateByAmountTopTab