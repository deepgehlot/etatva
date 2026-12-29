import { useColorScheme } from '@/hooks/use-color-scheme';
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { responsiveFontSize, responsiveHeight, responsiveWidth } from "react-native-responsive-dimensions";

const renderStars = () => {
    const [rating, setRating] = useState(0);
    const colorScheme = useColorScheme();

    const stars = [];
    for (let i = 1; i <= 5; i++) {
        const full = i <= rating;
        const half = !full && i - rating === 0.5;

        stars.push(
            <TouchableOpacity
                key={i}
                activeOpacity={0.7}
                onPress={() => setRating(i)}          // full star tap
                onLongPress={() => setRating(i - 0.5)} // long press = half star
            >
                <Ionicons
                    name={
                        full
                            ? "star"
                            : half
                                ? "star-half"
                                : "star-outline"
                    }
                    size={responsiveWidth(8)}
                    color={Colors[colorScheme ?? "dark"].tint}
                    style={{ marginRight: responsiveWidth(1) }}
                />
            </TouchableOpacity>
        );
    }

    return (
        <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                marginVertical: responsiveHeight(2)
            }}>
            {stars}
            <Text
                style={{
                    marginLeft: responsiveWidth(3),
                    color: Colors[colorScheme ?? "dark"].text,
                    fontFamily: Outfit.Medium,
                    fontSize: responsiveFontSize(2)
                }}
            >
                {rating.toFixed(1)} / 5
            </Text>
        </View>
    );
};

export default renderStars;