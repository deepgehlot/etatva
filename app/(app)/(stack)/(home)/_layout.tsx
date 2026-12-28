import { Stack } from 'expo-router'
import React from 'react'

const _layout = () => {
    return (
        <Stack>
            <Stack.Screen name="singleStationDetails" options={{ headerShown: false }} />
            <Stack.Screen name="chargerMapAndList" options={{ headerShown: false }} />
            <Stack.Screen name="addReview" options={{ headerShown: false }} />
            <Stack.Screen name="estimatedCost" options={{ headerShown: false }} />
            <Stack.Screen name="VehicleCharging" options={{ headerShown: false }} />
            <Stack.Screen name="searchLocation" options={{ headerShown: false }} />
            <Stack.Screen name="PlugConnector" options={{ headerShown: false }} />
        </Stack>
    )
}

export default _layout