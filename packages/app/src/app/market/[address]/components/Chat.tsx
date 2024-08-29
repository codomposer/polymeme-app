import React, { useState } from "react";
import {
  Box,
  Button,
  HStack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { SquareArrowOutUpRight } from "lucide-react";
import { activities, comments } from "@/mockup";
import { shortenWalletAddress } from "@/lib/utils";

const Chat = () => {
  const [tabIndex, setTabIndex] = useState<number>(0);
  const [value, setValue] = useState<string>("");
  const [showReply, setShowReply] = useState<number[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let inputValue = e.target.value;
    setValue(inputValue);
  };

  const handleReply = (id: number) => {
    if (showReply.find((num) => num === id)) {
      const newArray = [...showReply].filter((item) => item !== id);
      setShowReply(newArray);
    } else {
      setShowReply((prev) => [...prev, id]);
    }
  };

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
          <Box position="relative">
            <Textarea
              pr="85px"
              value={value}
              rounded="10px"
              border="1px solid"
              borderColor="grey.500"
              onChange={handleInputChange}
              placeholder="Post a comment..."
              _focus={{
                borderColor: "grey.300",
              }}
              _hover={{
                borderColor: "grey.400",
              }}
            />
            <Button
              w="66px"
              h="39px"
              right="14px"
              bottom="20px"
              bg="grey.900"
              color="grey.400"
              border="1px solid"
              position="absolute"
              borderColor="grey.500"
              _hover={{
                opacity: 0.9,
              }}
            >
              Post
            </Button>
          </Box>
          <VStack mt={5}>
            {comments.map((item: IComment) => (
              <VStack
                w="100%"
                py={4}
                px={0}
                gap={0}
                key={`comment-${item.id}`}
                borderBottom="1px solid"
                borderBottomColor="grey.500"
              >
                <HStack w="100%" justifyContent="space-between">
                  <HStack>
                    <Text fontWeight="500" fontSize="md">
                      {shortenWalletAddress(item.address)}
                    </Text>
                    <Text color="grey.300">{item.time}</Text>
                  </HStack>
                  <Text
                    color="grey.300"
                    cursor="pointer"
                    onClick={() => handleReply(item.id)}
                  >
                    Reply
                  </Text>
                </HStack>
                <Text w="100%" mt={3}>
                  {item.content}
                </Text>

                {item.replies?.length && (
                  <VStack
                    w="100%"
                    gap={0}
                    pt={4}
                    ml="50px"
                    alignItems="flex-start"
                  >
                    <HStack>
                      <Text fontWeight="500" fontSize="md">
                        {shortenWalletAddress(item.address)}
                      </Text>
                      <Text color="grey.300">{item.time}</Text>
                    </HStack>
                    <Text w="100%" mt={3}>
                      {item.content}
                    </Text>
                  </VStack>
                )}

                {showReply.find((num) => num === item.id) && (
                  <Box w="100%" mt={5} position="relative">
                    <Textarea
                      pr="85px"
                      value={value}
                      rounded="10px"
                      border="1px solid"
                      borderColor="grey.500"
                      onChange={handleInputChange}
                      placeholder="Post a comment..."
                      _focus={{
                        borderColor: "grey.300",
                      }}
                      _hover={{
                        borderColor: "grey.400",
                      }}
                    />
                    <Button
                      w="66px"
                      h="39px"
                      right="14px"
                      bottom="20px"
                      bg="grey.900"
                      color="grey.400"
                      border="1px solid"
                      position="absolute"
                      borderColor="grey.500"
                      _hover={{
                        opacity: 0.9,
                      }}
                    >
                      Reply
                    </Button>
                  </Box>
                )}
              </VStack>
            ))}
          </VStack>
        </TabPanel>
      </TabPanels>
    </Tabs>
  );
};

export default Chat;
