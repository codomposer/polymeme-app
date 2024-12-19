use crate::*;

#[derive(Accounts)]
pub struct ResolveOutcome<'info> {
    #[account(
        mut,
        address = vault.backend_wallet,
    )]
    pub backend: Signer<'info>,

    #[account(
        seeds = [
            b"vault".as_ref(),
        ],
        bump = vault.bump,
    )]
    pub vault: Account<'info, Vault>,

    #[account(
        mut,
        seeds = [
            b"market".as_ref(),
            market.name.as_ref(),
        ],
        bump = market.bump,
    )]
    pub market: Account<'info, Market>,

    #[account(
        mut,
        address = market.creator @ CustomError::InvalidCreator
    )]
    pub creator: AccountInfo<'info>,

    #[account(
        mut,
        address = vault.fee_wallet @ CustomError::InvalidFeeWallet
    )]
    pub fee_wallet: AccountInfo<'info>,
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct ResolveOutcomeParams {
    pub yes_or_no: bool,
}

impl ResolveOutcome<'_> {
    pub fn handler(ctx: Context<Self>, params: ResolveOutcomeParams) -> Result<()> {
        let market = &mut ctx.accounts.market;

        // Ensure the outcome has not resolved
        if market.win_token_mint != Pubkey::default() {
            return Err(CustomError::OutcomeAlreadyResolved.into());
        }

        // Calculate creator's share (1% of total SOL liquidity)
        let total_share = market
            .sol_liquidity_pool
            .checked_div(100)
            .ok_or(CustomError::ArithmeticError)?;

        let creator_share = total_share;
        let platform_share = total_share;

        // Deduct creator's share from SOL liquidity pool
        market.sol_liquidity_pool = market
            .sol_liquidity_pool
            .checked_sub(creator_share)
            .unwrap()
            .checked_sub(platform_share)
            .ok_or(CustomError::ArithmeticError)?;

        // Transfer creator's share
        **market.to_account_info().try_borrow_mut_lamports()? -= 2 * creator_share;
        **ctx.accounts.creator.try_borrow_mut_lamports()? += creator_share;
        **ctx.accounts.fee_wallet.try_borrow_mut_lamports()? += platform_share;

        // Determine win token mint
        if params.yes_or_no {
            market.win_token_mint = market.yes_token_mint;
        } else {
            market.win_token_mint = market.no_token_mint;
        }

        // Emit the OutcomeResolved event
        emit!(OutcomeResolved {
            market: market.key(),
            win_token_mint: market.win_token_mint,
            creator_share,
            platform_share
        });

        Ok(())
    }
}

#[event]
pub struct OutcomeResolved {
    pub market: Pubkey,
    pub win_token_mint: Pubkey,
    pub creator_share: u64,
    pub platform_share: u64,
}
