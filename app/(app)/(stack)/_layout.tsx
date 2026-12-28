import { Stack } from 'expo-router'
import React from 'react'

const _layout = () => {
    return (
        <Stack>
            <Stack.Screen name="(home)" options={{ headerShown: false }} />
            <Stack.Screen name="(settings)" options={{ headerShown: false }} />
            <Stack.Screen name="(ManageVehicle)" options={{ headerShown: false }} />
        </Stack>
    )
}

export default _layout