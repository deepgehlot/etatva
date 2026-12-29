import { useColorScheme } from '@/hooks/use-color-scheme';
import ItemSeparator from '@/components/Setting/ItemSeparator'
import SettingItem from '@/components/Setting/SettingItem'
import SimpleHeader from '@/components/ui/SimpleHeader'
import { Colors } from '@/constants/theme'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { router } from 'expo-router'
import React from 'react'
import { View } from 'react-native'
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const help = () => {
    const inset = useSafeAreaInsets()
    const colorScheme = useColorScheme()
    return (
        <View style={{ flex: 1, backgroundColor: Colors[colorScheme ?? 'dark'].background, paddingTop: inset.top }}>
            <SimpleHeader name="Help" />
            <View style={{
                width: responsiveWidth(90),
                marginHorizontal: "auto",
                alignItems: "center",
                marginTop: responsiveHeight(1),
            }} >
                <SettingItem
                    icon={<MaterialCommunityIcons name="comment-question-outline" size={24} color={Colors[colorScheme ?? 'dark'].text} />}
                    name="FAQ's"
                    onPress={() => router.push("/(app)/(stack)/(settings)/faq")} />
                <ItemSeparator />
                {/* <SettingItem
                    icon={<MaterialCommunityIcons name="ticket-percent-outline" size={24} color="#222" />}
                    name="Raise a Ticket"
                    onPress={() => router.push("/(app)/(stack)/(settings)/allTicket")} />
                <ItemSeparator />
                <SettingItem
                    icon={<Ionicons name="chatbubbles-outline" size={24} color="#000" />}
                    name="Live Chat"
                    onPress={() => router.push("/(app)/(stack)/(settings)/help")} /> */}
            </View>
        </View>
    )
}

export default help