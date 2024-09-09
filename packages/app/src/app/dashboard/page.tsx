"use client";

import Link from "next/link";
import React, { CSSProperties, useEffect, useState } from "react";
import {
  Button,
  HStack,
  Text,
  VStack,
  SimpleGrid,
  Select,
  Box,
} from "@chakra-ui/react";
import { useInView } from "react-intersection-observer";
import PropagateLoader from "react-spinners/PropagateLoader";
import {
  QueryFunctionContext,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

import { TabMenu } from "@/config/menu";
import Card from "./components/Card";
import Container from "@/components/Container";
import MarqueeSection from "./components/Marquee";
import { getMarketsByPage, getTopMarkets } from "@/services/markets";
import useCustomToast from "@/hooks/useCustomToast";
import { title } from "process";

const PAGE_LIMIT = 20;

const Dashboard = () => {
  const { ref, inView } = useInView();
  const { showToast } = useCustomToast();
  const [selectedTab, setSelectedTab] = useState<string>("trending");
  const [topMarkets, topAllMarkets] = useState<IMarket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchTopMarkets = async () => {
    try {
      const data = await getTopMarkets();
      topAllMarkets(data);
    } catch (err) {
      showToast("error", {
        title: "Top market fetching issue.",
        description: "",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopMarkets();
  }, []);

  const fetchData = async ({ pageParam = 0 }: QueryFunctionContext) => {
    try {
      const data: any = await getMarketsByPage(
        selectedTab,
        pageParam as string,
        PAGE_LIMIT
      );
      return data;
    } catch (err) {
      showToast("error", {
        title: "Market fetching issue.",
        description: "",
      });
    }
  };

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isInitialLoading,
    status,
    isFetching,
    refetch,
    fetchStatus,
  } = useInfiniteQuery({
    queryKey: ["data", selectedTab],
    queryFn: fetchData,
    initialPageParam: 0,
    getNextPageParam: (lastPage: any, allPages) => {
      const lastDocument = lastPage[lastPage?.length - 1];
      return lastDocument?.pda;
    },
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
  });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, fetchNextPage, hasNextPage]);

  return (
    <VStack spacing={0}>
      <MarqueeSection loading={loading} data={topMarkets} />
      <Container>
        <VStack pt={[3, 5]} gap={0}>
          <HStack
            w="100%"
            spacing="15px"
            display={{ base: "none", lg: "flex" }}
          >
            {TabMenu.map((item: ITabMenu) => (
              <Button
                gap="5px"
                bg={selectedTab === item.href ? "blue" : "grey.900"}
                color="white"
                _hover={{ opacity: "0.9" }}
                h="39px"
                key={`tab-menu-${item.id}`}
                onClick={() => setSelectedTab(item.href)}
              >
                <Text fontSize="15px" fontWeight="medium">
                  {item.title}
                </Text>
              </Button>
            ))}
          </HStack>
          <Select
            bg="black"
            variant="outline"
            border="1px solid"
            borderColor="grey.500"
            _focusVisible={{
              borderColor: "grey.500",
            }}
            display={{ base: "block", lg: "none" }}
          >
            {TabMenu.map((item: ITabMenu) => (
              <option
                value={item.title}
                key={`option-${item.id}`}
                style={{ backgroundColor: "#1b2630" }}
              >
                {item.title}
              </option>
            ))}
          </Select>
          {!isInitialLoading ? (
            <VStack w="100%" alignItems="flex-start" py={[3, 5]}>
              {data?.pages[0].length === 0 ? (
                <Text>No markets</Text>
              ) : (
                data?.pages.map((page, index) => (
                  <SimpleGrid
                    w="100%"
                    gap={["10px", "14px"]}
                    columns={[1, 2, 2, 3, 4]}
                    key={`page-${index}`}
                  >
                    {page.map((item: IMarket, index: number) => (
                      <Link href={`/market/${item.pda}`} key={`card-${index}`}>
                        <Card data={item} innerRef={ref} />
                      </Link>
                    ))}
                  </SimpleGrid>
                ))
              )}
            </VStack>
          ) : (
            <HStack w="100%" justifyContent="center" py={[3, 5]}>
              <PropagateLoader
                size={12}
                color="#ffffff"
                loading={loading}
                aria-label="Loading Spinner"
                data-testid="loader"
              />
            </HStack>
          )}
        </VStack>
      </Container>
    </VStack>
  );
};

export default Dashboard;
