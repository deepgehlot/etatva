import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, updateToken } from "@/API/API";
import { useExpiryTimer } from "@/components/CommonFunctions/useExpiryTimer";
import { useHandleError } from "@/components/CommonFunctions/useHandleError";
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import useUserStore from "@/store/auth.store";
import { useUserVehiclesStore } from "@/store/useUserVehicles.store";
import {
  retrieveVerificationCode,
  startSmsHandling,
} from "@eabdullazyanov/react-native-sms-user-consent";
import { useSMSRetriever } from "@ebrimasamba/react-native-sms-retriever";
import { AntDesign } from "@expo/vector-icons";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetTextInput,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import axios from "axios";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Linking,
  NativeSyntheticEvent,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-simple-toast";

const Login = () => {
  const inset = useSafeAreaInsets();
  const colorScheme = useColorScheme();

  const {
    startTimer,
    isRunning,
    timeFormatted,
    hasExpired,
    resetTimer,
    endTimer,
  } = useExpiryTimer(10);
  const { user, setUser } = useUserStore();
  const { setUserVehicles } = useUserVehiclesStore();

  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["50%"], []);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const stopSmsConsentRef = useRef<(() => void) | null>(null);

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [mobileNumber, setMobileNumber] = useState("");
  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [VerifyLoading, setVerifyLoading] = useState(false);

  const fillOtpCode = useCallback((otpText: string) => {
    const digits = otpText.replace(/\D/g, "").slice(0, 6).split("");
    if (digits.length === 0) return;
    const nextCode = ["", "", "", "", "", ""];
    digits.forEach((d, idx) => {
      nextCode[idx] = d;
    });
    setCode(nextCode);
    const focusIndex = Math.min(digits.length - 1, 5);
    inputRefs.current[focusIndex]?.focus();
  }, []);

  const { startListening, stopListening, appHash } = useSMSRetriever({
    onSuccess: (otp) => {
      fillOtpCode(otp);
    },
    onError: (err) => {
      console.log("SMS Retriever:", err?.type, err?.message);
    },
  });

  useEffect(() => {
    if (appHash) {
      console.log("SMS Retriever App Hash:", appHash);
    }
    return () => {
      stopListening();
      stopSmsConsentRef.current?.();
      stopSmsConsentRef.current = null;
    };
  }, [appHash, stopListening]);

  const handleChange = (text: string, index: number) => {
    const digits = text.replace(/\D/g, "");
    if (digits.length > 1) {
      fillOtpCode(digits);
      return;
    }

    const newCode = [...code];
    newCode[index] = digits;
    setCode(newCode);

    if (digits && index < code.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: NativeSyntheticEvent<any>, index: number) => {
    if (e.nativeEvent.key === "Backspace" && code[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const GetOTP = async () => {
    if (mobileNumber.length < 10) {
      Toast.show("Please enter a valid mobile number", Toast.LONG);
      return;
    }
    const config = {
      url: AllAPI.Login.url,
      method: AllAPI.Login.method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      data: {
        phoneNumber: mobileNumber,
      },
    };
    try {
      setLoading(true);
      const { data: response } = await axios.request(config);
      if (response.success) {
        resetTimer(120);
        Toast.show(
          "Check your mobile for the OTP and enter it here",
          Toast.LONG,
        );
        startTimer();
        setIsBottomSheetVisible(true);
        bottomSheetRef.current?.snapToIndex(0);
        setTimeout(() => {
          inputRefs.current[0]?.focus();
        }, 300);
        if (Platform.OS === "android") {
          stopSmsConsentRef.current?.();
          stopSmsConsentRef.current = startSmsHandling((event) => {
            if (event?.sms) {
              const extractedOtp = retrieveVerificationCode(event.sms, 6);
              if (extractedOtp) {
                fillOtpCode(extractedOtp);
              }
            }
          });
          startListening().catch((err) =>
            console.log("SMS listener start error:", err),
          );
        }
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      const errorMessage = useHandleError(error);
      Toast.show(errorMessage, Toast.LONG);
      console.log(error);
    }
  };

  const VerifyOTP = async () => {
    if (code.join("").length < 6) {
      Toast.show("Please enter complete OTP", Toast.LONG);
      return;
    }
    const config = {
      url: AllAPI.VerifyOTP.url,
      method: AllAPI.VerifyOTP.method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      data: {
        phoneNumber: mobileNumber,
        otp: code.join(""),
      },
    };
    try {
      setVerifyLoading(true);
      const { data: response } = await axios.request(config);
      if (response.success) {
        setUser(response);
        GetUserProfile(response?.userId, response?.accessToken);
        setCode(["", "", "", "", "", ""]);
        updateToken(response?.accessToken);
        endTimer();
      }
    } catch (error) {
      setVerifyLoading(false);
      setCode(["", "", "", "", "", ""]);
      inputRefs.current?.[0]?.focus();
      const errorMessage = useHandleError(error);
      Toast.show(errorMessage, Toast.LONG);
      console.log(error);
    }
  };

  const GetUserProfile = async (userID: string, Token: string) => {
    const config = {
      url: AllAPI.GetProfileDetails.url.replace(":UserID", userID),
      method: AllAPI.GetProfileDetails.method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${Token}`,
      },
    };
    try {
      const { data: response } = await axios.request(config);
      if (response) {
        setIsBottomSheetVisible(false);
        bottomSheetRef.current?.close();
        endTimer();
        setVerifyLoading(false);
        const currentUser = useUserStore.getState().user;
        if (currentUser) {
          console.log(response);
          setUser({
            ...currentUser,
            profileImage: response?.user?.userImage,
            userName: response?.user?.name,
            balance: response?.balance,
          });
        }
        setUserVehicles(response?.vehicles);

        if (response?.vehicles.length > 0) {
          return router.replace("/(app)/(tabs)");
        } else {
          return router.replace("/(app)/(stack)/(ManageVehicle)/yourVehicles");
        }
      }
    } catch (error) {
      setVerifyLoading(false);
      const errorMessage = useHandleError(error);
      Toast.show(errorMessage, Toast.LONG);
      console.log(error);
    }
  };

  const renderBackdrop = useCallback((props: any) => {
    return (
      <BottomSheetBackdrop
        {...props}
        style={{
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          position: "absolute",
          backgroundColor: "#000000ff",
          filter: "blur(10px) opacity(0.6)"
        }}
        animatedIndex={-1}
        disappearsOnIndex={2}
        appearsOnIndex={-1}
      />
    );
  }, []);

  return (
    <>
      <View
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          backgroundColor: Colors[colorScheme ?? "dark"].background,
          paddingTop: inset.top,
          position: "relative",
          flex: 1,
        }}
      >
        <Image
          source={require("@/assets/images/SVG/topHalfCircle.svg")}
          style={{
            aspectRatio: 1,
            width: "30%",
            position: "absolute",
            top: 0,
            left: 0,
          }}
        />
        <Image
          source={require("@/assets/images/SVG/topHalfCircle.svg")}
          style={{
            aspectRatio: 1,
            width: "30%",
            position: "absolute",
            bottom: 0,
            right: 0,
            transform: [
              {
                rotate: "180deg",
              },
            ],
          }}
        />
        <View
          style={{
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            flex: 1,
            paddingHorizontal: 25,
            paddingVertical: responsiveHeight(7),
            position: "relative",
            width: "100%",
          }}
        >
          <Image
            source={require("@/assets/images/SVG/logo.svg")}
            style={{
              aspectRatio: 1,
              width: "30%"
            }}
          />

          <View
            style={{
              flexDirection: "row",
              gap: 5,
              marginTop: responsiveHeight(2),
              width: "100%",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontFamily: Outfit.Bold,
                fontSize: responsiveFontSize(5),
                marginTop: 2,
                color: Colors[colorScheme ?? "dark"].tint,
              }}
            >
              Sign in{" "}
            </Text>
            <Text
              style={{
                fontFamily: Outfit.Regular,
                fontSize: responsiveFontSize(5),
                marginTop: 2,
                color: Colors[colorScheme ?? "dark"].text,
              }}
            >
              to your
            </Text>
            <View
              style={{
                position: "absolute",
                right: -50,
                bottom: -30,
                backgroundColor: "#0b3b88ff",
                height: 50,
                width: 50,
                borderRadius: 50,
              }}
            />
          </View>

          <Text
            style={{
              fontFamily: Outfit.Regular,
              fontSize: responsiveFontSize(5),
              color: Colors[colorScheme ?? "dark"].text,
              // lineHeight: responsiveHeight(4)
            }}
          >
            Account
          </Text>
          <Text
            style={{
              fontFamily: Outfit.Light,
              fontSize: responsiveFontSize(2),
              color: Colors[colorScheme ?? "dark"].text,
              // lineHeight: responsiveHeight(2),
            }}
          >
            Login with the Mobile Number
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              borderWidth: 1,
              borderColor: colorScheme === "dark" ? "#2D323B" : "#E0E0E0",
              borderRadius: 30,
              width: "90%",
              paddingHorizontal: 15,
              height: 55,
              marginTop: responsiveHeight(3),
            }}
          >
            <TouchableOpacity
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginRight: 10,
              }}
            >
              <Image
                source={require("@/assets/images/india.png")}
                style={{ width: 28, height: 18, borderRadius: 2 }}
              />
            </TouchableOpacity>
            <TextInput
              placeholder="Enter Mobile Number"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
              maxLength={10}
              value={mobileNumber}
              onChangeText={setMobileNumber}
              style={{
                flex: 1,
                fontSize: 16,
                color: Colors[colorScheme ?? "dark"].text,
              }}
            />
          </View>

          <TouchableOpacity
            onPress={() => {
              Keyboard.dismiss();
              GetOTP();
            }}
            style={{
              backgroundColor: Colors[colorScheme ?? "dark"].tint,
              marginTop: responsiveHeight(3),
              width: "90%",
              borderRadius: 30,
              justifyContent: loading ? "center" : "space-between",
              alignItems: "center",
              flexDirection: "row",
              paddingHorizontal: 15,
              paddingVertical: 15,
            }}
          >
            {loading ? (
              <ActivityIndicator color={"white"} size={24} />
            ) : (
              <>
                <Text
                  style={{
                    color: "white",
                    fontSize: 18,
                    fontWeight: "600",
                    marginRight: 8,
                  }}
                >
                  Sign In
                </Text>
                <AntDesign name="arrow-right" size={20} color="white" />
              </>
            )}
          </TouchableOpacity>

          {/* Register Now */}
          <View
            style={{ flexDirection: "row", marginTop: responsiveHeight(3) }}
          >
            <Text style={{ color: "#666", fontSize: 14 }}>
              Ignite your journey{" "}
            </Text>
            <TouchableOpacity
              onPress={() => Linking.openURL("https://matrios.in/")}
            >
              <Text
                style={{
                  color: Colors[colorScheme ?? "dark"].tint,
                  fontWeight: "600",
                  fontSize: 14,
                }}
              >
                with Us!
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <BottomSheet
        enableOverDrag
        backdropComponent={isBottomSheetVisible ? renderBackdrop : undefined}
        ref={bottomSheetRef}
        snapPoints={snapPoints}
        index={-1}
        backgroundStyle={{
          backgroundColor: Colors[colorScheme ?? "dark"].background,
          borderTopLeftRadius: 60,
          borderTopRightRadius: 60,
          elevation: 30,
        }}
        handleIndicatorStyle={{ backgroundColor: "#ccc" }}
      >
        <BottomSheetView
          style={{
            flex: 1,
            width: responsiveWidth(100),
            height: responsiveHeight(50),
            paddingHorizontal: responsiveWidth(8),
            paddingVertical: responsiveHeight(4),
            alignItems: "center",
            justifyContent: "flex-start",
          }}
        >
          <Text
            style={{
              fontFamily: Outfit.Bold,
              fontSize: responsiveFontSize(5),
              marginTop: responsiveHeight(0.5),
              color: Colors[colorScheme ?? "dark"].tint,
            }}
          >
            Verification
          </Text>

          <Text
            style={{
              textAlign: "center",
              color: Colors[colorScheme ?? "dark"].icon,
              marginBottom: responsiveHeight(2),
              fontFamily: Outfit.Regular,
              fontSize: responsiveFontSize(1.6),
              paddingHorizontal: responsiveWidth(5),
            }}
          >
            Please enter the verification code sent to your mobile number
            <Text style={{ fontWeight: "700" }}> {mobileNumber}</Text>
          </Text>

          {/* Code Boxes */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
              marginBottom: responsiveHeight(2),
            }}
          >
            {code.map((value, index) => (
              <BottomSheetTextInput
                ref={(ref: any) => (inputRefs.current[index] = ref)}
                key={index}
                value={value}
                onChangeText={(text: any) => handleChange(text, index)}
                onKeyPress={(e: any) => handleKeyPress(e, index)}
                keyboardType="numeric"
                autoComplete="sms-otp"
                textContentType="oneTimeCode"
                importantForAutofill="yes"
                maxLength={6}
                style={{
                  width: responsiveWidth(12),
                  height: responsiveHeight(7),
                  borderRadius: 15,
                  backgroundColor: value ? "#6a9d47" : (colorScheme === "dark" ? "#2A2E35" : "#F0F0F0"),
                  color: value ? "#fff" : Colors[colorScheme ?? "dark"].text,
                  textAlign: "center",
                  fontSize: responsiveFontSize(2.5),
                  fontWeight: "600",
                }}
              />
            ))}
          </View>

          {/* Resend */}
          <View
            style={{
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "row",
              gap: 5,
            }}
          >
            <Text
              style={{
                color: Colors[colorScheme ?? "dark"].text,
                fontFamily: Outfit.Light,
                fontSize: responsiveFontSize(1.7),
              }}
            >
              If you didn’t receive a code!
            </Text>
            <TouchableOpacity
              onPress={() => {
                if (isRunning) {
                  Toast.show(
                    "Please wait for the timer to finish.",
                    Toast.LONG,
                  );
                  return;
                }
                GetOTP();
              }}
            >
              <Text
                style={{
                  color: Colors[colorScheme ?? "dark"].text,
                  fontFamily: Outfit.Bold,
                  fontSize: responsiveFontSize(1.7),
                }}
              >
                Resend{" "}
              </Text>
            </TouchableOpacity>
          </View>
          {isRunning || hasExpired ? (
            <Text
              style={{
                marginTop: responsiveHeight(0.5),
                fontSize: responsiveFontSize(1.6),
                color: "#666",
                fontFamily: Outfit.Light,
              }}
            >
              {hasExpired
                ? "You can now resend the code."
                : `Resend in ${timeFormatted}`}
            </Text>
          ) : null}
          <TouchableOpacity
            onPress={VerifyOTP}
            disabled={VerifyLoading}
            style={{
              backgroundColor: Colors[colorScheme ?? "dark"].tint,
              width: "100%",
              height: responsiveHeight(6),
              borderRadius: 30,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: responsiveWidth(5),
              marginBottom: responsiveHeight(1),
              marginTop: responsiveHeight(3),
            }}
          >
            {VerifyLoading ? (
              <View
                style={{
                  width: "100%",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <ActivityIndicator
                  color={"white"}
                  size={24}
                  style={{
                    alignSelf: "center",
                  }}
                />
              </View>
            ) : (
              <Text
                style={{
                  color: "#fff",
                  fontFamily: Outfit.SemiBold,
                  fontSize: responsiveFontSize(2.2),
                  marginRight: 8,
                }}
              >
                Verify
              </Text>
            )}
            {!VerifyLoading && (
              <AntDesign name="arrow-right" size={20} color="white" />
            )}
          </TouchableOpacity>

          {/* Back */}
          <TouchableOpacity
            onPress={() => {
              setIsBottomSheetVisible(false);
              bottomSheetRef?.current?.close();
            }}
          >
            <Text
              style={{
                color: Colors[colorScheme ?? "dark"].text,
                fontFamily: Outfit.SemiBold,
                fontWeight: "500",
                fontSize: responsiveFontSize(2),
              }}
            >
              Back
            </Text>
          </TouchableOpacity>
        </BottomSheetView>
      </BottomSheet>
    </>
  );
};

export default Login;
