/* eslint-disable react-hooks/exhaustive-deps */
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useCallback, useEffect, useState } from "react";
import { MarketData } from "types";

export default function useBalance({ market }: { market?: MarketData }) {
    const { publicKey } = useWallet();
    const { connection } = useConnection();
    const [yesBalance, setYesBalance] = useState(0);
    const [noBalance, setNoBalance] = useState(0);
    
    const fetchBalance = useCallback(async () => {
        if (market && publicKey) {
            const { yesTokenMint, noTokenMint } = market;

            const yesAta = getAssociatedTokenAddressSync(yesTokenMint, publicKey);
            const noAta = getAssociatedTokenAddressSync(noTokenMint, publicKey);

            try {
                const { value: { uiAmount: yesBalance } } = await connection.getTokenAccountBalance(yesAta);
                setYesBalance(yesBalance!);
            } catch (error) {
                setYesBalance(0);
            }

            try {
                const { value: { uiAmount: noBalance } } = await connection.getTokenAccountBalance(noAta);
                setNoBalance(noBalance!);
            } catch (error) {
                setNoBalance(0);
            }
        }
    }, [market, publicKey]);

    useEffect(() => {
        fetchBalance();
    }, [market, publicKey]);

    return { yesBalance, noBalance }
}