import { View, ViewStyle } from "react-native"

const ItemSeparator = ({ styles }: {
    styles?: ViewStyle
}) => {
    return (
        <View style={[{
            height: .5,
            width: "90%",
            backgroundColor: "#A8D5E2",
            borderRadius: 50,
        }, styles]} />
    )
}

export default ItemSeparator