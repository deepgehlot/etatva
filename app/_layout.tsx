import { AllAPI, token } from '@/API/API';
import { useHandleError } from '@/components/CommonFunctions/useHandleError';
import { Outfit } from '@/constants/outfit';
import { useColorScheme } from '@/hooks/use-color-scheme';
import useUserStore from '@/store/auth.store';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import axios from 'axios';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';
import Toast from 'react-native-simple-toast';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { user, setUser } = useUserStore()
  const [fontsLoaded, FontError] = useFonts({
    [Outfit.Bold]: require("@/assets/fonts/Outfit/Outfit-Bold.ttf"),
    [Outfit.ExtraBold]: require("@/assets/fonts/Outfit/Outfit-ExtraBold.ttf"),
    [Outfit.Medium]: require("@/assets/fonts/Outfit/Outfit-Medium.ttf"),
    [Outfit.Regular]: require("@/assets/fonts/Outfit/Outfit-Regular.ttf"),
    [Outfit.SemiBold]: require("@/assets/fonts/Outfit/Outfit-SemiBold.ttf"),
    [Outfit.Light]: require("@/assets/fonts/Outfit/Outfit-Light.ttf"),
    [Outfit.Thin]: require("@/assets/fonts/Outfit/Outfit-Thin.ttf"),
  })

  const [loading, setLoading] = useState(false)
  const HideScreen = async () => {
    await SplashScreen.hideAsync()
  }

  const GetUserProfile = async () => {
    if (!user) return
    const config = {
      url: AllAPI.GetProfileDetails.url.replace(":UserID", user?.userId),
      method: AllAPI.GetProfileDetails.method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    }
    try {
      setLoading(true)
      const { data: response } = await axios.request(config)
      if (response) {
        setUser({
          ...user,
          profileImage: response?.user?.userImage,
          userName: response?.user?.name,
          balance: response?.balance,
        })
      }
    }
    catch (error) {
      const errorMessage = useHandleError(error)
      Toast.show(errorMessage, Toast.LONG)
      setUser(null)
    }
    finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    GetUserProfile()
  }, [])

  useEffect(() => {
    if (fontsLoaded && !loading) {
      HideScreen()
    }
  }, [fontsLoaded])


  if (!fontsLoaded) {
    return null;
  }
  if (FontError) {
    return null;
  }


  return (
    <GestureHandlerRootView style={{
      flex: 1,
      backgroundColor: colorScheme === 'dark' ? '#121417' : '#fff',
    }} >
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} animated={true} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={!user?.accessToken} >
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          </Stack.Protected>
          <Stack.Protected guard={!!user?.accessToken} >
            <Stack.Screen name="(app)" options={{ headerShown: false }} />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
