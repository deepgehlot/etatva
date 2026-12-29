import { useColorScheme } from '@/hooks/use-color-scheme';
import SimpleHeader from '@/components/ui/SimpleHeader';
import { Outfit } from '@/constants/outfit';
import { Colors } from '@/constants/theme';
import React, { useRef, useState } from 'react';
import { Animated, Easing, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const data = [
    {
        "question": "Can I find a charger and do the charging using the app?",
        "answer": "Yes. You can discover the available chargers from the map section. Click on a nearby station, select a connector and click on 'Charge Now' to start charging your EV."
    },
    {
        "question": "How can I provide feedback on my charging experience?",
        "answer": "You can provide your feedback after the end of a charging session by clicking on 'Add review' on session details page. You can also go to account section and add review against a charging session."
    },
    {
        "question": "How can I edit my account details?",
        "answer": "You can edit your name by navigating to the account section and clicking on edit icon. For any other request, you can contact us at +91-8070743743 or email us at matrios.com"
    },
    {
        "question": "How can I deactivate/ delete my account?",
        "answer": "You can reach out to our customer support at +91-8070743743 or email us at matrios.com with a request to deactivate your account. You can also request for deleting your account from the Account section within the app. Click on edit icon and then select delete account and proceed to submit the request. Our customer support team will reach out to you in 48 hours to help with refund of wallet amount, if applicable."
    },
    {
        "question": "How can I change my registered mobile number?",
        "answer": "To change your mobile number, you can contact us at +91-8070743743 or email us at matrios.com"
    },
    {
        "question": "Whom do I contact in case of issue while charging my vehicle?",
        "answer": "For any issues, you can contact us at +91-8070743743 or email us at matrios.com"
    },
    {
        "question": "I have forgotten my password, how can I reset it?",
        "answer": "matrios.com OTP based authentication. When you verify your mobile phone number for log in, you receive the OTP on the registered mobile number."
    },
    {
        "question": "How can I become a charger host?",
        "answer": "Please email us your queries at matrios.com"
    }
]

const AccordionItem = ({ item, index, expandedIndex, setExpandedIndex }: any) => {
    const animation = useRef(new Animated.Value(0)).current;
    const [contentHeight, setContentHeight] = useState(0);
    const colorScheme = useColorScheme()
    const isOpen = expandedIndex === index;

    React.useEffect(() => {
        Animated.timing(animation, {
            toValue: isOpen ? 1 : 0,
            duration: 250,
            easing: Easing.out(Easing.ease),
            useNativeDriver: false,
        }).start();
    }, [isOpen]);

    // Animate height from 0 to measured content height
    const heightInterpolate = animation.interpolate({
        inputRange: [0, 1],
        outputRange: [0, contentHeight],
    });

    const rotateInterpolate = animation.interpolate({
        inputRange: [0, 1],
        outputRange: ['90deg', '270deg'], // arrow rotation
    });

    return (
        <View
            style={{
                backgroundColor: Colors[colorScheme ?? 'dark'].background,
                borderRadius: 5,
                marginVertical: 6,
                marginHorizontal: 10,
                paddingHorizontal: 12,
                shadowColor: '#888',
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 1,
            }}
        >
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setExpandedIndex(isOpen ? null : index)}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                <Text
                    style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: Colors[colorScheme ?? 'dark'].text,
                        flex: 1,
                        marginRight: 10,
                        paddingVertical: responsiveHeight(1),
                        fontFamily: Outfit.Medium
                    }}
                >
                    {item.question}
                </Text>

                <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
                    <Text style={{ fontSize: 28, color: Colors[colorScheme ?? 'dark'].text }}>›</Text>
                </Animated.View>
            </TouchableOpacity>

            <Animated.View
                style={{
                    overflow: 'hidden',
                    height: heightInterpolate,
                }}
            >
                <View
                    style={{ position: 'absolute', top: 0, left: 0, right: 0 }}
                    onLayout={(e) => {
                        const { height } = e.nativeEvent.layout;
                        setContentHeight(height);
                    }}
                >
                    <Text
                        style={{
                            color: Colors[colorScheme ?? 'dark'].icon,
                            fontSize: 14,
                            paddingBottom: responsiveHeight(1.5),
                            fontFamily: Outfit.Regular
                        }}
                    >
                        {item.answer}
                    </Text>
                </View>
            </Animated.View>
        </View>
    );
};

const FAQ = () => {
    const inset = useSafeAreaInsets()
    const colorScheme = useColorScheme()
    const [expandedIndex, setExpandedIndex] = useState(null);

    return (
        <View style={{ flex: 1, backgroundColor: Colors[colorScheme ?? 'dark'].background, paddingTop: inset.top }}>
            <SimpleHeader name='FAQ' />
            <ScrollView
                showsVerticalScrollIndicator={false}
                style={{
                    flex: 1,
                    backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
                    paddingVertical: 10,
                }}
            >
                {data?.map((item, index) => (
                    <AccordionItem
                        key={index}
                        item={item}
                        index={index}
                        expandedIndex={expandedIndex}
                        setExpandedIndex={setExpandedIndex}
                    />
                ))}
            </ScrollView>
        </View>
    )
}

export default FAQ