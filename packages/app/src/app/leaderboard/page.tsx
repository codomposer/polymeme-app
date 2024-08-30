import React from "react";
import {
  Button,
  HStack,
  Image,
  SimpleGrid,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  VStack,
} from "@chakra-ui/react";
import { shortenWalletAddress } from "@/lib/utils";
import { allLogs, last7Dayslog, tasks } from "@/mockup";

const page = () => {
  return (
    <SimpleGrid columns={2} gap="75px" py={10}>
      <VStack spacing={0} alignItems="flex-start">
        <Image
          src="/assets/cup.png"
          alt="cup"
          w="60px"
          h="60px"
          rounded="full"
        />
        <Text mt="15px" fontWeight="semiBold" fontSize="2xl">
          PolyPoints Leaderboard
        </Text>
        <Text fontSize="lg">
          Earn weekly PolyPoints by completing tasks, then redeem them for rev
          share rewards in Solana!
        </Text>
        <VStack w="100%" spacing={0} mt="30px" alignItems="flex-start">
          <Text color="grey.300">Your Ranking</Text>
          <HStack
            w="100%"
            h="66px"
            alignItems="center"
            justifyContent="space-between"
          >
            <HStack gap="15px">
              <Text>#682</Text>
              <Image src="/icons/logo-sm.png" alt="logo" w={9} h={9} />
              <Text>
                {shortenWalletAddress(
                  "Hv4a1D4q6G7D3G3A6x3v3fKzS4DAH7vT4zRqZaN5t6s7"
                )}
              </Text>
            </HStack>
            <Text color="grey.300">52 points</Text>
          </HStack>
          <Button
            w="100%"
            gap="5px"
            bg="blue"
            size="lg"
            color="white"
            _hover={{ opacity: "0.9" }}
          >
            <Text fontSize="15px" fontWeight="semiBold">
              Claim Rewards
            </Text>
          </Button>
        </VStack>

        <VStack w="100%" mt="30px" spacing={0} alignItems="flex-start">
          <Text color="grey.300">Weekly Tasks</Text>
          <SimpleGrid w="100%" columns={2} mt="15px" gap="10px">
            {tasks.map((item: ITask) => (
              <VStack
                key={`task-${item.id}`}
                p="15px"
                gap="5px"
                bg="grey.900"
                rounded="5px"
                border="1px solid"
                borderColor="grey.500"
                alignItems="flex-start"
              >
                <Text fontSize="md">{item.title}</Text>
                <Text color="grey.300">{item.content}</Text>
              </VStack>
            ))}
          </SimpleGrid>
        </VStack>
      </VStack>

      <Tabs
        w="100%"
        rounded="10px"
        overflow="hidden"
        border="1px solid"
        borderColor="grey.500"
        isFitted
      >
        <TabList fontWeight="semiBold" fontSize="17px" border="none">
          <Tab
            _selected={{ color: "blue", borderBottomColor: "blue" }}
            py="15px"
            borderBottom="1px solid"
            borderBottomColor="grey.500"
          >
            Last 7 Days
          </Tab>
          <Tab
            _selected={{ color: "blue", borderBottomColor: "blue" }}
            py="15px"
            borderBottom="1px solid"
            borderBottomColor="grey.500"
          >
            All Time
          </Tab>
        </TabList>

        <TabPanels>
          <TabPanel p={0}>
            <VStack spacing={0}>
              {last7Dayslog.map((item: Ilog) => (
                <HStack
                  px={6}
                  w="100%"
                  py="15px"
                  key={`log-7-${item.id}`}
                  borderBottom="1px solid"
                  borderBottomColor="grey.500"
                  justifyContent="space-between"
                  sx={{
                    "&:last-child": {
                      border: "none",
                    },
                  }}
                >
                  <HStack gap="15px">
                    <Text fontWeight="medium" color="grey.300">
                      #{item.id}
                    </Text>
                    <Image
                      src="/icons/logo-sm.png"
                      alt="logo"
                      w={9}
                      h={9}
                      rounded="full"
                    />
                    <Text fontWeight="medium">
                      {shortenWalletAddress(item.address)}
                    </Text>
                  </HStack>
                  <Text color="grey.300">{item.points}</Text>
                </HStack>
              ))}
            </VStack>
          </TabPanel>

          <TabPanel p={0}>
            <VStack spacing={0}>
              {allLogs.map((item: Ilog) => (
                <HStack
                  px={6}
                  w="100%"
                  py="15px"
                  key={`log-7-${item.id}`}
                  borderBottom="1px solid"
                  borderBottomColor="grey.500"
                  justifyContent="space-between"
                  sx={{
                    "&:last-child": {
                      border: "none",
                    },
                  }}
                >
                  <HStack gap="15px">
                    <Text fontWeight="medium" color="grey.300">
                      #{item.id}
                    </Text>
                    <Image
                      src="/icons/logo-sm.png"
                      alt="logo"
                      w={9}
                      h={9}
                      rounded="full"
                    />
                    <Text fontWeight="medium">
                      {shortenWalletAddress(item.address)}
                    </Text>
                  </HStack>
                  <Text color="grey.300">{item.points}</Text>
                </HStack>
              ))}
            </VStack>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </SimpleGrid>
  );
};

export default page;
