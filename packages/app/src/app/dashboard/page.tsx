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
} from "@chakra-ui/react";
import PropagateLoader from "react-spinners/PropagateLoader";

import { TabMenu } from "@/config/menu";
import Card from "./components/Card";
import Container from "@/components/Container";
import MarqueeSection from "./components/Marquee";
import { getAllMarketsAPI } from "@/apis/market";

const Dashboard = () => {
  const [currentTab, setCurrentTab] = useState<string>("trending");
  const [allMarkets, setAllMarkets] = useState<IMarket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const get = async () => {
    const res = await getAllMarketsAPI();
    setAllMarkets(res.markets);
    setLoading(false);
  };

  useEffect(() => {
    get();
  }, []);

  return (
    <VStack spacing={0}>
      <MarqueeSection loading={loading} data={allMarkets} />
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
                bg={currentTab === item.href ? "blue" : "grey.900"}
                color="white"
                _hover={{ opacity: "0.9" }}
                h="39px"
                key={`tab-menu-${item.id}`}
                onClick={() => setCurrentTab(item.href)}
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
          {!loading ? (
            <SimpleGrid
              w="100%"
              py={[3, 5]}
              gap={["10px", "14px"]}
              columns={[1, 2, 2, 3, 4]}
            >
              {!allMarkets.length ? (
                <Text>No markets</Text>
              ) : (
                allMarkets.map((item: IMarket, index: number) => (
                  <Link href={`/market/${item.pda}`} key={`card-${index}`}>
                    <Card data={item} />
                  </Link>
                ))
              )}
            </SimpleGrid>
          ) : (
            <HStack w="100%" justifyContent="center" py={[3, 5]}>
              <PropagateLoader
                size={15}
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
