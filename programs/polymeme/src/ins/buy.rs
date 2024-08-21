use crate::*;

#[derive(Accounts)]
pub struct Buy<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,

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

    #[account(mut, address = vault.fee_wallet)]
    pub fee_wallet: SystemAccount<'info>,

    #[account(
        mut,
        address = market.yes_token_mint,
    )]
    pub yes_token_mint: Account<'info, Mint>,

    #[account(
        mut,
        address = market.no_token_mint,
    )]
    pub no_token_mint: Account<'info, Mint>,

    #[account(
        mut,
        associated_token::mint = yes_token_mint,
        associated_token::authority = buyer,
    )]
    pub yes_buyer_ata: Account<'info, TokenAccount>,

    #[account(
        mut,
        associated_token::mint = no_token_mint,
        associated_token::authority = buyer,
    )]
    pub no_buyer_ata: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,

    pub system_program: Program<'info, System>,
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct BuyParams {
    pub amount_sol: u64,
    pub token_type: TokenType,
}

impl Buy<'_> {
    pub fn handler(ctx: Context<Self>, params: BuyParams) -> Result<()> {
        let market = &mut ctx.accounts.market;
        let vault = &ctx.accounts.vault;

        // Ensure market has not expired
        let current_timestamp = Clock::get()?.unix_timestamp as u64;
        if current_timestamp >= market.expires_at {
            return Err(CustomError::MarketExpired.into());
        }

        // Calculate the swap fee
        let swap_fee = params
            .amount_sol
            .checked_mul(vault.swap_fee_percent as u64)
            .unwrap()
            .checked_div(10_000) // Convert percent to basis points (1% = 100 basis points)
            .unwrap();

        // Calculate the amount of SOL after deducting the swap fee
        let net_amount_sol = params.amount_sol.checked_sub(swap_fee).unwrap();

        // Transfer the fee to the fee_wallet
        system_program::transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                system_program::Transfer {
                    from: ctx.accounts.buyer.to_account_info(),
                    to: ctx.accounts.fee_wallet.to_account_info(),
                },
            ),
            swap_fee,
        )?;

        // Determine the current supply of the token
        let (current_supply, a, b) = match params.token_type {
            TokenType::Yes => (
                market.yes_token_supply,
                market.curve_params.0,
                market.curve_params.1,
            ),
            TokenType::No => (
                market.no_token_supply,
                market.curve_params.0,
                market.curve_params.1,
            ),
        };

        // Calculate the price per token based on the bonding curve
        let price_per_token = calculate_price(current_supply, a, b);

        // Calculate the number of tokens that can be bought with the provided SOL
        let tokens_to_mint = net_amount_sol.checked_div(price_per_token).unwrap();

        // Update the market state with the new supply and SOL liquidity
        match params.token_type {
            TokenType::Yes => {
                market.yes_token_supply =
                    market.yes_token_supply.checked_add(tokens_to_mint).unwrap();
            }
            TokenType::No => {
                market.no_token_supply =
                    market.no_token_supply.checked_add(tokens_to_mint).unwrap();
            }
        }

        market.sol_liquidity_pool = market
            .sol_liquidity_pool
            .checked_add(net_amount_sol)
            .unwrap();

        // Market PDA Signer
        let market = &ctx.accounts.market;
        let market_name = market.market_name.clone();
        let bump = market.bump;
        let seeds = [b"market".as_ref(), market_name.as_ref(), &[bump]];
        let signer = &[&seeds[..]];

        // Mint the tokens to the buyer
        // (Minting logic should be here based on the token_type)
        match params.token_type {
            TokenType::Yes => {
                mint_to(
                    CpiContext::new_with_signer(
                        ctx.accounts.token_program.to_account_info(),
                        MintTo {
                            mint: ctx.accounts.yes_token_mint.to_account_info(),
                            to: ctx.accounts.yes_buyer_ata.to_account_info(),
                            authority: ctx.accounts.market.to_account_info(),
                        },
                        signer,
                    ),
                    tokens_to_mint,
                )?;
            }
            TokenType::No => {
                mint_to(
                    CpiContext::new_with_signer(
                        ctx.accounts.token_program.to_account_info(),
                        MintTo {
                            mint: ctx.accounts.no_token_mint.to_account_info(),
                            to: ctx.accounts.no_buyer_ata.to_account_info(),
                            authority: ctx.accounts.market.to_account_info(),
                        },
                        signer,
                    ),
                    tokens_to_mint,
                )?;
            }
        }

        Ok(())
    }
}
