import { Stack } from 'expo-router'
import React from 'react'

const _layout = () => {
    return (
        <Stack>
            <Stack.Screen name="yourVehicles" options={{ headerShown: false }} />
            <Stack.Screen name="addNewVehicles" options={{ headerShown: false }} />
            <Stack.Screen name="singleVehicle" options={{ headerShown: false }} />
        </Stack>
    )
}

export default _layout