"use client";

import Link from "next/link";
import React, { useState } from "react";
import { Button, HStack, Text, VStack, SimpleGrid } from "@chakra-ui/react";
import MarqueeSection from "./components/Marquee";

import { TabMenu } from "@/config/menu";
import Container from "@/components/Container";
import Card from "./components/Card";
import { markets } from "@/config/dashboard";

const Dashboard = () => {
  const [currentTab, setCurrentTab] = useState<string>("trending");

  return (
    <VStack spacing={0}>
      <MarqueeSection />
      <Container>
        <VStack pt={5}>
          <HStack spacing="15px" w="100%">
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
          <SimpleGrid columns={4} pt={5} gap="14px">
            {markets.map((item: IMarket, index: number) => (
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
