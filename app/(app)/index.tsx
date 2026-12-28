import useUserStore from '@/store/auth.store'
import { useUserVehiclesStore } from '@/store/useUserVehicles.store'
import { Image } from 'expo-image'
import { Redirect } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'

const index = () => {
    const [isHydrated, setIsHydrated] = useState(false)
    const { user } = useUserStore()
    const { vehicles } = useUserVehiclesStore()

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsHydrated(true)
        }, 100)

        return () => clearTimeout(timer)
    }, [])


    if (!isHydrated || !user?.accessToken) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#2B895E' }}>
                <Image
                    source={require('@/assets/images/SVG/splash.svg')}
                    style={{ width: responsiveWidth(100), height: responsiveHeight(100) }}
                    contentFit='cover'
                />
            </View>
        )
    }

    if (user?.accessToken) {
        if (vehicles?.length > 0) {
            return <Redirect href={"/(app)/(tabs)"} />
        }
        else {
            return <Redirect href={"/(app)/(stack)/(ManageVehicle)/yourVehicles"} />
        }
    }

    return <Redirect href={"/(auth)"} />
}

export default index