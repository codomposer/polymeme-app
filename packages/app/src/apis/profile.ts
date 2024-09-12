import axios from "axios";

export const getProfileAPI = async (address: string) => {
  try {
    const response = await axios.get(`/api/profile?address=${address}`);

    console.log("profile", response);

    if (response.status !== 200) {
      throw Error("Error fetching profile info");
    }

    return response.data;
  } catch (err) {
    throw Error("Error fetching profile information");
  }
};
