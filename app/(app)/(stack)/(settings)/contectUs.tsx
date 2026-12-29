import { useColorScheme } from '@/hooks/use-color-scheme';
import ItemSeparator from '@/components/Setting/ItemSeparator'
import SettingItem from '@/components/Setting/SettingItem'
import SimpleHeader from '@/components/ui/SimpleHeader'
import { Colors } from '@/constants/theme'
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import React from 'react'
import { Linking, View } from 'react-native'
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const ContectUS = () => {
    const inset = useSafeAreaInsets()
    const colorScheme = useColorScheme()

    const openMessagingApp = (phoneNumber: string) => {
        const url = `sms:${phoneNumber}`;

        Linking.canOpenURL(url).then(supported => {
            if (!supported) {
                console.log('Unsupported url:', url);
            } else {
                return Linking.openURL(url);
            }
        }).catch(err => console.error('An error occurred', err));
    };
    return (
        <View style={{ flex: 1, backgroundColor: Colors[colorScheme ?? 'dark'].background, paddingTop: inset.top }}>
            <SimpleHeader name="Contact Us" />
            <View style={{
                width: responsiveWidth(90),
                marginHorizontal: "auto",
                alignItems: "center",
                marginTop: responsiveHeight(1),
            }} >
                <SettingItem
                    icon={<MaterialCommunityIcons name="email-outline" size={24} color={Colors[colorScheme ?? 'dark'].text} />}
                    name="Email"
                    onPress={() => Linking.openURL("mailto:sales@matrios.in")} />
                <ItemSeparator />
                <SettingItem
                    icon={<MaterialCommunityIcons name="whatsapp" size={24} color={Colors[colorScheme ?? 'dark'].text} />}
                    name="Whatsapp"
                    onPress={() => Linking.openURL("https://wa.me/+919929919936")} />
                <ItemSeparator />
                <SettingItem
                    icon={<Ionicons name="chatbubbles-outline" size={24} color={Colors[colorScheme ?? 'dark'].text} />}
                    name="Message"
                    onPress={() => openMessagingApp("+919929919936")} />
            </View>
        </View>
    )
}

export default ContectUS