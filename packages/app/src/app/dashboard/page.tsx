"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import {
  Button,
  HStack,
  Text,
  VStack,
  SimpleGrid,
  Select,
} from "@chakra-ui/react";
import MarqueeSection from "./components/Marquee";

import { TabMenu } from "@/config/menu";
import Card from "./components/Card";
import Container from "@/components/Container";
import { markets } from "@/mockup";
import { getAllMarketsAPI } from "@/services/market";

const Dashboard = () => {
  const [currentTab, setCurrentTab] = useState<string>("trending");
  const [allMarkets, setAllMarkets] = useState<IMarket[]>([]);

  const get = async () => {
    const res = await getAllMarketsAPI();
    setAllMarkets(res);
  };

  useEffect(() => {
    get();
  }, []);

  return (
    <VStack spacing={0}>
      <MarqueeSection />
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
          <SimpleGrid
            py={[3, 5]}
            columns={[1, 2, 2, 3, 4]}
            gap={["10px", "14px"]}
          >
            {allMarkets.map((item: IMarket, index: number) => (
              <Link href={`/market/${item.address}`} key={`card-${index}`}>
                <Card data={item} />
              </Link>
            ))}
          </SimpleGrid>
        </VStack>
      </Container>
    </VStack>
  );
};

export default Dashboard;
