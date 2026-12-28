import { Stack } from 'expo-router'
import React from 'react'

const _layout = () => {

    return (
        <Stack screenOptions={{ headerShown: false }} initialRouteName='index'>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(stack)" options={{ headerShown: false }} />
        </Stack>
    )
}

export default _layout