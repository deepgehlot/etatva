import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from "@/API/API";
import { useHandleError } from "@/components/CommonFunctions/useHandleError";
import SimpleHeader from "@/components/ui/SimpleHeader";
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import useUserStore from "@/store/auth.store";
import { Entypo, Feather } from "@expo/vector-icons";
import axios from "axios";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import RazorpayCheckout from "react-native-razorpay";
import { responsiveFontSize } from "react-native-responsive-dimensions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-simple-toast";

type PaymentStatus = "idle" | "success" | "error";

const RazorpayCheckoutScreen = () => {
    const inset = useSafeAreaInsets();
    const colorScheme = useColorScheme();
    const { user, setUser } = useUserStore()

    const [isLoading, setIsLoading] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("idle");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const logoImage = require("@/assets/images/logo.png")

    const { amount, orderId, key, fromScreen } =
        useLocalSearchParams<{
            amount: string;
            orderId: string;
            key: string;
            fromScreen?: string;
        }>();

    const priceNumeric = parseFloat(amount) || 0;
    const taxAmount = 0;
    const totalAmount = priceNumeric + taxAmount;

    const startPayment = () => {
        if (!orderId) {
            setPaymentStatus("error");
            setErrorMessage("Error: Missing subscription details.");
            return;
        }
        setIsLoading(true);
        setPaymentStatus("idle");
        setErrorMessage(null);

        try {
            const options = {
                description: "Add money to wallet",
                image: logoImage,
                currency: "INR",
                key: key,
                amount: parseFloat(amount) * 100,
                name: "E Tatva",
                order_id: orderId,
                theme: { color: Colors[colorScheme ?? 'dark'].tint },
            };

            RazorpayCheckout.open(options)
                .then((data: any) => {
                    console.log({ data });
                    handleVerifyPayment(Number(amount), data?.razorpay_order_id, data?.razorpay_payment_id, data?.razorpay_signature)
                    setIsLoading(false);
                    setPaymentStatus("success");
                })
                .catch((error: any) => {
                    setIsLoading(false);
                    setPaymentStatus("error");
                    setErrorMessage(
                        `Don't worry, you have not been charged. Please try again or use a different payment method.`
                    );
                    Toast.show("Payment Failed", Toast.LONG)
                    console.error(error);
                });
        } catch (e: any) {
            setIsLoading(false);
            setPaymentStatus("error");
            setErrorMessage(`An unexpected error occurred: ${e.message}`);
            console.log(e.message);
        }
    }

    const handleVerifyPayment = async (amount: number, razorpay_order_id: string, razorpay_payment_id: string, razorpay_signature: string) => {
        const config = {
            method: AllAPI.VerifyPayment.method,
            url: AllAPI.VerifyPayment.url,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
            data: {
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature
            },
        };

        try {
            const { data: response } = await axios.request(config)
            if (response) {
                Toast.show("Payment Verified Successfully", Toast.LONG)
                console.log(user?.balance, amount);

                if (user) {
                    setUser({
                        ...user,
                        balance: (user?.balance ?? 0) + amount
                    })
                }
                if (fromScreen === "estimatedCost") {
                    router.back()
                } else {
                    router.navigate("/(app)/(tabs)/wallet")
                }
            }
        } catch (error) {
            const err = useHandleError(error)
            Toast.show(err, Toast.LONG)
            setIsLoading(false)
            setPaymentStatus("error")
            setErrorMessage(err)
            if (fromScreen === "estimatedCost") {
                router.back()
            } else {
                router.navigate("/(app)/(tabs)/wallet")
            }
        }
    }

    const StatusView = ({
        status,
        title,
        message,
    }: {
        status: "success" | "error";
        title: string;
        message: string;
        color: string;
    }) => (
        <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 20,
                padding: 15,
                borderRadius: 12,
                borderWidth: 1,
                backgroundColor: status === "success"
                    ? "rgba(39, 174, 96, 0.1)"
                    : "rgba(192, 57, 43, 0.1)",
                borderColor: status === "success"
                    ? "rgba(39, 174, 96, 0.5)"
                    : "rgba(192, 57, 43, 0.5)",
            }}
        >
            <View style={{ marginLeft: 15, flex: 1 }}>
                <Text style={{
                    color: Colors[colorScheme ?? 'dark'].text,
                    fontSize: responsiveFontSize(2),
                    fontFamily: Outfit.SemiBold,
                }}>{title}</Text>
                <Text style={{
                    color: Colors[colorScheme ?? 'dark'].text,
                    fontSize: responsiveFontSize(1.6),
                    fontFamily: Outfit.Regular,
                    marginTop: 4,
                    opacity: 0.7,
                }}>{message}</Text>
            </View>
        </View>
    );

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                paddingTop: inset.top
            }}
        >
            <SimpleHeader name="Confirm Payment" />
            <ScrollView
                contentContainerStyle={{ padding: 20 }}
                showsVerticalScrollIndicator={false}
            >
                {/* --- Payment Amount Card --- */}
                <View
                    style={{
                        backgroundColor: Colors[colorScheme ?? 'dark'].background,
                        borderRadius: 16,
                        padding: 20,
                        marginBottom: 20,
                        borderWidth: 1,
                        borderColor: Colors[colorScheme ?? 'dark'].text + '20',
                    }}
                >
                    <Text
                        style={{
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontSize: responsiveFontSize(2),
                            fontFamily: Outfit.Regular,
                            marginBottom: 10,
                            opacity: 0.7,
                        }}
                    >
                        Payment Amount
                    </Text>
                    <Text
                        style={{
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontSize: responsiveFontSize(5),
                            fontFamily: Outfit.Bold,
                        }}
                    >
                        ₹{amount}
                    </Text>
                    <Text
                        style={{
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontSize: responsiveFontSize(1.8),
                            fontFamily: Outfit.Regular,
                            marginTop: 8,
                            opacity: 0.6,
                        }}
                    >
                        Adding money to your wallet for seamless charging experience
                    </Text>
                </View>

                {/* --- Order Summary --- */}
                <View
                    style={{
                        backgroundColor: Colors[colorScheme ?? 'dark'].background,
                        borderRadius: 16,
                        padding: 20,
                        marginBottom: 20,
                        borderWidth: 1,
                        borderColor: Colors[colorScheme ?? 'dark'].text + '20',
                    }}
                >
                    <Text
                        style={{
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontSize: responsiveFontSize(2.2),
                            fontFamily: Outfit.SemiBold,
                            marginBottom: 15,
                        }}
                    >
                        Order Summary
                    </Text>
                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            marginBottom: 12,
                        }}
                    >
                        <Text
                            style={{
                                color: Colors[colorScheme ?? 'dark'].text,
                                fontSize: responsiveFontSize(1.9),
                                fontFamily: Outfit.Regular,
                                opacity: 0.7,
                            }}
                        >
                            Subtotal
                        </Text>
                        <Text
                            style={{
                                color: Colors[colorScheme ?? 'dark'].text,
                                fontSize: responsiveFontSize(1.9),
                                fontFamily: Outfit.Medium,
                            }}
                        >
                            ₹{priceNumeric.toFixed(2)}
                        </Text>
                    </View>
                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            marginBottom: 12,
                        }}
                    >
                        <Text
                            style={{
                                color: Colors[colorScheme ?? 'dark'].text,
                                fontSize: responsiveFontSize(1.9),
                                fontFamily: Outfit.Regular,
                                opacity: 0.7,
                            }}
                        >
                            Other Fee
                        </Text>
                        <Text
                            style={{
                                color: Colors[colorScheme ?? 'dark'].text,
                                fontSize: responsiveFontSize(1.9),
                                fontFamily: Outfit.Medium,
                            }}
                        >
                            ₹{taxAmount.toFixed(2)}
                        </Text>
                    </View>
                    <View
                        style={{
                            height: 1,
                            backgroundColor: Colors[colorScheme ?? 'dark'].text,
                            opacity: 0.2,
                            marginVertical: 10,
                        }}
                    />
                    <View
                        style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                        }}
                    >
                        <Text
                            style={{
                                color: Colors[colorScheme ?? 'dark'].text,
                                fontSize: responsiveFontSize(2.2),
                                fontFamily: Outfit.SemiBold,
                            }}
                        >
                            Total
                        </Text>
                        <Text
                            style={{
                                color: Colors[colorScheme ?? 'dark'].tint,
                                fontSize: responsiveFontSize(2.2),
                                fontFamily: Outfit.Bold,
                            }}
                        >
                            ₹{totalAmount.toFixed(2)}
                        </Text>
                    </View>
                </View>

                {/* --- Important Notes --- */}
                <View
                    style={{
                        backgroundColor: Colors[colorScheme ?? 'dark'].background,
                        borderRadius: 16,
                        paddingVertical: 15,
                        paddingHorizontal: 20,
                        marginBottom: 20,
                        borderWidth: 1,
                        borderColor: Colors[colorScheme ?? 'dark'].text + '20',
                    }}
                >
                    <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 8 }}>
                        <Entypo
                            name="dot-single"
                            size={24}
                            color={Colors[colorScheme ?? 'dark'].text}
                            style={{ marginTop: -2, opacity: 0.6 }}
                        />
                        <Text
                            style={{
                                color: Colors[colorScheme ?? 'dark'].text,
                                fontSize: responsiveFontSize(1.7),
                                fontFamily: Outfit.Regular,
                                flex: 1,
                                lineHeight: 20,
                                opacity: 0.7,
                            }}
                        >
                            No hidden charges
                        </Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 8 }}>
                        <Entypo
                            name="dot-single"
                            size={24}
                            color={Colors[colorScheme ?? 'dark'].text}
                            style={{ marginTop: -2, opacity: 0.6 }}
                        />
                        <Text
                            style={{
                                color: Colors[colorScheme ?? 'dark'].text,
                                fontSize: responsiveFontSize(1.7),
                                fontFamily: Outfit.Regular,
                                flex: 1,
                                lineHeight: 20,
                                opacity: 0.7,
                            }}
                        >
                            Money reflects instantly in your wallet
                        </Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                        <Entypo
                            name="dot-single"
                            size={24}
                            color={Colors[colorScheme ?? 'dark'].text}
                            style={{ marginTop: -2, opacity: 0.6 }}
                        />
                        <Text
                            style={{
                                color: Colors[colorScheme ?? 'dark'].text,
                                fontSize: responsiveFontSize(1.7),
                                fontFamily: Outfit.Regular,
                                flex: 1,
                                lineHeight: 20,
                                opacity: 0.7,
                            }}
                        >
                            Payment failed or not working? Reach us at: sales@matrios.in
                        </Text>
                    </View>
                </View>

                {paymentStatus === "success" && orderId && (
                    <StatusView
                        status="success"
                        title="Payment Successful"
                        message={`Thank you! Your transaction is complete. Order ID: ${orderId}`}
                        color="#27ae60"
                    />
                )}
                {paymentStatus === "error" && errorMessage && (
                    <StatusView
                        status="error"
                        title="Payment Failed"
                        message={errorMessage}
                        color="#c0392b"
                    />
                )}

                {/* Bottom spacing for footer */}
                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Fixed Footer */}
            <View
                style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: 20,
                    paddingBottom: inset.bottom + 20,
                    backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                    borderTopWidth: 1,
                    borderTopColor: Colors[colorScheme ?? 'dark'].text + '20',
                }}
            >
                <TouchableOpacity
                    style={{
                        backgroundColor: (isLoading || paymentStatus === "success")
                            ? Colors[colorScheme ?? 'dark'].text + '40'
                            : Colors[colorScheme ?? 'dark'].tint,
                        paddingVertical: 18,
                        borderRadius: 12,
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: "row",
                    }}
                    onPress={startPayment}
                    disabled={isLoading || paymentStatus === "success"}
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color={Colors[colorScheme ?? 'dark'].background} />
                    ) : paymentStatus === "success" ? (
                        <>
                            <Feather
                                name="check"
                                size={18}
                                color={Colors[colorScheme ?? 'dark'].background}
                                style={{ marginRight: 8 }}
                            />
                            <Text
                                style={{
                                    color: Colors[colorScheme ?? 'dark'].background,
                                    fontSize: responsiveFontSize(2),
                                    fontFamily: Outfit.SemiBold,
                                }}
                            >
                                Payment Successful
                            </Text>
                        </>
                    ) : (
                        <>
                            <Feather
                                name="lock"
                                size={16}
                                color={Colors[colorScheme ?? 'dark'].background}
                                style={{ marginRight: 8 }}
                            />
                            <Text
                                style={{
                                    color: Colors[colorScheme ?? 'dark'].background,
                                    fontSize: responsiveFontSize(2),
                                    fontFamily: Outfit.SemiBold,
                                }}
                            >
                                Securely Pay ₹{totalAmount.toFixed(2)}
                            </Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

export default RazorpayCheckoutScreen;
