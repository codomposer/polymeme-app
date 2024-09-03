import { MarketModel } from '../models/Market';

export const getAllMarkets = async () => {
  const markets = await MarketModel.getAll();
  return markets;
};

export const getMarketByPDA = async (pda: string) => {
  const market = await MarketModel.get(pda);
  return market;
};
