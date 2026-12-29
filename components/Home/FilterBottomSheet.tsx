import { useColorScheme } from '@/hooks/use-color-scheme';
import { Outfit } from "@/constants/outfit";
import { Colors } from "@/constants/theme";
import useUIStore from "@/store/ui.store";
import {
    AntDesign,
    Feather,
    FontAwesome6,
    MaterialCommunityIcons,
} from "@expo/vector-icons";
import BottomSheet, {
    BottomSheetBackdrop,
    BottomSheetView,
} from "@gorhom/bottom-sheet";
import BlurView from "@sbaiahmed1/react-native-blur";

import React, {
    forwardRef,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";
import {
    BackHandler,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import {
    responsiveFontSize,
    responsiveHeight,
    responsiveWidth,
} from "react-native-responsive-dimensions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ItemSeparator from "../Setting/ItemSeparator";

interface FilterBottomSheetProps {
    isVisible: boolean;
    onClose: () => void;
    onApply: (filters: SelectedFilters) => void;
}

export interface SelectedFilters {
    radiusKm?: number;
    chargerType?: string;
    minPower?: number;
    maxPower?: number;
    status?: string;
    onlyFavorites?: boolean;
}

const filterCategories = [
    {
        id: "radiusKm",
        name: "Distance",
        icon: <FontAwesome6 name="location-dot" size={14} color="black" />,
    },
    {
        id: "chargerType",
        name: "Charger Type",
        icon: (
            <MaterialCommunityIcons name="ev-plug-ccs2" size={14} color="black" />
        ),
    },
    {
        id: "minPower",
        name: "Min Power",
        icon: <Feather name="zap" size={14} color="black" />,
    },
    {
        id: "maxPower",
        name: "Max Power",
        icon: <Feather name="zap-off" size={14} color="black" />,
    },
    {
        id: "status",
        name: "Status",
        icon: <Feather name="activity" size={14} color="black" />,
    },
    {
        id: "onlyFavorites",
        name: "Favorites",
        icon: <AntDesign name="heart" size={14} color="black" />,
    },
];

const filterOptions: Record<string, { id: string; name: string }[]> = {
    radiusKm: [
        { id: "3", name: "3 km" },
        { id: "5", name: "5 km" },
        { id: "10", name: "10 km" },
    ],
    chargerType: [
        { id: "BOTH", name: "Both" },
        { id: "AC", name: "AC" },
        { id: "DC", name: "DC" },
    ],
    minPower: [
        { id: "10", name: "10 kW" },
        { id: "20", name: "20 kW" },
        { id: "30", name: "30 kW" },
        { id: "40", name: "40 kW" },
        { id: "50", name: "50 kW" },
        { id: "60", name: "60 kW" },
    ],
    maxPower: [
        { id: "10", name: "10 kW" },
        { id: "20", name: "20 kW" },
        { id: "30", name: "30 kW" },
        { id: "40", name: "40 kW" },
        { id: "50", name: "50 kW" },
        { id: "60", name: "60 kW" },
        { id: "100", name: "100 kW+" },
    ],
    status: [{ id: "AVAILABLE", name: "Available Only" }],
    onlyFavorites: [{ id: "true", name: "Show Favorites Only" }],
};

const FilterBottomSheet = forwardRef<BottomSheet, FilterBottomSheetProps>(
    ({ isVisible, onClose, onApply }, ref) => {
        const colorScheme = useColorScheme();
        const { setIsFilterSheetOpen } = useUIStore();
        const insets = useSafeAreaInsets();

        const snapPoints = useMemo(() => ["75%"], []);

        const [activeCategory, setActiveCategory] = useState("radiusKm");
        const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({
            radiusKm: 5,
            chargerType: "",
            status: "",
            onlyFavorites: false,
        });

        const toggleSelection = (category: string, optionId: string) => {
            setSelectedFilters((prev) => {
                const newState = { ...prev };

                if (category === "radiusKm") {
                    newState.radiusKm = parseInt(optionId);
                } else if (category === "chargerType") {
                    newState.chargerType = optionId === "BOTH" ? "" : optionId;
                } else if (category === "minPower") {
                    newState.minPower = parseInt(optionId);
                } else if (category === "maxPower") {
                    newState.maxPower = parseInt(optionId);
                } else if (category === "status") {
                    newState.status = prev.status === optionId ? "" : optionId;
                } else if (category === "onlyFavorites") {
                    newState.onlyFavorites = !prev.onlyFavorites;
                }

                return newState;
            });
        };

        const isSelected = (category: string, optionId: string) => {
            if (category === "radiusKm") {
                return selectedFilters.radiusKm?.toString() === optionId;
            } else if (category === "chargerType") {
                if (optionId === "BOTH") {
                    return selectedFilters.chargerType === "";
                }
                return selectedFilters.chargerType === optionId;
            } else if (category === "minPower") {
                return selectedFilters.minPower?.toString() === optionId;
            } else if (category === "maxPower") {
                return selectedFilters.maxPower?.toString() === optionId;
            } else if (category === "status") {
                return selectedFilters.status === optionId;
            } else if (category === "onlyFavorites") {
                return selectedFilters.onlyFavorites && optionId === "true";
            }
            return false;
        };

        // --- Clear All ---
        const clearAllFilters = () => {
            setSelectedFilters({
                radiusKm: 5,
                chargerType: "",
                status: "",
                onlyFavorites: false,
            });
        };

        const handleApply = () => {
            onApply(selectedFilters);
            onClose();
        };

        const renderBackdrop = useCallback(
            (props: any) => (
                <BottomSheetBackdrop
                    {...props}
                    style={{
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        position: "absolute",
                        backgroundColor: "transparent",
                    }}
                    animatedIndex={-1}
                    disappearsOnIndex={2}
                    appearsOnIndex={-1}
                >
                    <BlurView
                        type="liquidGlass"
                        glassType="regular"
                        glassTintColor="#007AFF"
                        glassOpacity={25}
                        blurAmount={20}
                        blurType="dark"
                        style={{
                            flex: 1,
                            backgroundColor: "rgba(4, 2, 34, 0.3)",
                        }}
                    />
                </BottomSheetBackdrop>
            ),
            [],
        );

        useEffect(() => {
            const backAction = () => {
                if (isVisible) {
                    onClose();
                    return true;
                }
                return false;
            };

            const backHandler = BackHandler.addEventListener(
                "hardwareBackPress",
                backAction,
            );

            return () => backHandler.remove();
        }, [isVisible, onClose]);

        const renderHeader = () => (
            <View style={styles.headerContainer}>
                <TouchableOpacity onPress={onClose}>
                    <Feather name="arrow-left" size={24} color={Colors[colorScheme ?? "dark"].text} />
                </TouchableOpacity>
                <Text
                    style={[
                        styles.headerTitle,
                        {
                            color: Colors[colorScheme ?? "dark"].text,
                            fontFamily: Outfit.Medium,
                        },
                    ]}
                >
                    Filters
                </Text>
                <TouchableOpacity onPress={clearAllFilters}>
                    <Text
                        style={[
                            styles.clearAllText,
                            { color: Colors[colorScheme ?? "dark"].tint },
                        ]}
                    >
                        Clear all
                    </Text>
                </TouchableOpacity>
            </View>
        );

        const renderCategories = () => (
            <View
                style={[
                    styles.categoryContainer,
                    {
                        backgroundColor: Colors[colorScheme ?? "dark"].secondaryBackground,
                        height: "100%",
                    },
                ]}
            >
                <ScrollView showsVerticalScrollIndicator={false}>
                    {filterCategories.map((category) => {
                        const isActive = category.id === activeCategory;
                        return (
                            <TouchableOpacity
                                key={category.id}
                                style={[
                                    styles.categoryItem,
                                    isActive && {
                                        backgroundColor: Colors[colorScheme ?? "dark"].background,
                                    },
                                ]}
                                onPress={() => setActiveCategory(category.id)}
                            >
                                {category?.icon}
                                <Text
                                    style={[
                                        styles.categoryText,
                                        isActive
                                            ? {
                                                color: Colors[colorScheme ?? "dark"].tint,
                                                fontFamily: Outfit.SemiBold,
                                            }
                                            : {
                                                color: Colors[colorScheme ?? "dark"].text,
                                                fontFamily: Outfit.Medium,
                                            },
                                    ]}
                                >
                                    {category.name}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>
        );

        const renderOptions = () => {
            const categoryName =
                filterCategories.find((c: any) => c.id === activeCategory)?.name ||
                "Select Options";
            const options = filterOptions[activeCategory] || [];

            return (
                <View style={styles.optionsContainer}>
                    <Text
                        style={[
                            styles.optionsTitle,
                            {
                                fontFamily: Outfit.Medium,
                                color: Colors[colorScheme ?? "dark"].text,
                            },
                        ]}
                    >
                        Select {categoryName}
                    </Text>
                    <View>
                        {options.map((option: any) => {
                            const selected = isSelected(activeCategory, option.id);
                            return (
                                <TouchableOpacity
                                    key={option.id}
                                    style={[
                                        styles.optionBox,
                                        {
                                            backgroundColor:
                                                Colors[colorScheme ?? "dark"].secondaryBackground,
                                        },
                                        selected && {
                                            backgroundColor: Colors[colorScheme ?? "dark"].tint,
                                            borderColor: Colors[colorScheme ?? "dark"].tint,
                                        },
                                    ]}
                                    onPress={() => toggleSelection(activeCategory, option.id)}
                                >
                                    <View
                                        style={[
                                            styles.optionIcon,
                                            selected && { backgroundColor: "rgba(255,255,255,0.2)" },
                                        ]}
                                    >
                                        {selected && (
                                            <FontAwesome6
                                                name="check"
                                                size={responsiveFontSize(1.5)}
                                                color="#ffffffff"
                                            />
                                        )}
                                    </View>
                                    <Text
                                        style={[
                                            styles.optionText,
                                            selected
                                                ? {
                                                    color: Colors[colorScheme ?? "dark"].background,
                                                    fontFamily: Outfit.Medium,
                                                }
                                                : {
                                                    color: Colors[colorScheme ?? "dark"].text,
                                                    fontFamily: Outfit.Regular,
                                                },
                                        ]}
                                    >
                                        {option.name}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            );
        };

        const renderFooter = () => (
            <View
                style={{
                    backgroundColor: Colors[colorScheme ?? "dark"].background,
                    position: "absolute",
                    paddingHorizontal: 20,
                    paddingTop: 10,
                    bottom: 0,
                    left: 0,
                    right: 0,
                    alignItems: "center",
                    justifyContent: "flex-end",
                }}
            >
                <TouchableOpacity
                    style={[
                        styles.footerButton,
                        { backgroundColor: Colors[colorScheme ?? "dark"].tint },
                    ]}
                    onPress={handleApply}
                >
                    <Text
                        style={[
                            styles.footerButtonText,
                            {
                                fontFamily: Outfit.SemiBold,
                                color: Colors[colorScheme ?? "dark"].background,
                            },
                        ]}
                    >
                        Show Charging Points
                    </Text>
                </TouchableOpacity>
                <View
                    style={{
                        height: insets?.bottom,
                    }}
                />
            </View>
        );

        return (
            <BottomSheet
                ref={ref}
                index={-1}
                snapPoints={snapPoints}
                enableOverDrag
                enablePanDownToClose
                onChange={(index) => {
                    if (index === -1) {
                        setIsFilterSheetOpen(false);
                    }
                }}
                backdropComponent={isVisible ? renderBackdrop : undefined}
                backgroundStyle={{
                    borderTopLeftRadius: 30,
                    borderTopRightRadius: 30,
                    elevation: 30,
                    backgroundColor: Colors[colorScheme ?? "dark"].background,
                }}
                handleIndicatorStyle={{ backgroundColor: "#ccc" }}
            >
                <BottomSheetView style={[styles.bottomSheetContainer]}>
                    {renderHeader()}
                    <ItemSeparator
                        styles={{
                            width: "100%",
                        }}
                    />
                    <View style={styles.mainContent}>
                        {renderCategories()}
                        {renderOptions()}
                    </View>
                    {renderFooter()}
                </BottomSheetView>
            </BottomSheet>
        );
    },
);

// --- Styles ---
const styles = StyleSheet.create({
    bottomSheetContainer: {
        flex: 1,
        paddingTop: responsiveHeight(2),
        height: responsiveHeight(70),
        position: "relative",
    },
    headerContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: responsiveHeight(2),
        paddingHorizontal: responsiveWidth(4),
        position: "relative"
    },
    headerTitle: {
        fontSize: responsiveFontSize(2.5),
    },
    clearAllText: {
        fontSize: responsiveFontSize(1.8),
    },
    mainContent: {
        flex: 1,
        flexDirection: "row",
    },
    categoryContainer: {
        width: responsiveWidth(35),
    },
    categoryItem: {
        paddingVertical: responsiveHeight(2),
        paddingHorizontal: responsiveWidth(3),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: 5,
    },
    categoryText: {
        fontSize: responsiveFontSize(1.6),
    },
    optionsContainer: {
        flex: 1,
        paddingLeft: responsiveWidth(3),
        paddingTop: responsiveHeight(2),
    },
    optionsTitle: {
        fontSize: responsiveFontSize(2),
        marginBottom: responsiveHeight(2),
    },
    optionBox: {
        borderRadius: 5,
        marginVertical: responsiveWidth(1),
        marginRight: responsiveWidth(2),
        padding: responsiveWidth(2),
        alignItems: "center",
        justifyContent: "flex-start",
        gap: 10,
        flexDirection: "row",
        borderWidth: 1,
        borderColor: "transparent",
    },
    optionIcon: {
        width: responsiveWidth(5),
        height: responsiveWidth(5),
        borderRadius: 4,
        backgroundColor: "rgba(0,0,0,0.1)",
        justifyContent: "center",
        alignItems: "center",
    },
    optionText: {
        fontSize: responsiveFontSize(1.7),
    },
    footerButton: {
        paddingVertical: responsiveHeight(2),
        width: responsiveWidth(80),
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    footerButtonText: {
        color: "#fff",
        fontSize: responsiveFontSize(2),
    },
});

export default FilterBottomSheet;
