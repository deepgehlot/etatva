import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme'; // Adjust path as needed
import React, { useEffect, useRef } from 'react';
import {
    Animated,
    DimensionValue,
    StyleProp,
    View,
    ViewStyle
} from 'react-native';

interface SkeletonItemProps {
    width: DimensionValue;
    height: DimensionValue;
    borderRadius?: number;
    style?: StyleProp<ViewStyle>;
}

export default function ChargerHistoryCardSkeleton() {
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? 'dark';


    const opacity = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0.3,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        );
        animation.start();
        return () => animation.stop();
    }, [opacity]);

    // 3. Typed Helper Component
    const SkeletonItem = ({ width, height, borderRadius = 4, style }: SkeletonItemProps) => (
        <Animated.View
            style={[
                {
                    width,
                    height,
                    borderRadius,
                    backgroundColor: Colors[colorScheme ?? "dark"].SkeltonColors,
                    opacity: opacity,
                },
                style
            ]}
        />
    );

    return (
        <View
            style={{
                backgroundColor: Colors[colorScheme ?? "dark"].SkeltonBackground,
                borderRadius: 16,
                padding: 14,
                shadowColor: Colors[theme].text,
                shadowOpacity: 0.08,
                shadowRadius: 6,
                elevation: 2,
                marginVertical: 6,
                marginHorizontal: 20,
            }}
        >
            {/* Header Section */}
            <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12
            }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    {/* Icon Circle */}
                    <SkeletonItem width={40} height={40} borderRadius={20} />

                    {/* Name and ID */}
                    <View style={{ gap: 6 }}>
                        <SkeletonItem width={120} height={16} />
                        <SkeletonItem width={80} height={12} />
                    </View>
                </View>

                {/* Status Badge */}
                <SkeletonItem width={60} height={22} borderRadius={12} />
            </View>

            {/* Vehicle Info Box */}
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#F8F9FA', // Optional: You might want to theme this too
                padding: 8,
                borderRadius: 8,
                marginBottom: 12,
                gap: 8
            }}>
                <SkeletonItem width={14} height={14} borderRadius={2} />
                <SkeletonItem width={100} height={14} />
            </View>

            {/* Session Details Rows */}
            <View style={{ gap: 12, marginBottom: 12 }}>
                {/* Row 1: Energy */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <SkeletonItem width={90} height={12} />
                    <SkeletonItem width={60} height={12} />
                </View>

                {/* Row 2: Duration */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <SkeletonItem width={60} height={12} />
                    <SkeletonItem width={50} height={12} />
                </View>

                {/* Row 3: Rate */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <SkeletonItem width={40} height={12} />
                    <SkeletonItem width={70} height={12} />
                </View>
            </View>

            {/* Cost Footer */}
            <View style={{
                borderTopWidth: 1,
                borderTopColor: '#E0E0E0',
                paddingTop: 12,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                {/* Total Cost */}
                <View style={{ gap: 4 }}>
                    <SkeletonItem width={50} height={10} />
                    <SkeletonItem width={80} height={20} />
                </View>

                {/* Date/Session ID */}
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <SkeletonItem width={70} height={10} />
                    <SkeletonItem width={90} height={10} />
                </View>
            </View>
        </View>
    );
}