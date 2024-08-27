/* eslint-disable react-hooks/exhaustive-deps */
import { useWallet } from '@solana/wallet-adapter-react';
import useProgram from 'hooks/useProgram';
import { createPrediction, initializeVault, resolveOutcome, updateVault } from 'libs/methods';
import { useEffect, useState } from 'react';
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import useFetchVault from 'hooks/useFetchVault';
import { LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import { getMarketPda } from 'libs/utils';
import { BN } from '@coral-xyz/anchor';

export default function Admin() {
  const wallet = useWallet();
  const program = useProgram();
  const [reload, setReload] = useState({});
  const { vault } = useFetchVault(reload);
  const [amount, setAmount] = useState(0);
  const [creationFee, setCreationFee] = useState(0);
  const [swapFeePercent, setSwapFeePercent] = useState(0);
  const [feeWallet, setFeeWallet] = useState('');
  const [marketName, setMarketName] = useState('');
  const [market] = getMarketPda(marketName);
  const [queryToken, setQueryToken] = useState('');
  const [expiresAt, setExpiresAt] = useState(new Date());
  const [query, setQuery] = useState(0);
  const [curveParamA, setCurveParamA] = useState(0);
  const [curveParamB, setCurveParamB] = useState(0);
  const [target, setTarget] = useState(0);

  const handleInitializeVault = async () => {
    if (!program) return;
    await initializeVault(wallet, program, new PublicKey(feeWallet), creationFee * LAMPORTS_PER_SOL, swapFeePercent * 10000);
    setReload({});
  }

  const handleUpdateVault = async () => {
    if (!program) return;
    await updateVault(wallet, program, new PublicKey(feeWallet), creationFee * LAMPORTS_PER_SOL, swapFeePercent * 10000);
    setReload({});
  }

  useEffect(() => {
    if (vault) {
      setCreationFee(vault.creationFee.toNumber() / LAMPORTS_PER_SOL);
      setSwapFeePercent(vault.swapFeePercent / 10000);
      setFeeWallet(vault.feeWallet.toString());
    }
  }, [vault]);

  // const handleCloseAll = async () => {
  //   if (!program) return;

  //   const vaults = await program.account.vault.all();
  //   const users = await program.account.user.all();
  //   await callClosePdas(wallet, program, [
  //     ...vaults.map(vault => vault.publicKey),
  //     ...users.map(user => user.publicKey),
  //   ]);
  //   setReload({});
  // }

  const handleResolveOutcome = async () => {
    if (!program || !vault) return;

    const price = 1000;
    await resolveOutcome(wallet, program, market, new PublicKey(queryToken), price);
    setReload({});
  }

  const handleCreatePrediction = async () => {
    if (!program || !vault || !marketName) return;

    await createPrediction(
      wallet,
      program,
      marketName,
      new BN(Math.floor(expiresAt.getTime() / 1000)),
      new PublicKey(queryToken),
      query,
      new BN(target),
      new BN(curveParamA),
      new BN(curveParamB)
    );
  }

  const handleSubmitCreation = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleCreatePrediction();
  };

  const handleSubmitVault = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    !vault ? handleInitializeVault() : handleUpdateVault();
  }

  return (
    <div className='flex flex-col gap-2'>
      <WalletMultiButton />
      <form onSubmit={handleSubmitVault} className="flex flex-col gap-4">
        <div className="flex flex-col">
          <label>Creation Fee: <span>{vault && vault.creationFee.toNumber() / LAMPORTS_PER_SOL} SOL</span></label>
          <input
            type="number"
            step="0.01"
            value={creationFee}
            onChange={(e) => setCreationFee(parseFloat(e.target.value))}
            className="p-1 border rounded"
            required
          />
        </div>

        <div className="flex flex-col">
          <label>Swap Fee: <span>{vault && `${vault.swapFeePercent / 10000}%`}</span></label>
          <input
            type="number"
            step="0.01"
            value={swapFeePercent}
            onChange={(e) => setSwapFeePercent(parseFloat(e.target.value))}
            className="p-1 border rounded"
            required
          />
        </div>

        <div className="flex flex-col">
          <label>Fee Wallet: <span>{vault && vault.feeWallet.toString()}</span></label>
          <input
            type="text"
            value={feeWallet}
            onChange={(e) => setFeeWallet(e.target.value)}
            className="p-1 border rounded"
            required
          />
        </div>

        {<button type="submit" className={`p-2 rounded-md bg-blue-500 text-white border-none ${(!vault || vault && vault.authority.toString() === wallet.publicKey?.toString()) ? "block" : "hidden"}`}>
          {!vault ? "Initialize" : "Update"}
        </button>}
      </form>
      {vault &&
        <form onSubmit={handleSubmitCreation} className='flex flex-col gap-2'>
          <div className='flex flex-col'>
            <label>Market Name:</label>
            <input
              className="p-1 border rounded"
              type="text"
              value={marketName}
              onChange={(e) => setMarketName(e.target.value)}
              required
            />
          </div>

          <div className='flex flex-col'>
            <label>Query Token:</label>
            <input
              type="text"
              className="p-1 border rounded"
              value={queryToken}
              onChange={(e) => setQueryToken(e.target.value)}
              required
            />
          </div>

          <div className='flex flex-col'>
            <label>Expires At:</label>
            <input
              type="datetime-local"
              className="p-1 border rounded"
              value={expiresAt.toISOString().slice(0, 16)}
              onChange={(e) => setExpiresAt(new Date(e.target.value))}
              required
            />
          </div>

          <div className='flex flex-col'>
            <label>Query:</label>
            <input
              type="number"
              className="p-1 border rounded"
              value={query}
              onChange={(e) => setQuery(Number(e.target.value))}
              required
            />
          </div>

          <div className='flex flex-col'>
            <label>Curve Parameter A:</label>
            <input
              type="number"
              className="p-1 border rounded"
              value={curveParamA}
              onChange={(e) => setCurveParamA(Number(e.target.value))}
              required
            />
          </div>

          <div className='flex flex-col'>
            <label>Curve Parameter B:</label>
            <input
              type="number"
              className="p-1 border rounded"
              value={curveParamB}
              onChange={(e) => setCurveParamB(Number(e.target.value))}
              required
            />
          </div>

          <div className='flex flex-col'>
            <label>Target:</label>
            <input
              type="number"
              className="p-1 border rounded"
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
              required
            />
          </div>

          <button type="submit" className="p-2 rounded-md bg-blue-500 text-white border-none">Create Prediction</button>
        </form>
      }
    </div>
  )
}