'use dom';

import { MapTouchEvent, OlaMaps } from "olamaps-web-sdk";
import React, { useCallback, useEffect } from 'react';

interface OlaMapProps {
    width: number;
    height: number;
    dom: import('expo/dom').DOMProps;
    click: () => void
}

export default function OlaMap({ width, height, click }: OlaMapProps) {
    const mapRef = React.useRef<HTMLDivElement>(null)

    const clickCallBack = useCallback(click, [click])

    useEffect(() => {
        if (!mapRef.current) return

        const olaMaps = new OlaMaps({
            apiKey: "UMGTtNHpc4IhLorDgtuVWIp1B3Kj3OvRxqwCaXhn",
            mode: "3d",
        })

        const myMap = olaMaps.init({
            style: "https://api.olamaps.io/tiles/vector/v1/styles/default-light-standard/style.json",
            container: mapRef.current.id,
            center: [
                73.083141,
                26.342571,
            ],
            zoom: 17.5,

        })

        myMap.on("click", (e: MapTouchEvent) => {
            console.log(e)
            clickCallBack()
        })

    }, [mapRef, clickCallBack])


    return (
        <div
            ref={mapRef}
            id="olaMap"
            style={{
                width,
                height,
                backgroundColor: "green", borderTopLeftRadius: 60,
                borderTopRightRadius: 60,
            }} />
    );
}