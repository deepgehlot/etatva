import { Outfit } from "@/constants/outfit"
import { Image } from "expo-image"
import { Text, TouchableOpacity } from "react-native"
import { responsiveFontSize } from "react-native-responsive-dimensions"

const SettingItem = ({ name, icon, onPress }: { name: string, icon: any, onPress: () => void }) => {
    return (
        <TouchableOpacity
            activeOpacity={.8}
            onPress={onPress}
            style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                paddingHorizontal: 10,
                position: "relative",
                width: "100%",
                paddingVertical: 15
            }} >
            {icon}
            <Text style={{
                fontSize: responsiveFontSize(1.9),
                textAlign: "center",
                color: "#000",
                fontFamily: Outfit.Regular,
            }} >{name}</Text>
            <Image
                source={require("@/assets/images/SVG/settingArrow.svg")}
                style={{
                    position: "absolute",
                    right: 0,
                    height: 20,
                    width: 20,
                    marginVertical: "auto"

                }} />
        </TouchableOpacity>
    )
}

export default SettingItem