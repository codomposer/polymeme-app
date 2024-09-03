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
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct ResolveOutcomeParams {
    pub yes_or_no: bool,
}

impl ResolveOutcome<'_> {
    pub fn handler(ctx: Context<Self>, params: ResolveOutcomeParams) -> Result<()> {
        let market = &mut ctx.accounts.market;

        // Ensure market has expired
        let current_timestamp = Clock::get()?.unix_timestamp as u64;
        if current_timestamp < market.expires_at {
            return Err(CustomError::MarketNotExpired.into());
        }

        // Ensure the outcome has not resolved
        if market.win_token_mint != Pubkey::default() {
            return Err(CustomError::OutcomeAlreadyResolved.into());
        }

        // Determine win token mint
        if params.yes_or_no {
            market.win_token_mint = market.yes_token_mint;
        } else {
            market.win_token_mint = market.no_token_mint
        }

        // Emit the OutcomeResolved event
        emit!(OutcomeResolved {
            market: market.key(),
            win_token_mint: market.win_token_mint,
        });

        Ok(())
    }
}

// Define the event struct for when the market outcome is resolved
#[event]
pub struct OutcomeResolved {
    pub market: Pubkey,
    pub win_token_mint: Pubkey,
}
