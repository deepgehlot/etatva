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

// 1. Reusable Skeleton Item Interface
interface SkeletonItemProps {
    width: DimensionValue;
    height: DimensionValue;
    borderRadius?: number;
    style?: StyleProp<ViewStyle>;
}

export default function WalletHistorySkeleton() {
    const colorScheme = useColorScheme();
    const theme = colorScheme ?? 'dark';

    // Safe color access
    const skeletonColor = (Colors[theme] as any).someNewLightSkeltonColors ?? '#E1E9EE';
    const cardBackground = Colors[theme].background;

    // 2. Pulse Animation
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

    // 3. Helper Component
    const SkeletonItem = ({ width, height, borderRadius = 4, style }: SkeletonItemProps) => (
        <Animated.View
            style={[
                {
                    width,
                    height,
                    borderRadius,
                    backgroundColor: skeletonColor,
                    opacity: opacity,
                },
                style
            ]}
        />
    );

    return (
        <View
            style={{
                backgroundColor: cardBackground,
                borderRadius: 16,
                padding: 16,
                marginVertical: 6,
                marginHorizontal: 20,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                shadowColor: Colors[theme].text,
                shadowOpacity: 0.05,
                shadowRadius: 10,
                elevation: 2,
                borderWidth: 1,
                borderColor: Colors[theme].tint
            }}
        >
            {/* Left Side: Icon & Details */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>

                {/* Icon Circle Skeleton */}
                <SkeletonItem width={44} height={44} borderRadius={22} />

                {/* Text Lines Skeleton */}
                <View style={{ flex: 1, gap: 6 }}>
                    {/* Title ("Money Added") */}
                    <SkeletonItem width={100} height={16} borderRadius={4} />

                    {/* Date & Time */}
                    <SkeletonItem width={120} height={12} borderRadius={4} />

                    {/* Payment Method / ID */}
                    <SkeletonItem width={80} height={10} borderRadius={4} />
                </View>
            </View>

            {/* Right Side: Amount & Badge */}
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
                {/* Amount */}
                <SkeletonItem width={70} height={16} borderRadius={4} />

                {/* Status Badge */}
                <SkeletonItem width={50} height={14} borderRadius={6} />
            </View>
        </View>
    );
}