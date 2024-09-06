import { useEffect, useState } from "react";
import { getSolPriceAPI } from "@/apis/coingecko";

export default function useSolPrice() {
  const [solPrice, setSolPrice] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(true)

  const getSolPrice = async () => {
    try {
      const res = await getSolPriceAPI()

      setSolPrice(res.solana.usd)
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let intervalId = setInterval(() => {
      getSolPrice()
    }, 5000)

    getSolPrice()

    return () => clearInterval(intervalId)
  }, [])

  return { loading, solPrice }
}