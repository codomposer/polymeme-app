/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import {
  ChartingLibraryWidgetOptions,
  LanguageCode,
  ResolutionString,
  widget,
} from "../../../public/static/charting_library";
import { datafeed_dummy } from "@/lib/datafeed/datafeed";
import { Box } from "@chakra-ui/react";

const timeFrames = [
  { text: "1s", resolution: "1S" as ResolutionString },
  { text: "1m", resolution: "1" as ResolutionString },
  { text: "3m", resolution: "3" as ResolutionString },
  { text: "5m", resolution: "5" as ResolutionString },
  { text: "10m", resolution: "10" as ResolutionString },
  { text: "15m", resolution: "15" as ResolutionString },
  { text: "30m", resolution: "30" as ResolutionString },
];

interface ExtendedChartingLibraryWidgetOptions
  extends Partial<ChartingLibraryWidgetOptions> {
  tokenId: string;
}

const TVChartContainer = (
  props: Partial<ExtendedChartingLibraryWidgetOptions>
) => {
  const chartContainerRef =
    useRef<HTMLDivElement>() as React.MutableRefObject<HTMLInputElement>;

  useEffect(() => {
    const widgetOptions: ChartingLibraryWidgetOptions = {
      // symbol: ${props.exchange}:${props.symbol}/SOL
      symbol: `${props.symbol}/SOL`,
      // BEWARE: no trailing slash is expected in feed URL
      datafeed: datafeed_dummy,
      interval: props.interval as ResolutionString,
      container: chartContainerRef.current,
      library_path: props.library_path,
      locale: props.locale as LanguageCode,
      disabled_features: ["use_localstorage_for_settings"],
      client_id: props.client_id,
      user_id: props.user_id,
      fullscreen: props.fullscreen,
      autosize: props.autosize,
      time_frames: timeFrames,
      theme: "dark",
    };

    const tvWidget = new widget(widgetOptions);

    return () => {
      tvWidget.remove();
    };
  }, [chartContainerRef]);

  return <Box ref={chartContainerRef} w="100%" h="100%" />;
};

const TradingView = ({
  symbol,
  tokenId,
}: {
  symbol: string;
  tokenId: string;
}) => {
  console.log("symbol", symbol);
  console.log("tokenId", tokenId);

  const defaultWidgetProps: Partial<ExtendedChartingLibraryWidgetOptions> = {
    symbol: symbol,
    interval: "1S" as ResolutionString,
    library_path: "/static/charting_library/",
    locale: "en",
    charts_storage_url: "https://saveload.tradingview.com",
    charts_storage_api_version: "1.1",
    client_id: "tradingview.com",
    user_id: "public_user_id",
    fullscreen: false,
    autosize: true,
    tokenId: tokenId,
  };

  return (
    <Box w="100%" h="100%" className="trading-vew-box">
      <Script
        src="/static/datafeeds/udf/dist/bundle.js"
        strategy="beforeInteractive"
        // onReady={() => {
        // 	setIsScriptReady(true);
        // }}
      />
      <TVChartContainer {...defaultWidgetProps} />
    </Box>
  );
};

export default TradingView;
