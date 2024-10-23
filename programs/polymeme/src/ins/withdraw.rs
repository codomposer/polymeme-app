use crate::*;

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(mut)]
    pub winner: Signer<'info>,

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
        address = market.win_token_mint,
    )]
    pub win_token_mint: Account<'info, Mint>,

    #[account(
        mut,
        associated_token::mint = win_token_mint,
        associated_token::authority = winner,
    )]
    pub winner_ata: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct ClosePda<'info> {
    #[account(mut)]
    pub signer: Signer<'info>,

    /// CHECK:
    #[account(mut)]
    pub pda: AccountInfo<'info>,

    pub system_program: Program<'info, System>,
}

impl Withdraw<'_> {
    pub fn handler(ctx: Context<Self>) -> Result<()> {
        let market = &mut ctx.accounts.market;

        // Ensure the outcome has resolved
        if market.win_token_mint == Pubkey::default() {
            return Err(CustomError::OutcomeNotResolved.into());
        }

        // Determine win token total supply
        let win_token_spply = if market.win_token_mint == market.yes_token_mint {
            market.yes_token_supply
        } else {
            market.no_token_supply
        };

        // Winner token balance
        let token_amount = ctx.accounts.winner_ata.amount;

        // Calculate user's share of the SOL pool
        let user_share = if win_token_spply == 0 {
            0
        } else {
            (token_amount as u128 * market.sol_liquidity_pool as u128 / win_token_spply as u128)
                as u64
        };

        // Burn winner's token
        burn(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Burn {
                    mint: ctx.accounts.win_token_mint.to_account_info(),
                    from: ctx.accounts.winner_ata.to_account_info(),
                    authority: ctx.accounts.winner.to_account_info(),
                },
            ),
            token_amount,
        )?;

        // Transfer the user's share of SOL to their wallet
        **ctx
            .accounts
            .market
            .to_account_info()
            .try_borrow_mut_lamports()? -= user_share;
        **ctx
            .accounts
            .winner
            .to_account_info()
            .try_borrow_mut_lamports()? += user_share;

        Ok(())
    }
}

impl ClosePda<'_> {
    pub fn handler(ctx: Context<Self>) -> Result<()> {
        let dest_account_info = ctx.accounts.signer.to_account_info();
        let source_account_info = ctx.accounts.pda.to_account_info();
        let dest_starting_lamports = dest_account_info.lamports();
        **dest_account_info.lamports.borrow_mut() = dest_starting_lamports
            .checked_add(source_account_info.lamports())
            .unwrap();
        **source_account_info.lamports.borrow_mut() = 0;

        Ok(())
    }
}