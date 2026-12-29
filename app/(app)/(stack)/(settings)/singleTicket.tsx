import { useColorScheme } from '@/hooks/use-color-scheme';
import SimpleHeader from '@/components/ui/SimpleHeader'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import { Ionicons } from '@expo/vector-icons'
import React, { useEffect, useRef, useState } from 'react'
import {
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native'
import {
    responsiveFontSize,
    responsiveHeight,
    responsiveWidth
} from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const SingleTicket = () => {
    const colorScheme = useColorScheme()
    const insets = useSafeAreaInsets()
    const inputRef = useRef<TextInput>(null)

    const [behavior, setBehavior] = useState<"padding" | undefined>("padding");

    useEffect(() => {
        const showListener = Keyboard.addListener("keyboardDidShow", () => {
            setBehavior("padding");
        });
        const hideListener = Keyboard.addListener("keyboardDidHide", () => {
            setBehavior(undefined);
        });

        return () => {
            showListener.remove();
            hideListener.remove();
        };
    }, []);

    const [messages, setMessages] = useState([
        { id: 1, text: 'Hello! How can I help you today?', from: 'support' },
        { id: 2, text: 'Hi, I am having trouble with my last payment.', from: 'user' },
        { id: 3, text: 'Sure! Could you please share your order ID?', from: 'support' },
    ])

    const [input, setInput] = useState('')

    const handleSend = () => {
        if (input.trim().length === 0) return
        const newMessage = { id: Date.now(), text: input, from: 'user' }
        setMessages([...messages, newMessage])
        setInput('')
    }



    return (
        <View
            style={{
                flex: 1,
                backgroundColor: Colors[colorScheme ?? 'dark'].background,
                paddingTop: insets.top,
                paddingBottom: insets.bottom,
            }}
        >
            <SimpleHeader name="Single Ticket" />
            <KeyboardAvoidingView
                style={{ flex: 1, }}
                behavior={Platform.OS === "android" ? behavior : undefined}
            >
                <ScrollView
                    contentContainerStyle={{
                        padding: responsiveWidth(2),
                        paddingBottom: responsiveHeight(2),
                    }}
                >
                    {messages.map((msg) => (
                        <View
                            key={msg.id}
                            style={{
                                alignSelf: msg.from === 'user' ? 'flex-end' : 'flex-start',
                                backgroundColor:
                                    msg.from === 'user'
                                        ? Colors[colorScheme ?? 'dark'].tint
                                        : "#eee",
                                paddingVertical: responsiveHeight(1.2),
                                paddingHorizontal: responsiveWidth(4),
                                borderRadius: 10,
                                borderBottomRightRadius:
                                    msg.from === 'user' ? 0 : 10,
                                borderBottomLeftRadius:
                                    msg.from === 'user' ? 10 : 0,
                                marginBottom: responsiveHeight(1.2),
                                maxWidth: '80%',
                            }}
                        >
                            <Text
                                style={{
                                    color:
                                        msg.from === 'user'
                                            ? Colors[colorScheme ?? 'dark'].background
                                            : Colors[colorScheme ?? 'dark'].text,
                                    fontSize: responsiveFontSize(1.9),
                                    fontFamily: Outfit.Regular,
                                }}
                            >
                                {msg.text}
                            </Text>
                        </View>
                    ))}
                </ScrollView>
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingHorizontal: responsiveWidth(4),
                        paddingVertical: responsiveHeight(1),
                    }}
                >
                    <TextInput
                        ref={inputRef}

                        placeholder="Type your message..."
                        placeholderTextColor={Colors[colorScheme ?? 'dark'].text + '80'}
                        value={input}
                        onChangeText={setInput}
                        style={{
                            flex: 1,
                            height: responsiveHeight(6),
                            borderRadius: 20,
                            borderWidth: 2,
                            borderColor: Colors[colorScheme ?? 'dark'].tint + '77',
                            paddingHorizontal: responsiveWidth(4),
                            color: Colors[colorScheme ?? 'dark'].text,
                            fontSize: responsiveFontSize(2),
                            marginRight: responsiveWidth(2),
                            fontFamily: Outfit.Regular
                        }}
                    />
                    <TouchableOpacity
                        onPress={handleSend}
                        style={{
                            height: responsiveHeight(6),
                            width: responsiveHeight(6),
                            borderRadius: responsiveHeight(3),
                            backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <Ionicons name="send" size={responsiveFontSize(3)} color="#fff" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    )
}

export default SingleTicket
