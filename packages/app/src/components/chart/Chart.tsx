"use client";

import { useEffect, useRef, useState } from "react";
import {
  BaselineData,
  ColorType,
  createChart,
  IChartApi,
  ISeriesApi,
  HorzAlign,
  MouseEventParams,
  Time,
  UTCTimestamp,
  VertAlign,
  TickMarkType,
  CrosshairMode,
  LineStyle,
} from "lightweight-charts";
import { Box, Button, HStack } from "@chakra-ui/react";
import { Settings2 } from "lucide-react";
import numeral from "numeral";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/services/firebase";
import { calculatePrecision } from "@/lib/utils";

const generateDataForRange = (range: string): BaselineData[] => {
  const now = Date.now() / 1000;

  switch (range) {
    case "1D":
      return Array.from({ length: 24 }, (_, i) => ({
        value: Math.random() * 100,
        time: (now - i * 3600) as UTCTimestamp, // 1 hour intervals
      })).sort((a, b) => a.time - b.time);
    case "1W":
      return Array.from({ length: 7 }, (_, i) => ({
        value: Math.random() * 100,
        time: (now - i * 86400) as UTCTimestamp, // 1 day intervals
      })).sort((a, b) => a.time - b.time);
    case "1M":
      return Array.from({ length: 30 }, (_, i) => ({
        value: Math.random() * 100,
        time: (now - i * 86400) as UTCTimestamp, // 1 day intervals
      })).sort((a, b) => a.time - b.time);
    case "1Y":
      return Array.from({ length: 12 }, (_, i) => ({
        value: Math.random() * 100,
        time: (now - i * 2628000) as UTCTimestamp, // 1 month intervals
      })).sort((a, b) => a.time - b.time);
    default:
      return [];
  }
};

interface Props {
  marketId: string;
  yesTokenMint: string;
  noTokenMint: string;
}

