use crate::*;

#[derive(Accounts)]
pub struct ResolveOutcome<'info> {
    #[account(
        mut,
        address = market.creator,
    )]
    pub creator: Signer<'info>,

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
            market.market_name.as_ref(),
        ],
        bump = market.bump,
    )]
    pub market: Account<'info, Market>,
}

impl ResolveOutcome<'_> {
    pub fn handler(ctx: Context<Self>) -> Result<()> {
        let market = &mut ctx.accounts.market;

        // Ensure market has expired
        let current_timestamp = Clock::get()?.unix_timestamp as u64;
        if current_timestamp >= market.expires_at {
            return Err(CustomError::MarketNotExpired.into());
        }

        // Ensure the outcome has not resolved
        if market.win_token_mint != Pubkey::default() {
            return  Err(CustomError::OutcomeAlreadyResolved.into());
        }

        // Fetch price from oracle service

        // Determine win token mint
        market.win_token_mint = market.yes_token_mint;

        Ok(())
    }
}