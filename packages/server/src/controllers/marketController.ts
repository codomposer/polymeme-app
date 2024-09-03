import { Request, Response } from 'express';
import * as marketService from '../services/marketService';

export const getAllMarkets = async (req: Request, res: Response) => {
  try {
    const markets = await marketService.getAllMarkets();
    res.json(markets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get markets' });
  }
};

export const getMarketByPDA = async (req: Request, res: Response) => {
  try {
    const market = await marketService.getMarketByPDA(req.params.pda);
    if (market) {
      res.json(market);
    } else {
      res.status(404).json({ error: 'Market not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to get market' });
  }
};
