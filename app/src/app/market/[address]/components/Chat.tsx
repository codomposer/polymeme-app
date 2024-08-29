import React, { useState } from "react";
import {
  Box,
  HStack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
} from "@chakra-ui/react";
import { SquareArrowOutUpRight } from "lucide-react";
import { activities } from "@/mockup";
import { shortenWalletAddress } from "@/lib/utils";

const Chat = () => {
  const [tabIndex, setTabIndex] = useState<number>(0);

  return (
    <Tabs w="100%" onChange={(index: number) => setTabIndex(index)}>
      <TabList borderBottom="2px" borderBottomColor="grey.500">
        <Tab
          p="15px"
          fontSize="17px"
          fontWeight="semiBold"
          borderBottom="2px solid"
          borderBottomColor="grey.500"
          _selected={{ color: "blue", borderBottomColor: "blue" }}
        >
          Activity
        </Tab>
        <Tab
          p="15px"
          fontSize="17px"
          fontWeight="semiBold"
          borderBottom="2px solid"
          borderBottomColor="grey.500"
          _selected={{ color: "blue", borderBottomColor: "blue" }}
        >
          Comments
        </Tab>
      </TabList>

      <TabPanels>
        <TabPanel py={5} px={0}>
          {activities.map((item: IActivity) => (
            <HStack
              h="60px"
              key={`activity-${item.id}`}
              borderBottom="1px solid"
              borderBottomColor="grey.500"
              justifyContent="space-between"
            >
              <HStack gap={1} fontWeight="500">
                <Text>
                  {shortenWalletAddress(item.address)} {item.type}
                </Text>
                <Text color={item.token === "yes" ? "green" : "red"}>
                  {item.tokenAmount} {item.token}
                </Text>
                <Text>at {item.solAmount} SOL</Text>
                <Text color="grey.300">({item.totalSol} SOL)</Text>
              </HStack>
              <HStack gap="15px" color="grey.300">
                <Text>{item.time}</Text>
                <SquareArrowOutUpRight size={18} cursor="pointer" />
              </HStack>
            </HStack>
          ))}
        </TabPanel>

        <TabPanel py={5} px={0}>
          <Text>First</Text>
        </TabPanel>
      </TabPanels>
    </Tabs>
  );
};

export default Chat;
