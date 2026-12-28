import { Stack } from 'expo-router'
import React from 'react'

const _layout = () => {
    return (
        <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="help" options={{ headerShown: false }} />
            <Stack.Screen name="faq" options={{ headerShown: false }} />
            <Stack.Screen name="addMoney" options={{ headerShown: false }} />
            <Stack.Screen name="allTicket" options={{ headerShown: false }} />
            <Stack.Screen name="createTicket" options={{ headerShown: false }} />
            <Stack.Screen name="singleTicket" options={{ headerShown: false }} />
            <Stack.Screen name="favoriteStationsList" options={{ headerShown: false }} />
            <Stack.Screen name="editProfile" options={{ headerShown: false }} />
            <Stack.Screen name="razorpayCheckout" options={{ headerShown: false }} />
            <Stack.Screen name="contectUs" options={{ headerShown: false }} />
        </Stack>
    )
}

export default _layout