const Chart: React.FC<Props> = ({ marketId, yesTokenMint, noTokenMint }) => {
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const [lineSeries1, setLineSeries1] = useState<ISeriesApi<"Baseline"> | null>(
    null
  );
  const [lineSeries2, setLineSeries2] = useState<ISeriesApi<"Baseline"> | null>(
    null
  );
  const [range, setRange] = useState<string>("");
  const [showLine1, setShowLine1] = useState(true);
  useEffect(() => {
    if (chartContainerRef.current!) {
      const chartOptions = {
        layout: {
          textColor: "#9B9EA7",
          background: { type: ColorType.Solid, color: "#161921" },
        },
        grid: {
          vertLines: { type: ColorType.Solid, color: "#1F2229", visible: true },
          horzLines: { type: ColorType.Solid, color: "#1F2229", visible: true },
        },
        crosshair: {
          mode: CrosshairMode.Normal,
          horzLine: {
            labelBackgroundColor: "#9B7DFF",
          },
          vertLine: {
            labelBackgroundColor: "#9B7DFF",
          },
        },
        watermark: {
          visible: true,
          fontSize: 40,
          horzAlign: "center" as HorzAlign,
          vertAlign: "center" as VertAlign,
          color: "#2A9F6380",
          text: "Yes token price",
        },
        timeScale: {
          timeVisible: true, // Ensures detailed time is shown
          secondsVisible: true, // Allows seconds to be shown
          tickMarkFormatter: (
            time: UTCTimestamp,
            tickMarkType: TickMarkType,
            locale: string
          ) => {
            const date = new Date(time * 1000);
            return date.toLocaleString(locale, {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              day: "2-digit",
              month: "2-digit",
            });
          },
        },
      };

      // Create chart and baseline series
      chartRef.current = createChart(chartContainerRef.current, chartOptions);

      // First series
      const series1 = chartRef.current.addBaselineSeries({
        baseValue: { type: "price", price: 25 },
        topLineColor: "rgba( 38, 166, 154, 1)",
        topFillColor1: "rgba( 38, 166, 154, 0.28)",
        topFillColor2: "rgba( 38, 166, 154, 0.05)",
        bottomLineColor: "rgba( 239, 83, 80, 1)",
        bottomFillColor1: "rgba( 239, 83, 80, 0.05)",
        bottomFillColor2: "rgba( 239, 83, 80, 0.28)",
        priceFormat: {
          type: "price",
          precision: 5,
          minMove: 0.00001,
        },
      });

      const data1: BaselineData[] = [];

      series1.setData(data1);

      setLineSeries1(series1);

      // Second series
      const series2 = chartRef.current.addBaselineSeries({
        baseValue: { type: "price", price: 30 },
        topLineColor: "rgba( 33, 150, 243, 1)",
        topFillColor1: "rgba( 33, 150, 243, 0.28)",
        topFillColor2: "rgba( 33, 150, 243, 0.05)",
        bottomLineColor: "rgba( 255, 152, 0, 1)",
        bottomFillColor1: "rgba( 255, 152, 0, 0.05)",
        bottomFillColor2: "rgba( 255, 152, 0, 0.28)",
        priceFormat: {
          type: "price",
          precision: 5,
          minMove: 0.00001,
        },
      });

      const data2: BaselineData[] = [];

      series2.setData(data2);
      series2.applyOptions({ visible: false });
      setLineSeries2(series2);

      chartRef.current.timeScale().fitContent();

      // Tooltip element for tracking mouse events
      const tooltip = tooltipRef.current!;

      chartRef.current.subscribeCrosshairMove(
        (param: MouseEventParams<Time>) => {
          if (
            !param ||
            !param.time ||
            !param.point ||
            !series1 ||
            !series2 ||
            param.point.x < 0 ||
            param.point.y < 0
          ) {
            tooltip.style.display = "none";
            return;
          }

          let price = param.seriesData.get(series1);
          if (price) {
            tooltip.style.display = "block";
            tooltip.style.left = `${param.point.x + 20}px`;
            tooltip.style.top = `${param.point.y + 20}px`;
            tooltip.innerHTML = `Price: ${numeral(
              (price as BaselineData).value
            ).format("0,0.00000")}`;
          }
        }
      );
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.remove();
      }
    };
  }, []);

  // Update chart data when the range changes
  useEffect(() => {
    if (!range) return;

    console.log("range", range);
    if (showLine1 && lineSeries1 && lineSeries2) {
      const newData = generateDataForRange(range);
      lineSeries1.setData(newData);
    }
    if (!showLine1 && lineSeries1 && lineSeries2) {
      const newData = generateDataForRange(range);
      lineSeries2.setData(newData);
    }
    chartRef.current?.timeScale().fitContent();
  }, [range, lineSeries1, lineSeries2, chartRef.current]);

  // Toggle lineSeries
  const toggleLine = () => {
    console.log("toggle");
    if (lineSeries1 && lineSeries2 && chartRef.current!) {
      if (showLine1) {
        chartRef.current.applyOptions({
          watermark: {
            color: "#DE4D2280",
            text: "No token Price",
          },
        });
        lineSeries1.applyOptions({ visible: false });
        lineSeries2.applyOptions({ visible: true });
      } else {
        chartRef.current.applyOptions({
          watermark: {
            color: "#2A9F6380",
            text: "Yes token price",
          },
        });
        lineSeries1.applyOptions({ visible: true });
        lineSeries2.applyOptions({ visible: false });
      }

      // Tooltip element for tracking mouse events
      const tooltip = tooltipRef.current!;

      chartRef.current.subscribeCrosshairMove(
        (param: MouseEventParams<Time>) => {
          if (
            !param ||
            !param.time ||
            !param.point ||
            !lineSeries1 ||
            !lineSeries2 ||
            param.point.x < 0 ||
            param.point.y < 0
          ) {
            tooltip.style.display = "none";
            return;
          }

          let price: any = 0;
          if (!showLine1) {
            price = param.seriesData.get(lineSeries1);
          } else {
            price = param.seriesData.get(lineSeries2);
          }
          if (price) {
            tooltip.style.display = "block";
            tooltip.style.left = `${param.point.x + 20}px`;
            tooltip.style.top = `${param.point.y + 20}px`;
            tooltip.innerHTML = `Price: ${numeral(
              (price as BaselineData).value
            ).format("0,0.00000")}`;
          }
        }
      );

      setShowLine1((prev) => !prev);
    }
  };

  useEffect(() => {
    if (!!lineSeries1 && !!marketId) {
      const q = query(
        collection(db, "activities"),
        where("marketId", "==", marketId),
        where("queryTokenMint", "==", yesTokenMint)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          time: doc.data().timestamp as UTCTimestamp,
          value: doc.data().solAmount / doc.data().amount,
        }));

        // Dynamically determine precision based on the fetched data
        const { precision, minMove } = calculatePrecision(data);

        // Update the priceFormat dynamically
        lineSeries1.applyOptions({
          priceFormat: {
            type: "price",
            precision: precision,
            minMove: minMove,
          },
        });

        const sortedData = data.sort((a, b) => a.time - b.time);

        lineSeries1.setData(sortedData);

        // Calculate the average value of the prices
        const values = sortedData.map((item) => item.value);
        const total = values.reduce((sum, current) => sum + current, 0);
        const averageValue = total / values.length;

        lineSeries1.applyOptions({
          baseValue: { type: "price", price: averageValue },
        });
      });

      return () => unsubscribe();
    }
  }, [lineSeries1, marketId, yesTokenMint]);

  useEffect(() => {
    if (!!lineSeries2 && !!marketId) {
      const q = query(
        collection(db, "activities"),
        where("marketId", "==", marketId),
        where("queryTokenMint", "==", noTokenMint)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          time: doc.data().timestamp as UTCTimestamp,
          value: doc.data().solAmount / doc.data().amount,
        }));

        // Dynamically determine precision based on the fetched data
        const { precision, minMove } = calculatePrecision(data);

        // Update the priceFormat dynamically
        lineSeries2.applyOptions({
          priceFormat: {
            type: "price",
            precision: precision,
            minMove: minMove,
          },
        });

        const sortedData = data.sort((a, b) => a.time - b.time);

        lineSeries2.setData(sortedData);

        // Calculate the average value of the prices
        const values = sortedData.map((item) => item.value);
        const total = values.reduce((sum, current) => sum + current, 0);
        const averageValue = total / values.length;

        lineSeries2.applyOptions({
          baseValue: { type: "price", price: averageValue },
        });
      });

      return () => unsubscribe();
    }
  }, [lineSeries2, marketId, noTokenMint]);

  return (
    <Box w="100%" h="550px" position="relative">
      <Box
        ref={chartContainerRef}
        position="relative"
        w="100%"
        h="520px"
        mb="30px"
      >
        <Box
          ref={tooltipRef}
          zIndex={200}
          color="white"
          padding="5px"
          rounded="5px"
          display="none"
          position="absolute"
          pointerEvents="none"
          bg="rgba(0, 0, 0, 0.8)"
          border="1px solid #9B9EA7"
        />
      </Box>
      <HStack
        w="100%"
        h="35px"
        px="15px"
        right="0px"
        bottom="0px"
        bg="#161921"
        zIndex={100}
        position="absolute"
        justifyContent="space-between"
      >
        {/* <HStack gap="5px">
          <Box
            onClick={() => setRange("1D")}
            w="25px"
            h="25px"
            bg="#161921"
            color="white"
            padding="0px"
            rounded="6px"
            display="flex"
            cursor="pointer"
            alignItems="center"
            justifyContent="center"
            border="1px solid #9B9EA7"
            _hover={{
              color: "#161921",
              bg: "#9B9EA7",
            }}
          >
            1D
          </Box>
          <Box
            onClick={() => setRange("1W")}
            w="25px"
            h="25px"
            bg="#161921"
            color="white"
            padding="0px"
            rounded="6px"
            display="flex"
            cursor="pointer"
            alignItems="center"
            justifyContent="center"
            border="1px solid #9B9EA7"
            _hover={{
              color: "#161921",
              bg: "#9B9EA7",
            }}
          >
            1W
          </Box>
          <Box
            onClick={() => setRange("1M")}
            w="25px"
            h="25px"
            bg="#161921"
            color="white"
            padding="0px"
            rounded="6px"
            display="flex"
            cursor="pointer"
            alignItems="center"
            justifyContent="center"
            border="1px solid #9B9EA7"
            _hover={{
              color: "#161921",
              bg: "#9B9EA7",
            }}
          >
            1M
          </Box>
        </HStack> */}
        <Button
          onClick={toggleLine}
          w="25px"
          h="25px"
          ml="auto"
          bg="#161921"
          color="white"
          padding="0px"
          border="1px solid #9B9EA7"
          _hover={{
            color: "#161921",
            bg: "#9B9EA7",
          }}
        >
          <Settings2 size={18} />
        </Button>
      </HStack>
    </Box>
  );
};

export default Chart;
