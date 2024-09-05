import { useState, useEffect, useCallback } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { getVaultPda } from '@/lib/utils';
import useProgram from './useProgram';

const useFetchVault = (reload: {}) => {
  const [vault, setVault] = useState<VaultData>();
  const program = useProgram();

  const fetchVault = useCallback(async () => {
    if (!program) return;
    try {
      const [vault] = getVaultPda();
      const vaultData = await program.account.vault.fetchNullable(vault);
      if (vaultData) {
        setVault(vaultData);
      } else {
        setVault(undefined);
      }
    } catch (error) {
      console.log(error);
    }
  }, [program]);

  useEffect(() => {
    fetchVault();
  }, [program, fetchVault, reload]);

  return { vault };
};

export default useFetchVault;