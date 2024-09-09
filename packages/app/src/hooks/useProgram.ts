import { useState, useEffect } from 'react';
import { AnchorProvider, Program } from '@coral-xyz/anchor';
import { useAnchorWallet, useConnection } from '@solana/wallet-adapter-react';
import idl from '@/idl/polymeme.json';
import { IDL, Polymeme } from '@/idl/polymeme';

const useProgram = () => {
    const anchorWallet = useAnchorWallet();
    const { connection } = useConnection();
    const [program, setProgram] = useState<Program<Polymeme>>();

    useEffect(() => {
        if (!connection || !anchorWallet) return;
        const provider = new AnchorProvider(connection, anchorWallet, { preflightCommitment: "processed" });
        const program = new Program(IDL, idl.metadata.address, provider);
        setProgram(program);
    }, [anchorWallet, connection]);

    return program;
};

export default useProgram;