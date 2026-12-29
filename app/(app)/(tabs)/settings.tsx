import { AllAPI, token } from "@/API/API";
import ItemSeparator from "@/components/Setting/ItemSeparator";
import SettingItem from "@/components/Setting/SettingItem";
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import useUserStore from "@/store/auth.store";
import useUIStore from "@/store/ui.store";
import { useUserVehiclesStore } from "@/store/useUserVehicles.store";
import {
  AntDesign,
  Feather,
  FontAwesome5,
  Fontisto,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import axios from "axios";
import { Image, ImageBackground } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Modal from "react-native-modal";
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";
import Toast from "react-native-simple-toast";

const Settings = () => {
  const colorScheme = useColorScheme();
  const { theme, toggleTheme } = useUIStore();
  const { setUser, user } = useUserStore();
  const { clearUserVehicles } = useUserVehiclesStore();

  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    if (!user?.userId) return;
    setDeleting(true);
    const config = {
      url: AllAPI.DeleteAccount.url.replace(":userId", String(user.userId)),
      method: AllAPI.DeleteAccount.method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    };
    try {
      await axios.request(config);
      Toast.show("Account deleted successfully", Toast.LONG);
      setUser(null);
      clearUserVehicles();
      setShowDeleteModal(false);
      router.replace("/(auth)/login");
    } catch (error) {
      console.error(error);
      Toast.show("Failed to delete account. Please try again.", Toast.LONG);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "flex-start",
        alignItems: "flex-start",
        backgroundColor: Colors[colorScheme ?? "dark"].background,
      }}
    >
      <View
        style={{
          height: responsiveHeight(22),
          justifyContent: "flex-end",
          alignItems: "center",
          width: "100%",
        }}
      >
        <TouchableOpacity
          onPress={() => router.push("/(app)/(stack)/(settings)/editProfile")}
          style={{
            position: "absolute",
            right: responsiveWidth(5),
            marginVertical: "auto",
            height: "100%",
            justifyContent: "center",
            zIndex: 1,
          }}
        >
          <AntDesign name="edit" size={24} color="#fff" />
        </TouchableOpacity>
        <Image
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: "80%",
            width: "100%",
            tintColor: Colors[colorScheme ?? "dark"].tint,
          }}
          contentFit="fill"
          source={require("@/assets/images/SVG/profileCurve.svg")}
        />
        <View
          style={{
            width: responsiveWidth(33),
            height: responsiveWidth(33),
            aspectRatio: 1,
            borderRadius: "50%",
            backgroundColor: "#fff",
            justifyContent: "center",
            alignItems: "center",
            overflow: "hidden",
            borderWidth: 5,
            borderColor: Colors[colorScheme ?? "dark"].background,
          }}
        >
          <Image
            style={{
              height: "100%",
              width: "100%",
            }}
            contentFit="cover"
            source={
              user?.profileImage
                ? { uri: user?.profileImage }
                : require("@/assets/images/SVG/user.svg")
            }
          />
        </View>
      </View>
      <Text
        style={{
          fontSize: responsiveFontSize(3),
          textAlign: "center",
          marginTop: responsiveHeight(1.5),
          color: Colors[colorScheme ?? "dark"].text,
          fontFamily: Outfit.Medium,
          width: "100%",
        }}
      >
        {user?.userName}
      </Text>
      <Text
        style={{
          fontSize: responsiveFontSize(1.8),
          textAlign: "center",
          color: Colors[colorScheme ?? "dark"].text,
          fontFamily: Outfit.Light,
          width: "100%",
        }}
      >
        {user?.mobileNumber}
      </Text>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{
          width: responsiveWidth(90),
          marginHorizontal: "auto",
          marginTop: responsiveHeight(1),
        }}
        contentContainerStyle={{
          alignItems: "center",
          paddingBottom: responsiveHeight(12),
        }}
      >
        <ImageBackground
          source={require("@/assets/images/SettingBalanceGrediant.png")}
          style={{
            width: responsiveWidth(90),
            paddingVertical: responsiveHeight(2),
            marginHorizontal: "auto",
            borderRadius: 15,
            overflow: "hidden",
            paddingLeft: 20,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View
            style={{
              width: "20%",
              aspectRatio: 1,
            }}
          >
            <Image
              source={require("@/assets/images/SVG/settingWallet.svg")}
              style={{
                height: "100%",
                width: "100%",
              }}
            />
          </View>
          <View>
            <Text
              style={{
                fontSize: responsiveFontSize(3.5),
                textAlign: "center",
                color: "#fff",
                fontFamily: Outfit.SemiBold,
              }}
            >
              ₹{user?.balance}
            </Text>
            <Text
              style={{
                fontSize: responsiveFontSize(1.4),
                textAlign: "center",
                color: "#fff",
                fontFamily: Outfit.Regular,
              }}
            >
              Total Balance
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => router.push("/(app)/(stack)/(settings)/addMoney")}
            style={{
              paddingHorizontal: 10,
              backgroundColor: Colors[colorScheme ?? "dark"].background,
              borderTopLeftRadius: 50,
              borderBottomLeftRadius: 50,
            }}
          >
            <Text
              style={{
                fontSize: responsiveFontSize(1.7),
                textAlign: "center",
                color: Colors[colorScheme ?? "dark"].text,
                fontFamily: Outfit.SemiBold,
                lineHeight: responsiveHeight(3),
              }}
            >
              Add Credits
            </Text>
          </TouchableOpacity>
        </ImageBackground>
        <SettingItem
          icon={<AntDesign name="car" size={24} color={Colors[colorScheme ?? "dark"].text} />}
          name="Vehicles"
          onPress={() =>
            router.push("/(app)/(stack)/(ManageVehicle)/yourVehicles")
          }
        />
        <ItemSeparator />
        <SettingItem
          icon={
            <FontAwesome5
              name="charging-station"
              size={20}
              color={Colors[colorScheme ?? "dark"].text}
            />
          }
          name="Favorite Stations"
          onPress={() =>
            router.push("/(app)/(stack)/(settings)/favoriteStationsList")
          }
        />
        <ItemSeparator />
        {/* <SettingItem
          icon={<Ionicons name="wallet-outline" size={24} color="black" />}
          name="Wallet History"
          onPress={() => router.push("/(app)/(tabs)/wallet")}
        />
        <ItemSeparator /> */}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingHorizontal: 10,
            position: "relative",
            width: "100%",
            paddingVertical: 15,
          }}
        >
          <Ionicons
            name="moon-outline"
            size={24}
            color={Colors[colorScheme ?? "dark"].text}
          />
          <Text
            style={{
              fontSize: responsiveFontSize(1.9),
              textAlign: "center",
              color: Colors[colorScheme ?? "dark"].text,
              fontFamily: Outfit.Regular,
            }}
          >
            Dark Mode
          </Text>
          <TouchableOpacity
            onPress={toggleTheme}
            style={{ position: "absolute", right: 0 }}
          >
            <Fontisto
              name={theme === "dark" ? "toggle-on" : "toggle-off"}
              size={34}
              color={
                theme === "dark"
                  ? Colors[colorScheme ?? "dark"].tint
                  : "#aaa"
              }
            />
          </TouchableOpacity>
        </View>
        <ItemSeparator />
        <SettingItem
          icon={<Feather name="phone-call" size={24} color={Colors[colorScheme ?? "dark"].text} />}
          name="Contact Us"
          onPress={() => router.push("/(app)/(stack)/(settings)/contectUs")}
        />
        <ItemSeparator />
        <SettingItem
          icon={<Feather name="info" size={24} color={Colors[colorScheme ?? "dark"].text} />}
          name="Help"
          onPress={() => router.push("/(app)/(stack)/(settings)/help")}
        />
        <ItemSeparator />
        <SettingItem
          icon={<Fontisto name="cloudy" size={24} color={Colors[colorScheme ?? "dark"].text} />}
          name="About Us"
          onPress={() => Linking.openURL("https://matrios.in/")}
        />
        <ItemSeparator />
        <TouchableOpacity
          onPress={() => {
            setShowModal(true);
          }}
          activeOpacity={0.8}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingHorizontal: 10,
            position: "relative",
            width: "100%",
            paddingVertical: 15,
          }}
        >
          <AntDesign name="logout" size={24} color="#E63946" />
          <Text
            style={{
              fontSize: responsiveFontSize(1.9),
              textAlign: "center",
              color: "#E63946",
              fontFamily: Outfit.Medium,
            }}
          >
            Logout
          </Text>
        </TouchableOpacity>
        <ItemSeparator />
        <TouchableOpacity
          onPress={() => {
            setShowDeleteModal(true);
          }}
          activeOpacity={0.8}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingHorizontal: 10,
            position: "relative",
            width: "100%",
            paddingVertical: 15,
          }}
        >
          <AntDesign name="delete" size={24} color="#E63946" />
          <Text
            style={{
              fontSize: responsiveFontSize(1.9),
              textAlign: "center",
              color: "#E63946",
              fontFamily: Outfit.Medium,
            }}
          >
            Delete Account
          </Text>
        </TouchableOpacity>
      </ScrollView>
      <Modal
        isVisible={showModal}
        onBackdropPress={() => setShowModal(false)}
        onBackButtonPress={() => setShowModal(false)}
        animationIn="zoomIn"
        animationOut="zoomOut"
        backdropOpacity={0.5}
        style={{ margin: 0 }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.1)",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 30,
          }}
        >
          {/* Card */}
          <View
            style={{
              width: responsiveWidth(85),
              backgroundColor: Colors[colorScheme ?? "dark"].background,
              borderRadius: 20,
              overflow: "hidden",
              elevation: 12,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.15,
              shadowRadius: 20,
            }}
          >
            {/* Header Gradient + Icon */}
            <LinearGradient
              colors={["#6a9d47", "#8BC34A"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                paddingVertical: responsiveHeight(3),
                alignItems: "center",
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
              }}
            >
              <View
                style={{
                  backgroundColor: "rgba(255,255,255,0.25)",
                  padding: 14,
                  borderRadius: 50,
                }}
              >
                <Ionicons name="power-outline" size={36} color="#fff" />
              </View>
              <Text
                style={{
                  marginTop: 12,
                  fontSize: responsiveFontSize(2.6),
                  fontFamily: Outfit.SemiBold,
                  color: "#fff",
                  letterSpacing: 0.5,
                }}
              >
                Confirm Logout
              </Text>
            </LinearGradient>

            {/* Body */}
            <View style={{ padding: 24, paddingTop: 20 }}>
              <Text
                style={{
                  fontSize: responsiveFontSize(2.2),
                  textAlign: "center",
                  color: Colors[colorScheme ?? "dark"].text,
                  lineHeight: 26,
                  fontFamily: Outfit.Medium,
                }}
              >
                Any active charging session will be stopped{"\n"}
                and you’ll need to log in again.
              </Text>
            </View>

            {/* Buttons */}
            <View
              style={{
                flexDirection: "row",
                borderTopWidth: 1,
                borderTopColor: colorScheme === "dark" ? "#2D323B" : "#eee",
              }}
            >
              {/* Cancel */}
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                style={{
                  flex: 1,
                  paddingVertical: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: Colors[colorScheme ?? "dark"].secondaryBackground,
                }}
                activeOpacity={0.7}
              >
                <Text
                  style={{
                    fontSize: responsiveFontSize(2.3),
                    color: Colors[colorScheme ?? "dark"].icon,
                    fontFamily: Outfit.SemiBold,
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>

              {/* Divider */}
              <View style={{ width: 1, backgroundColor: colorScheme === "dark" ? "#2D323B" : "#ddd" }} />

              {/* Logout */}
              <TouchableOpacity
                onPress={() => {
                  setUser(null);
                  clearUserVehicles();
                  router.replace("/(auth)/login");
                }}
                style={{
                  flex: 1,
                  paddingVertical: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: Colors[colorScheme ?? "dark"].background,
                }}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={["#FF5252", "#E84040"]}
                  style={{
                    paddingHorizontal: 28,
                    paddingVertical: 8,
                    borderRadius: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: responsiveFontSize(2.3),
                      color: "#fff",
                      fontFamily: Outfit.Bold,
                    }}
                  >
                    Logout
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        isVisible={showDeleteModal}
        onBackdropPress={() => !deleting && setShowDeleteModal(false)}
        onBackButtonPress={() => !deleting && setShowDeleteModal(false)}
        animationIn="zoomIn"
        animationOut="zoomOut"
        backdropOpacity={0.5}
        style={{ margin: 0 }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.1)",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 30,
          }}
        >
          {/* Card */}
          <View
            style={{
              width: responsiveWidth(85),
              backgroundColor: Colors[colorScheme ?? "dark"].background,
              borderRadius: 20,
              overflow: "hidden",
              elevation: 12,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.15,
              shadowRadius: 20,
            }}
          >
            {/* Header Gradient + Icon */}
            <LinearGradient
              colors={["#D32F2F", "#F44336"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                paddingVertical: responsiveHeight(3),
                alignItems: "center",
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
              }}
            >
              <View
                style={{
                  backgroundColor: "rgba(255,255,255,0.25)",
                  padding: 14,
                  borderRadius: 50,
                }}
              >
                <Ionicons name="trash-outline" size={36} color="#fff" />
              </View>
              <Text
                style={{
                  marginTop: 12,
                  fontSize: responsiveFontSize(2.6),
                  fontFamily: Outfit.SemiBold,
                  color: "#fff",
                  letterSpacing: 0.5,
                }}
              >
                Delete Account
              </Text>
            </LinearGradient>

            {/* Body */}
            <View style={{ padding: 24, paddingTop: 20 }}>
              <Text
                style={{
                  fontSize: responsiveFontSize(2.1),
                  textAlign: "center",
                  color: Colors[colorScheme ?? "dark"].text,
                  lineHeight: 26,
                  fontFamily: Outfit.Medium,
                }}
              >
                Are you sure you want to delete your account? This action is permanent and cannot be undone.
              </Text>
            </View>

            {/* Buttons */}
            <View
              style={{
                flexDirection: "row",
                borderTopWidth: 1,
                borderTopColor: colorScheme === "dark" ? "#2D323B" : "#eee",
              }}
            >
              {/* Cancel */}
              <TouchableOpacity
                onPress={() => !deleting && setShowDeleteModal(false)}
                disabled={deleting}
                style={{
                  flex: 1,
                  paddingVertical: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: Colors[colorScheme ?? "dark"].secondaryBackground,
                }}
                activeOpacity={0.7}
              >
                <Text
                  style={{
                    fontSize: responsiveFontSize(2.3),
                    color: Colors[colorScheme ?? "dark"].icon,
                    fontFamily: Outfit.SemiBold,
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>

              {/* Divider */}
              <View style={{ width: 1, backgroundColor: colorScheme === "dark" ? "#2D323B" : "#ddd" }} />

              {/* Delete */}
              <TouchableOpacity
                onPress={handleDeleteAccount}
                disabled={deleting}
                style={{
                  flex: 1,
                  paddingVertical: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: Colors[colorScheme ?? "dark"].background,
                }}
                activeOpacity={0.7}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color="#D32F2F" />
                ) : (
                  <LinearGradient
                    colors={["#D32F2F", "#F44336"]}
                    style={{
                      paddingHorizontal: 28,
                      paddingVertical: 8,
                      borderRadius: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: responsiveFontSize(2.3),
                        color: "#fff",
                        fontFamily: Outfit.Bold,
                      }}
                    >
                      Delete
                    </Text>
                  </LinearGradient>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default Settings;
