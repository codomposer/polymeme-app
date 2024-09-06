import axios from "axios"

export const getSolPriceAPI = async () => {
  try {
    const res = await axios.get("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd")

    return res.data
  } catch (err) {
    throw Error("Error fetching sol price")
  }
}