import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from '@/API/API';
import { Outfit } from '@/constants/outfit';
import { Colors } from '@/constants/theme';
import useUserStore from '@/store/auth.store';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import axios from 'axios';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import toast from 'react-native-simple-toast';

const PlugConnector = () => {
    const insets = useSafeAreaInsets();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];
    const pulseAnim = useRef(new Animated.Value(1)).current;

    const [isLoading, setIsLoading] = useState(false);

    const { user } = useUserStore();
    const { vehicleRegistration, chargerId, connectorId, id } = useLocalSearchParams<{
        vehicleRegistration: string;
        chargerId: string;
        connectorId: string;
        id: string;
    }>();

    const GetLiveData = async () => {
        if (!user?.userId) return;
        setIsLoading(true);

        const config = {
            method: AllAPI?.GetLiveData?.method,
            url: AllAPI?.GetLiveData?.url
                ?.replace(":UserID", user?.userId)
                ?.replace(":vehicleRegNo", vehicleRegistration),
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        };

        try {
            const { data: response } = await axios.request(config);
            if (response) {
                const status = response?.status;
                if (status.toLowerCase() === "charging" || status.toLowerCase() === "occupied") {
                    router.replace({
                        pathname: "/(app)/(stack)/(home)/VehicleCharging",
                        params: {
                            chargeBoxId: Number(chargerId),
                            connectorId: Number(connectorId),
                            id: Number(id),
                            vehicleRegistration: vehicleRegistration,
                        },
                    });
                    toast.show("Successfully Connected!", toast.LONG);
                } else {
                    toast.show("Connection not detected. Please push the plug firmly.", toast.LONG);
                }
            }
        } catch (error) {
            console.log(error);
            toast.show("Network error. Please try again.", toast.SHORT);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.08,
                    duration: 1200,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1200,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const handleContinue = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        GetLiveData();
    };

    const InstructionStep = ({ icon, text }: { icon: string, text: string }) => (
        <View style={styles.tipRow}>
            <View style={[styles.stepBadge, { backgroundColor: theme.tint }]}>
                <Ionicons name={icon as any} size={14} color="#FFF" />
            </View>
            <Text style={[styles.tipText, { color: theme.text, fontFamily: Outfit.Medium }]}>
                {text}
            </Text>
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <LinearGradient
                colors={[theme.tint + '15', 'transparent']}
                style={StyleSheet.absoluteFill}
            />

            <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
                <Text style={[styles.headerTitle, { color: theme.text, fontFamily: Outfit.SemiBold }]}>
                    Ready to Charge
                </Text>
            </View>

            <View style={styles.content}>
                <Animated.View style={[styles.iconContainer, { transform: [{ scale: pulseAnim }] }]}>
                    <View style={[styles.iconCircle, { backgroundColor: theme.tint + '10', borderColor: theme.tint + '30', borderWidth: 2 }]}>
                        <MaterialCommunityIcons name="ev-plug-ccs2" size={100} color={theme.tint} />
                    </View>
                </Animated.View>

                <View style={styles.textContainer}>
                    <Text style={[styles.title, { color: theme.text, fontFamily: Outfit.Bold }]}>
                        Connect Plug
                    </Text>
                    <Text style={[styles.description, { color: theme.text + '90', fontFamily: Outfit.Regular }]}>
                        First plug the connector into the vehicle properly, then click the Continue button to proceed.</Text>
                </View>



                <View style={[styles.tipsContainer, { backgroundColor: theme.tint + '05', borderColor: theme.tint + '20', borderWidth: 1 }]}>
                    <InstructionStep icon="flash" text="Remove the dust cover from vehicle port" />
                    <InstructionStep icon="log-in" text="Insert connector properly until it 'connects'" />
                </View>
            </View>

            <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
                <TouchableOpacity
                    onPress={handleContinue}
                    disabled={isLoading}
                    activeOpacity={0.8}
                    style={[styles.primaryButton, { backgroundColor: theme.tint, opacity: isLoading ? 0.7 : 1 }]}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={[styles.primaryButtonText, { fontFamily: Outfit.Bold }]}>CONTINUE</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.secondaryButton}
                >
                    <Text style={[styles.secondaryButtonText, { color: theme.text + '50', fontFamily: Outfit.SemiBold }]}>CANCEL SESSION</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default PlugConnector;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        paddingBottom: 15,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 30,
    },
    iconContainer: {
        marginBottom: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconCircle: {
        width: 200,
        height: 200,
        borderRadius: 100,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },

    textContainer: {
        alignItems: 'center',
        marginBottom: 30,
    },
    title: {
        fontSize: 28,
        textAlign: 'center',
        marginBottom: 12,
    },
    description: {
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
    },
    footer: {
        paddingHorizontal: 25,
        gap: 10,
    },
    primaryButton: {
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    primaryButtonText: {
        color: '#FFF',
        fontSize: 16,
        letterSpacing: 1,
    },
    secondaryButton: {
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondaryButtonText: {
        fontSize: 15,
    },
    stepBadge: {
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    tipsContainer: {
        width: '100%',
        padding: 20,
        borderRadius: 24,
        gap: 16,
        marginTop: 10,
    },
    tipRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    tipText: {
        fontSize: 14,
        flex: 1,
        lineHeight: 20,
    },
});