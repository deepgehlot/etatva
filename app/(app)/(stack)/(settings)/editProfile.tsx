import { useColorScheme } from '@/hooks/use-color-scheme';
import { AllAPI, token } from '@/API/API'
import { useHandleError } from '@/components/CommonFunctions/useHandleError'
import SimpleHeader from '@/components/ui/SimpleHeader'
import { Outfit } from '@/constants/outfit'
import { Colors } from '@/constants/theme'
import useUserStore from '@/store/auth.store'
import { AntDesign, Feather, MaterialIcons } from '@expo/vector-icons'
import axios from 'axios'
import { Image } from 'expo-image'
import * as ImagePicker from 'expo-image-picker'
import { router } from 'expo-router'
import React, { useState } from 'react'
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { responsiveFontSize, responsiveWidth } from 'react-native-responsive-dimensions'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Toast from 'react-native-simple-toast'

const EditProfile = () => {
    const colorScheme = useColorScheme()
    const inset = useSafeAreaInsets()
    const { user, setUser } = useUserStore()

    const [loading, setLoading] = useState(false)

    const [username, setUsername] = useState<string | undefined | null>(user?.userName)
    const [previewImage, setPreviewImage] = useState<string | undefined | null>(user?.profileImage)
    const [selectedImage, setSelectedImage] = useState<string | undefined | null>(null)
    const [imageType, setImageType] = useState<string | undefined | null>("")


    const pickImage = async () => {

        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Toast.show("Permission to access the media library is required.", Toast.LONG)
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        console.log(result);

        if (!result.canceled) {
            setImageType(result?.assets?.[0]?.mimeType)
            setSelectedImage(result?.assets?.[0]?.uri);
            setPreviewImage(result?.assets?.[0]?.uri);
        }
    };


    const handleUpdateProfile = async () => {
        if (!user?.userId) return
        if (!username && !selectedImage) {
            Toast.show("Please enter a username or upload a profile image", Toast.LONG)
            return
        }

        let formData = new FormData();
        if (username) {
            formData.append('username', username);
        }
        if (selectedImage) {
            formData.append('profileImage', {
                uri: selectedImage,
                name: `image-${Date.now()}.${imageType?.split("/")[1]}`,
                type: imageType
            } as any);
        }
        setLoading(true)
        try {
            const { data: response } = await axios.patch(AllAPI.UpdateProfileDetails.url.replace(":UserID", user?.userId), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
            })
            console.log({ response });

            const image = response?.user?.profileImage
            const name = response?.user?.username
            setUser({
                ...user,
                userName: name,
                profileImage: image,
            })
            Toast.show("Profile updated successfully", Toast.LONG)
            router.back()
        } catch (error) {
            const err = useHandleError(error)
            Toast.show(err, Toast.LONG)
            console.log(error)
        }
        finally {
            setLoading(false)
        }
    }


    return (
        <View style={{
            paddingTop: inset.top,
            backgroundColor: Colors[colorScheme ?? 'dark'].secondaryBackground,
            flex: 1,
        }} >
            <SimpleHeader name="Edit Profile" />

            <ScrollView
                contentContainerStyle={{
                    flexGrow: 1,
                    paddingHorizontal: 20,
                    paddingVertical: 30,
                }}
                showsVerticalScrollIndicator={false}
            >
                {/* Profile Image Section */}
                <View style={{
                    alignItems: 'center',
                    marginBottom: 40,
                }}>
                    <View style={{
                        position: 'relative',
                        marginBottom: 15,
                    }}>
                        <View style={{
                            width: responsiveWidth(35),
                            height: responsiveWidth(35),
                            borderRadius: responsiveWidth(17.5),
                            backgroundColor: '#fff',
                            justifyContent: 'center',
                            alignItems: 'center',
                            overflow: 'hidden',
                            borderWidth: 4,
                            borderColor: Colors[colorScheme ?? 'dark'].tint,
                            shadowColor: Colors[colorScheme ?? "dark"].text,
                            shadowOpacity: 0.15,
                            shadowRadius: 10,
                            elevation: 5,
                        }}>
                            {previewImage ? (
                                <Image
                                    source={{ uri: previewImage }}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                    }}
                                    contentFit='cover'
                                />
                            ) : (
                                <Image
                                    source={require('@/assets/images/SVG/user.svg')}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                    }}
                                    contentFit='contain'
                                />
                            )}
                        </View>

                        {/* Edit Icon Button */}
                        <TouchableOpacity
                            onPress={pickImage}
                            activeOpacity={0.7}
                            style={{
                                position: 'absolute',
                                bottom: 0,
                                right: 0,
                                backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                                width: 45,
                                height: 45,
                                borderRadius: 22.5,
                                justifyContent: 'center',
                                alignItems: 'center',
                                borderWidth: 3,
                                borderColor: '#fff',
                                shadowColor: '#000',
                                shadowOpacity: 0.2,
                                shadowRadius: 5,
                                elevation: 5,
                            }}
                        >
                            <MaterialIcons name="photo-camera" size={22} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    <Text style={{
                        fontSize: responsiveFontSize(1.8),
                        color: Colors[colorScheme ?? 'dark'].icon,
                        fontFamily: Outfit.Regular,
                        textAlign: 'center',
                    }}>
                        Tap the camera icon to change photo
                    </Text>
                </View>

                {/* Username Input Section */}
                <View style={{
                    marginBottom: 30,
                }}>
                    <Text style={{
                        fontSize: responsiveFontSize(2),
                        color: Colors[colorScheme ?? 'dark'].text,
                        fontFamily: Outfit.SemiBold,
                        marginBottom: 10,
                        marginLeft: 5,
                    }}>
                        Username
                    </Text>

                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: Colors[colorScheme ?? 'dark'].background,
                        borderRadius: 15,
                        paddingHorizontal: 15,
                        height: 55,
                        borderWidth: 1,
                        borderColor: colorScheme === 'dark' ? '#2D323B' : '#E0E0E0',
                        shadowColor: Colors[colorScheme ?? "dark"].text,
                        shadowOpacity: 0.05,
                        shadowRadius: 5,
                        elevation: 2,
                    }}>
                        <Feather name="user" size={20} color={Colors[colorScheme ?? 'dark'].icon} style={{ marginRight: 10 }} />
                        <TextInput
                            placeholder="Enter your username"
                            placeholderTextColor="#999"
                            value={username || ''}
                            onChangeText={setUsername}
                            style={{
                                flex: 1,
                                fontSize: 16,
                                color: Colors[colorScheme ?? 'dark'].text,
                                fontFamily: Outfit.Regular,
                            }}
                        />
                    </View>
                </View>

                {/* Mobile Number (Read-only) */}
                <View style={{
                    marginBottom: 30,
                }}>
                    <Text style={{
                        fontSize: responsiveFontSize(2),
                        color: Colors[colorScheme ?? 'dark'].text,
                        fontFamily: Outfit.SemiBold,
                        marginBottom: 10,
                        marginLeft: 5,
                    }}>
                        Mobile Number
                    </Text>

                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#F5F5F5',
                        borderRadius: 15,
                        paddingHorizontal: 15,
                        height: 55,
                        borderWidth: 1,
                        borderColor: '#E0E0E0',
                    }}>
                        <Feather name="phone" size={20} color="#666" style={{ marginRight: 10 }} />
                        <Text style={{
                            flex: 1,
                            fontSize: 16,
                            color: '#999',
                            fontFamily: Outfit.Regular,
                        }}>
                            {user?.mobileNumber || 'Not available'}
                        </Text>
                    </View>
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    onPress={handleUpdateProfile}
                    disabled={loading}
                    activeOpacity={0.8}
                    style={{
                        backgroundColor: Colors[colorScheme ?? 'dark'].tint,
                        borderRadius: 30,
                        height: 55,
                        justifyContent: 'center',
                        alignItems: 'center',
                        flexDirection: 'row',
                        marginTop: 20,
                        shadowColor: Colors[colorScheme ?? 'dark'].tint,
                        shadowOpacity: 0.3,
                        shadowRadius: 10,
                        elevation: 5,
                        opacity: loading ? 0.7 : 1,
                    }}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" size={24} />
                    ) : (
                        <>
                            <Text style={{
                                color: '#fff',
                                fontSize: 18,
                                fontFamily: Outfit.SemiBold,
                                marginRight: 8,
                            }}>
                                Save Changes
                            </Text>
                            <AntDesign name="check" size={20} color="#fff" />
                        </>
                    )}
                </TouchableOpacity>

            </ScrollView>
        </View>
    )
}

export default EditProfile