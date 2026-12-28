import SliderFour from '@/components/AuthComponents/sliderFour';
import SliderOne from '@/components/AuthComponents/sliderOne';
import SliderThree from '@/components/AuthComponents/sliderThree';
import SliderTwo from '@/components/AuthComponents/sliderTwo';
import { router } from 'expo-router';
import React, { useRef } from 'react';
import { FlatList, Text, View } from 'react-native';

const data = [
    { id: 1, type: 'one', title: 'Welcome Screen' },
    { id: 2, type: 'two', title: 'Login Info' },
    { id: 3, type: 'three', title: 'Get Started' },
    { id: 4, type: 'four', title: 'Go To Login' },
];

const index = () => {

    const flatListRef = useRef<FlatList>(null);

    const handleNext = (index: number) => {
        if (flatListRef.current) {
            flatListRef.current.scrollToIndex({
                index: index + 1,
                animated: true,
            });
        }
    };


    const renderItem = ({ item, index }: { item: any, index: number }) => {
        switch (item.type) {
            case 'one':
                return <SliderOne onNext={() => handleNext(index)} />;
            case 'two':
                return <SliderTwo onNext={() => handleNext(index)} />;
            case 'three':
                return <SliderThree onNext={() => handleNext(index)} />;
            case 'four':
                return <SliderFour onNext={() => router.push("/(auth)/login")} />;
            default:
                return (
                    <View>
                        <Text>Unknown type</Text>
                    </View>
                );
        }
    }
    return (
        <FlatList
            ref={flatListRef}
            data={data}
            renderItem={renderItem}
            keyExtractor={(item) => item?.id?.toString()}
            showsVerticalScrollIndicator={false}
            horizontal={true}
            pagingEnabled={true}
            bounces={true}
            scrollEnabled={false}
        />
    )
}

export default index