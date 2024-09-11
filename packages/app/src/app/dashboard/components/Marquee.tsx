import Link from "next/link"
import numeral from "numeral"
import React, { useEffect, useState } from "react"
import Marquee from "react-fast-marquee"
import SyncLoader from "react-spinners/SyncLoader"
import { Box, Flex, HStack, Image, Text } from "@chakra-ui/react"
import { fetchTokenDataByMintAddressAPI } from "@/apis/dexscreener"
import useSolPrice from "@/hooks/useSolPrice"

interface AdItemProps {
  index: number
  data: IMarket
}

const AdItem: React.FC<AdItemProps> = ({ data, index }) => {
  const [tokenInfo, setTokenInfo] = useState<any>({})
  const { solPrice } = useSolPrice()

  const getMarket = async () => {
    const { pairs } = await fetchTokenDataByMintAddressAPI(
      data?.queryTokenMint || ""
    )

    if (!pairs) return
    setTokenInfo(pairs[0])
  }

  useEffect(() => {
    getMarket()
  }, [])

  return (
    <HStack
      px="4px"
      py="2px"
      rounded="6px"
      spacing="10px"
      cursor="pointer"
      border="1px solid"
      borderColor="transparent"
      _hover={{
        borderColor: "grey.300",
      }}
    >
      <Text fontSize="sm" fontWeight="semiBold">
        # {index}
      </Text>
      <Image
        src={`${tokenInfo.info?.imageUrl || "/tokens/token-1.png"}`}
        alt="token logo"
        w={6}
        h={6}
        rounded="100%"
      />
      <HStack spacing="5px">
        <Flex fontSize="sm" fontWeight="semiBold">
          {tokenInfo.baseToken?.symbol} &nbsp;
          <Text color="green">
            {numeral(tokenInfo?.fdv || "0").format("($0.00 a)")}
          </Text>
        </Flex>
        <Text fontSize="sm" fontWeight="normal" color="grey.300">
          {numeral((data.pot / 1e9) * solPrice).format("($0.00 a)")}
        </Text>
        {tokenInfo.priceChange?.h24 > 0 ? (
          <Text fontSize="sm" fontWeight="normal" color="green">
            $+{tokenInfo.priceChange?.h24}
          </Text>
        ) : (
          <Text fontSize="sm" fontWeight="normal" color="red">
            ${tokenInfo.priceChange?.h24}
          </Text>
        )}
      </HStack>
    </HStack>
  )
}

interface MarqueeProps {
  loading: boolean
  data: IMarket[]
}

const MarqueeSection: React.FC<MarqueeProps> = ({ loading, data }) => {
  return (
    <Box borderBottom="1px solid" borderBottomColor="grey.500" w="100%">
      <HStack
        h="54px"
        mx="auto"
        spacing={0}
        alignItems="center"
        position="relative"
      >
        {loading ? (
          <HStack w="100%" mx="auto" spacing="5" maxWidth="1440px" px={"30px"}>
            <SyncLoader
              size={8}
              margin={5}
              loading={true}
              color="#ffffff"
              aria-label="Loading Spinner"
              data-testid="loader"
            />
          </HStack>
        ) : (
          <Marquee>
            <HStack spacing="5" w="max-content" px={"30px"}>
              {!data.length ? (
                <Text>No markets</Text>
              ) : (
                data.map((item: IMarket, index: number) => (
                  <Link href={`/market/${item.pda}`} key={`ad-${item.pda}`}>
                    <AdItem data={item} index={index + 1} />
                  </Link>
                ))
              )}
            </HStack>
          </Marquee>
        )}
      </HStack>
    </Box>
  )
}

export default MarqueeSection
