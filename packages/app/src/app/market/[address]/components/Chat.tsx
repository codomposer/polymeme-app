import React, { useState } from "react";
import {
  Box,
  Button,
  Divider,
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
import numeral from "numeral";
import { SquareArrowOutUpRight } from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { shortenWalletAddress, timeAgoFromTimestamp } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import useCustomToast from "@/hooks/useCustomToast";
import { getActivities } from "@/services/activites";
import Link from "next/link";
import { ENVIRONMENT } from "@/config";
import { createComment, getComments } from "@/services/comments";

interface Props {
  address: string;
  market: IMarket | undefined;
}

interface ReplyProps {
  handleReply: (content: string) => void;
}

const ReplyComponent: React.FC<ReplyProps> = ({ handleReply }) => {
  const [value, setValue] = useState<string>("");
  const handleInputChange = async (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    let inputValue = e.target.value;
    setValue(inputValue);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.ctrlKey && event.key === "Enter") {
      handlePost();
    }
  };

  const handlePost = () => {
    if (!value) {
      return;
    }
    handleReply(value);
    setValue("");
  };

  return (
    <Box w="100%" mt={5} position="relative">
      <Textarea
        pr="85px"
        value={value}
        rounded="10px"
        border="1px solid"
        borderColor="grey.500"
        onKeyDown={handleKeyDown}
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
        zIndex="10"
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
        onClick={handlePost}
      >
        Reply
      </Button>
    </Box>
  );
};

