"use client"

import React, { useCallback, useEffect, useState } from "react"
import { HStack, VStack } from "@chakra-ui/react"
import Chat from "./components/Chat"
import Trade from "./components/Trade"
import Detail from "./components/Detail"
import { getMarketAPI } from "@/apis/market"
import { useParams } from "next/navigation"

const Market = () => {
  const params: any = useParams()

  const [data, setData] = useState<IMarket>()
  const [reload, setReload] = useState({})

  const getMarket = useCallback(async () => {
    const { market } = await getMarketAPI(params.address)

    console.log("market", market)

    setData(market)
  }, [params])

  useEffect(() => {
    getMarket()
  }, [getMarket, params])
  
  return (
    <HStack
      w="100%"
      gap={["15px", "30px"]}
      alignItems="flex-start"
      flexDirection={["column", "row"]}
    >
      <VStack gap={[3, 6]} flexGrow={1}>
        <Detail data={data} reload={reload} setReload={setReload} />
        <Chat address={params.address} market={data} />
      </VStack>
      <Trade data={data} reload={reload} setReload={setReload} />
    </HStack>
  )
}

export default Market
