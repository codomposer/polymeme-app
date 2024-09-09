import axios from "axios"

export const getSolPriceAPI = async () => {
  try {
    const res = await axios.get("/api/sol_price")

    return res.data
  } catch (err) {
    throw Error("Error fetching sol price")
  }
}