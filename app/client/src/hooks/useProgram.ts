import { AnchorProvider, Program } from '@coral-xyz/anchor';
import { useState, useEffect } from 'react';
import { IDL, Polymeme } from 'idl/polymeme';
import idl from 'idl/polymeme.json';
import { useAnchorWallet, useConnection } from '@solana/wallet-adapter-react';
import { Keypair } from '@solana/web3.js';
import NodeWallet from '@coral-xyz/anchor/dist/cjs/nodewallet';

const useProgram = () => {
    const anchorWallet = useAnchorWallet();
    const { connection } = useConnection();
    const [program, setProgram] = useState<Program<Polymeme>>();

    useEffect(() => {
        if (!connection) return;

        const provider = new AnchorProvider(connection, anchorWallet || new NodeWallet(Keypair.generate()), { preflightCommitment: "processed" });
        const program = new Program(IDL, idl.metadata.address, provider);
        setProgram(program);
    }, [anchorWallet, connection]);
    
    return program;
};

export default useProgram;