import React, { useState } from "react"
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
} from "@chakra-ui/react"
import numeral from "numeral"
import { SquareArrowOutUpRight } from "lucide-react"
import { comments } from "@/mockup"
import { shortenWalletAddress, timeAgoFromTimestamp } from "@/lib/utils"
import { useQuery } from "@tanstack/react-query"
import useCustomToast from "@/hooks/useCustomToast"
import { getActivities } from "@/services/activites"
import Link from "next/link"
import { ENVIRONMENT } from "@/config"

interface Props {
  address: string
  market: IMarket | undefined
}

const Chat: React.FC<Props> = ({ address, market }) => {
  const [tabIndex, setTabIndex] = useState<number>(0)
  const [value, setValue] = useState<string>("")
  const [showReply, setShowReply] = useState<number[]>([])
  const { showToast } = useCustomToast()

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let inputValue = e.target.value
    setValue(inputValue)
  }

  const handleReply = (id: number) => {
    if (showReply.find((num) => num === id)) {
      const newArray = [...showReply].filter((item) => item !== id)
      setShowReply(newArray)
    } else {
      setShowReply((prev) => [...prev, id])
    }
  }

  const loadingActivities = async () => {
    try {
      if (!address) return
      const res = await getActivities(address)
      return res
    } catch (err) {
      showToast("error", {
        title: "Activities fetching issue.",
        description: "",
      })
    }
  }

  const {
    data: activitiesData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["activities"],
    queryFn: loadingActivities,
    refetchInterval: 5000,
  })

  console.log("activitiesData", activitiesData)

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
              <>
                <HStack
                  h="60px"
                  borderBottom="1px solid"
                  display={["none", "flex"]}
                  key={`activity-${item.id}`}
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
                  key={`activity-${item.id}`}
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
              </>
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
          <VStack mt={[3, 5]} gap={[1, 2]}>
            {comments.map((item: IComment) => (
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
                <Text w="100%" mt={[1, 3]}>
                  {item.content}
                </Text>

                {item.replies?.length && (
                  <VStack
                    gap={0}
                    w="100%"
                    pt={[2, 4]}
                    ml={["25px", "50px"]}
                    alignItems="flex-start"
                  >
                    <HStack>
                      <Text fontWeight="500" fontSize="md">
                        {shortenWalletAddress(item.address)}
                      </Text>
                      <Text color="grey.300">{item.time}</Text>
                    </HStack>
                    <Text w="100%" mt={[1, 3]}>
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
  )
}

export default Chat
