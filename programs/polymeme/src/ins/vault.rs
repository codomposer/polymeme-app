use crate::*;

#[derive(Accounts)]
pub struct InitializeVault<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        init,
        payer = authority,
        space = Vault::LEN + 8,
        seeds = [
            b"vault".as_ref(),
        ],
        bump,
    )]
    pub vault: Account<'info, Vault>,

    pub system_program: Program<'info, System>,
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct InitializeVaultParams {
    pub fee_wallet: Pubkey,
    pub creation_fee: u64,
    pub swap_fee_percent: u16,
    pub backend_wallet: Pubkey,
}

impl InitializeVault<'_> {
    pub fn handler(ctx: Context<Self>, params: InitializeVaultParams) -> Result<()> {
        let vault = &mut ctx.accounts.vault;

        vault.fee_wallet = params.fee_wallet;
        vault.backend_wallet = params.backend_wallet;
        vault.creation_fee = params.creation_fee;
        vault.swap_fee_percent = params.swap_fee_percent;
        vault.authority = ctx.accounts.authority.key();
        vault.bump = ctx.bumps.vault;

        Ok(())
    }
}

#[derive(Accounts)]
pub struct UpdateVault<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        mut,
        seeds = [
            b"vault".as_ref(),
        ],
        bump = vault.bump,
        has_one = authority
    )]
    pub vault: Account<'info, Vault>,
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct UpdateVaultParams {
    pub fee_wallet: Pubkey,
    pub creation_fee: u64,
    pub swap_fee_percent: u16,
    pub backend_wallet: Pubkey,
}

impl UpdateVault<'_> {
    pub fn handler(ctx: Context<Self>, params: UpdateVaultParams) -> Result<()> {
        let vault = &mut ctx.accounts.vault;

        vault.fee_wallet = params.fee_wallet;
        vault.creation_fee = params.creation_fee;
        vault.swap_fee_percent = params.swap_fee_percent;
        vault.backend_wallet = params.backend_wallet;

        Ok(())
    }
}
