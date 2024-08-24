/* eslint-disable react-hooks/exhaustive-deps */
import { useWallet } from '@solana/wallet-adapter-react';
import useProgram from 'hooks/useProgram';
import { createPrediction, initializeVault, resolveOutcome } from 'libs/methods';
import { useEffect, useState } from 'react';
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import useFetchVault from 'hooks/useFetchVault';
import { LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import { BN } from '@project-serum/anchor';
import { getMarketPda } from 'libs/utils';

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
  const [queryToken, setQureyToken] = useState('');
  const [expiresAt, setExpiresAt] = useState(new Date());
  const [query, setQuery] = useState(0);
  const [curveParamA, setCurveParamA] = useState(0);
  const [curveParamB, setCurveParamB] = useState(0);
  const [target, setTarget] = useState(0);

  const handleInitializeVault = async () => {
    if (!program) return;
    await initializeVault(wallet, program, new PublicKey(feeWallet), creationFee * LAMPORTS_PER_SOL, swapFeePercent * 1000);
    setReload({});
  }

  useEffect(() => {
    if (vault) {
      setCreationFee(vault.creationFee.toNumber() / LAMPORTS_PER_SOL);
      setSwapFeePercent(vault.swapFeePercent / 10000);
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

    await createPrediction(wallet, program, marketName, expiresAt, new PublicKey(queryToken), query, target, curveParamA, curveParamB);
  }

  return (
    <div className='flex flex-col gap-2'>
      <WalletMultiButton />
      <div className="flex gap-2 items-center">
        Creation Fee: {!!vault && vault.creationFee.toNumber() / LAMPORTS_PER_SOL}
        <input type="number" step={0.01} value={creationFee} onChange={(e) => setCreationFee(parseFloat(e.target.value))} />
        Swap Fee: {vault && `${vault.swapFeePercent / 10000}%`}
        <input type="number" step={0.01} value={swapFeePercent} onChange={(e) => setSwapFeePercent(parseFloat(e.target.value))} />
        Fee Wallet: <input type='text' value={feeWallet} onChange={(e) => setFeeWallet(e.target.value)} />
      </div>
      {!vault && <button onClick={handleInitializeVault}>Initialize</button>}
      {vault &&
        <div className='flex flex-col gap-2'>
          Market Name: <input value={marketName} onChange={(e) => setMarketName(e.target.value)} type="text" />

          <input type='date' value={expiresAt.toString()} onChange={(e) => {
            console.log(e.target.value);
          }} />
          <button onClick={handleCreatePrediction}>Create Prediction</button>
        </div>}
    </div>
  )
}