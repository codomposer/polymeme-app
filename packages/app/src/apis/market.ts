import axios from "axios"

export const getAllMarketsAPI = async () => {
  try {
    const response = await axios.get(`/api/markets`)

    console.log("all markets", response)

    if (response.status !== 200) {
      throw Error("Error fetching all markets")
    }

    return response.data
  } catch (err) {
    throw Error("Error fetching all markets")
  }
}

export const getMarketAPI = async (pda: string) => {
  try {
    const response = await axios.get(`/api/market?pda=${pda}`)

    console.log("market", response)

    if (response.status !== 200) {
      throw Error("Error fetching all markets")
    }

    return response.data
  } catch (err) {
    throw Error("Error fetching all markets")
  }
}