const Chat: React.FC<Props> = ({ address, market }) => {
  const [tabIndex, setTabIndex] = useState<number>(0);
  const [value, setValue] = useState<string>("");
  const [showReply, setShowReply] = useState<string[]>([]);
  const { publicKey } = useWallet();
  const { showToast } = useCustomToast();

  // Activity handler part
  const loadingActivities = async () => {
    try {
      if (!address) return;
      const res = await getActivities(address);
      return res;
    } catch (err) {
      showToast("error", {
        title: "Activities fetching issue.",
        description: "",
      });
    }
  };

  const {
    data: activitiesData,
    isLoading: activitiesLoading,
    error: activitiesError,
  } = useQuery({
    queryKey: ["activities"],
    queryFn: loadingActivities,
    refetchInterval: 5000,
  });

  // Comment handler part
  const loadingComments = async () => {
    try {
      if (!address) return;
      const res = await getComments(address);
      return res;
    } catch (err) {
      showToast("error", {
        title: "Comments fetching issue.",
        description: "",
      });
    }
  };

  const {
    data: commentsData,
    isLoading: commentsLoading,
    error: commentsError,
  } = useQuery({
    queryKey: ["comments"],
    queryFn: loadingComments,
    refetchInterval: 5000,
  });

  const handleInputChange = async (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    let inputValue = e.target.value;
    setValue(inputValue);
  };

  const handleReply = (id: string) => {
    if (showReply.find((item) => item === id)) {
      const newArray = [...showReply].filter((item) => item !== id);
      setShowReply(newArray);
    } else {
      setShowReply((prev) => [...prev, id]);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.ctrlKey && event.key === "Enter") {
      handlePost();
    }
  };

  const handlePost = async () => {
    if (!publicKey) {
      showToast("error", {
        title: "Please connect your wallet.",
        description: "",
      });
      return;
    }

    const res = await createComment(address, publicKey.toString(), value, null);
    if (!!res) {
      setValue("");
      showToast("success", {
        title: "Commented successfully.",
        description: "",
      });
    }
  };

  const handleReplyPost = async (content: string, parentId: string) => {
    if (!parentId || !content) {
      return;
    }
    if (!publicKey) {
      showToast("error", {
        title: "Please connect your wallet.",
        description: "",
      });
      return;
    }

    const res = await createComment(
      address,
      publicKey.toString(),
      content,
      parentId
    );
    if (!!res) {
      showToast("success", {
        title: "Replied successfully.",
        description: "",
      });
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
        <TabPanel py={[3, 5]} px={0}>
          {!!activitiesData &&
            activitiesData.map((item: IActivity) => (
              <Box key={`activity-${item.id}`}>
                <HStack
                  h="60px"
                  borderBottom="1px solid"
                  display={["none", "flex"]}
                  borderBottomColor="grey.500"
                  justifyContent="space-between"
                >
                  <HStack gap={1} fontWeight="500">
                    <Text>
                      {shortenWalletAddress(item.userId)}{" "}
                      {item.type == "buy" ? "bought" : "Sold"}
                    </Text>
                    <Text
                      color={
                        item.queryTokenMint === market?.yesTokenMint
                          ? "green"
                          : "red"
                      }
                    >
                      {numeral(item.amount / 1e9).format("0,0")}{" "}
                      {item.queryTokenMint === market?.yesTokenMint
                        ? "Yes"
                        : "No"}
                    </Text>
                    <Text>at {item.solAmount / item.amount} SOL</Text>
                    <Text color="grey.300">({item.solAmount / 1e9} SOL)</Text>
                  </HStack>
                  <HStack gap="15px" color="grey.300">
                    <Text>{timeAgoFromTimestamp(item.timestamp)}</Text>
                    <Link
                      href={`https://explorer.solana.com/tx/${item.id || ""}${
                        ENVIRONMENT === "dev" && "?cluster=devnet"
                      }`}
                      target="_blank"
                    >
                      <SquareArrowOutUpRight size={18} cursor="pointer" />
                    </Link>
                  </HStack>
                </HStack>

                <VStack
                  w="100%"
                  py="5px"
                  gap="3px"
                  borderBottom="1px solid"
                  display={["flex", "none"]}
                  borderBottomColor="grey.500"
                >
                  <HStack w="100%" gap={1}>
                    <Text>
                      {shortenWalletAddress(item.userId)}{" "}
                      {item.type == "buy" ? "bought" : "Sold"}
                    </Text>
                    <Text
                      color={
                        item.queryTokenMint === market?.yesTokenMint
                          ? "green"
                          : "red"
                      }
                    >
                      {numeral(item.amount / 1e9).format("0,0")}{" "}
                      {item.queryTokenMint === market?.yesTokenMint
                        ? "Yes"
                        : "No"}
                    </Text>
                  </HStack>
                  <HStack w="100%" gap={1} justifyContent="space-between">
                    <Text>at {item.solAmount / item.amount} SOL</Text>
                    <Text color="grey.300">({item.solAmount / 1e9} SOL)</Text>
                    <HStack gap="15px" color="grey.300">
                      <Text>{timeAgoFromTimestamp(item.timestamp)}</Text>
                      <SquareArrowOutUpRight size={18} cursor="pointer" />
                    </HStack>
                  </HStack>
                </VStack>
              </Box>
            ))}
        </TabPanel>

        <TabPanel py={[3, 5]} px={0}>
          <Box position="relative">
            <Textarea
              pr="85px"
              value={value}
              rounded="10px"
              border="1px solid"
              pl={["10px", "16px"]}
              borderColor="grey.500"
              onKeyDown={handleKeyDown}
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
              zIndex="10"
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
              onClick={() => handlePost()}
            >
              Post
            </Button>
          </Box>
          <VStack mt={[3, 5]} gap={[1, 2]}>
            {!!commentsData &&
              commentsData.map((item: IComment) => (
                <VStack
                  w="100%"
                  px={0}
                  gap={0}
                  py={[2, 4]}
                  key={`comment-${item.id}`}
                  borderBottom="1px solid"
                  borderBottomColor="grey.500"
                >
                  <HStack w="100%" justifyContent="space-between">
                    <HStack>
                      <Text fontWeight="500" fontSize="md">
                        {shortenWalletAddress(item.userId)}
                      </Text>
                      <Text color="grey.300">
                        {timeAgoFromTimestamp(item.timestamp)}
                      </Text>
                    </HStack>
                    <Text
                      color="grey.300"
                      cursor="pointer"
                      onClick={() => handleReply(item?.id || "")}
                    >
                      Reply
                    </Text>
                  </HStack>
                  <Text w="100%" mt={[1, 3]}>
                    {item.content}
                  </Text>

                  {item.replies?.length && (
                    <VStack
                      gap={0}
                      w="100%"
                      pt={[2, 4]}
                      alignItems="flex-start"
                    >
                      {item.replies.map((subItem, index) => (
                        <VStack
                          gap={0}
                          w="100%"
                          pl={["25px", "50px"]}
                          key={`subItem-${subItem.id}`}
                        >
                          {index && (
                            <Divider
                              w="100%"
                              h="1px"
                              bg="grey.500"
                              border="none"
                              my="2px"
                            />
                          )}

                          <VStack
                            key={`subItem-${subItem}`}
                            w="100%"
                            gap={[1, 2]}
                            alignItems="flex-start"
                          >
                            <HStack>
                              <Text fontWeight="500" fontSize="md">
                                {shortenWalletAddress(subItem.userId)}
                              </Text>
                              <Text color="grey.300">
                                {timeAgoFromTimestamp(subItem.timestamp)}
                              </Text>
                            </HStack>
                            <Text w="100%">{subItem.content}</Text>
                          </VStack>
                        </VStack>
                      ))}
                    </VStack>
                  )}

                  {showReply.find((reply) => reply === item.id) && (
                    <ReplyComponent
                      key={`reply-${item.id}`}
                      handleReply={(content) =>
                        handleReplyPost(content, item.id || "")
                      }
                    />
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
