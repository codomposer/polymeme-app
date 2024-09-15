import axios from "axios";

export const getProfileAPI = async (address: string) => {
  try {
    const response = await axios.get(`/api/profile?address=${address}`);

    if (response.status !== 200) {
      throw Error("Error fetching profile info");
    }

    return response.data;
  } catch (err) {
    throw Error("Error fetching profile information");
  }
};

export const getPointClaim = async (address: string) => {
  try {
    const response = await axios.get(`/api/claim?address=${address}`);

    if (response.status !== 200) {
      throw Error("Error claiming profile points");
    }

    return response.data;
  } catch (err) {
    throw Error("Error claiming profile points");
  }
}
