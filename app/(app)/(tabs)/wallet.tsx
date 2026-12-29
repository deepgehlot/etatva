import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from '@/API/API'
import { useHandleError } from '@/components/CommonFunctions/useHandleError'
import WalletHistorySkeleton from '@/components/Skeleton/WalletHistoryCardSkeleton'
import SimpleHeader from '@/components/ui/SimpleHeader'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import useUserStore from '@/store/auth.store'
import { FontAwesome5 } from '@expo/vector-icons'
import axios from 'axios'
import { Image, ImageBackground } from 'expo-image'
import { router, useFocusEffect } from 'expo-router'
import React, { useCallback, useState } from 'react'
import { FlatList, Text, TouchableOpacity, View } from 'react-native'
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Toast from 'react-native-simple-toast'

interface WalletHistory {
  transactionType: string
  createdAt: string
  amount: number
  paymentMethod: string
  transactionId: string
}

const wallet = () => {
  const colorScheme = useColorScheme()
  const inset = useSafeAreaInsets()
  const { user, setUser } = useUserStore()

  const [data, setData] = useState<WalletHistory[]>([])
  const [loading, setLoading] = useState(false)

  const GetAllHistory = async () => {
    if (!user?.userId) return
    setLoading(true)
    setData([])
    const config = {
      url: AllAPI.GetWalletHistory.url.replace(":uid", user?.userId),
      method: AllAPI.GetWalletHistory.method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    }
    try {
      const { data: response } = await axios.request(config)
      setData(response?.transactions)
      setUser({
        ...user,
        balance: response?.walletBalance
      })
    } catch (error) {
      const err = useHandleError(error)
      Toast.show(err, Toast.LONG)
      console.log(err)
    }
    finally {
      setLoading(false)
    }
  }

  useFocusEffect(
    useCallback(() => {
      GetAllHistory()
    }, [])
  )


  function WalletHistoryCard({ item }: { item: WalletHistory }) {

    // Helpers for logic
    const isCredit = item.transactionType === 'ADD';
    const statusColor = isCredit ? '#6a9d47' : '#F44336'; // Green vs Red
    const iconName = isCredit ? 'arrow-down' : 'arrow-up'; // Arrow down means money coming in (often) or use plus/minus
    const sign = isCredit ? '+' : '-';

    // Date Formatter
    const formattedDate = new Date(item.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
    const formattedTime = new Date(item.createdAt).toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit'
    });

    return (
      <View
        style={{
          backgroundColor: Colors[colorScheme ?? "dark"].background,
          borderRadius: 16,
          padding: 16,
          marginVertical: 6,
          marginHorizontal: 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          shadowColor: Colors[colorScheme ?? "dark"].text,
          shadowOpacity: 0.05,
          shadowRadius: 10,
          elevation: 2,
          borderWidth: .5,
          borderColor: Colors[colorScheme ?? "dark"].tint
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: isCredit ? '#E8F5E9' : '#FFEBEE', // Light Green or Light Red bg
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <FontAwesome5
              name={isCredit ? "wallet" : "money-bill-wave"}
              size={18}
              color={statusColor}
            />
          </View>

          {/* Text Details */}
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 16,
                fontFamily: Outfit.Bold,
                color: Colors[colorScheme ?? "dark"].text,
                marginBottom: 4,
                textTransform: 'capitalize'
              }}
            >
              {isCredit ? 'Money Added' : 'Payment'}
            </Text>

            <Text
              style={{
                fontSize: 12,
                fontFamily: Outfit.Medium,
                color: Colors[colorScheme ?? "dark"].icon,
              }}
            >
              {formattedDate} • {formattedTime}
            </Text>

            <Text
              style={{
                fontSize: 10,
                fontFamily: Outfit.SemiBold,
                color: '#aaa',
                marginTop: 2
              }}
            >
              {item.paymentMethod} • ID: {item.transactionId.slice(-6)}
            </Text>
          </View>
        </View>

        {/* Right Side: Amount */}
        <View style={{ alignItems: 'flex-end' }}>
          <Text
            style={{
              fontSize: 16,
              fontFamily: Outfit.Bold,
              color: statusColor,
            }}
          >
            {sign} ₹{item.amount.toFixed(2)}
          </Text>

          <View
            style={{
              backgroundColor: isCredit ? '#E8F5E9' : '#FFEBEE',
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 3,
              marginTop: 4
            }}
          >
            <Text
              style={{
                fontSize: 10,
                fontFamily: Outfit.SemiBold,
                color: statusColor,
                textTransform: 'uppercase'
              }}
            >
              {item?.transactionType}ed
            </Text>
          </View>
        </View>
      </View>
    );
  }


  return (
    <View style={{
      flex: 1,
      justifyContent: 'flex-start',
      alignItems: 'flex-start',
      backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
      paddingTop: inset.top,

    }} >
      <View style={{ width: "100%" }}>
        <SimpleHeader name="Wallet" />
      </View>
      <View style={{
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
        paddingTop: responsiveHeight(1),
      }} >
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
          contentFit='fill'
          source={require("@/assets/images/SVG/profileCurve.svg")} />
        <ImageBackground
          source={require("@/assets/images/SettingBalanceGrediant.png")}
          style={{
            width: responsiveWidth(90),
            paddingVertical: responsiveHeight(3),
            marginHorizontal: "auto",
            borderRadius: 15,
            overflow: 'hidden',
            paddingLeft: 20,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: responsiveHeight(2)
          }} >
          <View style={{
            width: "20%",
            aspectRatio: 1
          }} >
            <Image
              source={require("@/assets/images/SVG/settingWallet.svg")}
              style={{
                height: "100%",
                width: "100%"
              }}
            />
          </View>
          <View>
            <Text style={{
              fontSize: responsiveFontSize(3.5),
              textAlign: "center",
              color: "#fff",
              fontFamily: Outfit.SemiBold,
              lineHeight: responsiveHeight(3.5)
            }} >₹{user?.balance}</Text>
            <Text style={{
              fontSize: responsiveFontSize(1.4),
              textAlign: "center",
              color: "#fff",
              fontFamily: Outfit.Regular,
            }} >Total Balance</Text>
          </View>

          <TouchableOpacity
            onPress={() => router.push("/(app)/(stack)/(settings)/addMoney")}
            style={{
              paddingHorizontal: 10,
              backgroundColor: Colors[colorScheme ?? "dark"].background,
              borderTopLeftRadius: 50,
              borderBottomLeftRadius: 50,
            }} >
            <Text style={{
              fontSize: responsiveFontSize(1.7),
              textAlign: "center",
              color: Colors[colorScheme ?? "dark"].text,
              fontFamily: Outfit.SemiBold,
              lineHeight: responsiveHeight(3)
            }} >Add Credits</Text>
          </TouchableOpacity>

        </ImageBackground>
      </View>
      <View style={{
        flex: 1,
        justifyContent: "flex-start",
        width: "100%",
        paddingTop: responsiveHeight(2)
      }} >
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
          width: "100%",
          paddingHorizontal: 20,

        }}>
          <Text style={{
            fontSize: responsiveFontSize(2.2),
            fontFamily: Outfit.SemiBold,
            color: Colors[colorScheme ?? "dark"].text,
          }}>Payment History</Text>
          {/* <Image
            source={require("@/assets/images/SVG/filterIcon.svg")}
            style={{
              height: 20,
              width: 20,
              marginVertical: "auto"
            }} /> */}
        </View>
        {loading && (
          <>
            <WalletHistorySkeleton />
            <WalletHistorySkeleton />
            <WalletHistorySkeleton />
            <WalletHistorySkeleton />
            <WalletHistorySkeleton />
            <WalletHistorySkeleton />
          </>
        )}
        <FlatList
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 10,
            paddingBottom: responsiveHeight(12),
            width: responsiveWidth(100),
          }}
          data={data}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item, index }: { item: WalletHistory, index: number }) => <WalletHistoryCard item={item} />}
          ListEmptyComponent={() => {
            return (!loading && (
              <View >
                <View style={{
                  height: responsiveHeight(20),
                  width: responsiveWidth(80),
                  marginTop: responsiveHeight(10),
                  marginHorizontal: "auto"
                }} >
                  <Image
                    source={require("@/assets/images/SVG/transactions.svg")}
                    style={{
                      height: "100%",
                    }}
                    contentFit='contain'
                  />
                </View>
                <Text style={{
                  fontFamily: Outfit.Bold,
                  fontSize: responsiveFontSize(2.8),
                  color: "#1A3C6E",
                  textAlign: "center",
                  marginTop: 15
                }} >No Transactions Yet</Text>
                <Text style={{
                  fontFamily: Outfit.Light,
                  fontSize: responsiveFontSize(1.9),
                  paddingHorizontal: 20,
                  textAlign: "center",
                  marginTop: 5
                }} >Your wallet is empty right now. Once you make or receive a transaction, it’ll show up here.</Text>
              </View>))
          }
          }
        />

      </View>
    </View>
  )
}

export default wallet