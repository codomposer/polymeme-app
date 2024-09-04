import axios from "axios"

export const getAllMarketsAPI = async () => {
  try {
    const response = await axios.get(`/api/markets`)

    console.log("response", response)

    if (response.status !== 200) {
      throw Error("Error fetching agent url")
    }

    return response.data
  } catch (err) {
    throw Error("Error fetching all markets")
  }
}