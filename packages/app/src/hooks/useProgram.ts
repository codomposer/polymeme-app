import { useState, useEffect } from "react";
import { AnchorProvider, Program } from "@coral-xyz/anchor";
import { useAnchorWallet, useConnection } from "@solana/wallet-adapter-react";

import { idl, PolymemeIdlType } from "@/idl";

const useProgram = () => {
  const anchorWallet = useAnchorWallet();
  const { connection } = useConnection();
  const [program, setProgram] = useState<Program<PolymemeIdlType>>();

  useEffect(() => {
    if (!connection || !anchorWallet) return;
    const provider = new AnchorProvider(connection, anchorWallet, {
      preflightCommitment: "processed"
    });
    const program = new Program(idl, idl.metadata.address, provider);
    setProgram(program);
  }, [anchorWallet, connection]);

  return program;
};

export default useProgram;
