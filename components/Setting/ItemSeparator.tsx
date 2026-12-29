import { useColorScheme } from "@/hooks/use-color-scheme"
import { View, ViewStyle } from "react-native"

const ItemSeparator = ({ styles }: {
    styles?: ViewStyle
}) => {
    const colorScheme = useColorScheme()
    return (
        <View style={[{
            height: 0.7,
            width: "90%",
            backgroundColor: colorScheme === "dark" ? "#2D323B" : "#D1D5DB",
            borderRadius: 50,
        }, styles]} />
    )
}

export default ItemSeparator
