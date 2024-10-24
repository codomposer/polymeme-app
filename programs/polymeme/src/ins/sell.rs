use crate::*;

#[derive(Accounts)]
pub struct Sell<'info> {
    #[account(mut)]
    pub seller: Signer<'info>,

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

    #[account(mut, address = vault.fee_wallet)]
    pub fee_wallet: SystemAccount<'info>,

    #[account(
        mut, 
        constraint = market.yes_token_mint == token_mint.key() || market.no_token_mint == token_mint.key() @ CustomError::InvalidToken
    )]
    pub token_mint: Account<'info, Mint>,

    #[account(
        mut,
        associated_token::mint = token_mint,
        associated_token::authority = seller,
    )]
    pub seller_ata: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,

    pub system_program: Program<'info, System>,
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct SellParams {
    pub amount_token: u64,
}

impl Sell<'_> {
    pub fn handler(ctx: Context<Self>, params: SellParams) -> Result<()> {
        let market = &mut ctx.accounts.market;
        let vault = &ctx.accounts.vault;
        let mut yes_token_supply: u64 = 0;
        let mut no_token_supply: u64 = 0;

        // Check market expiration
        let current_time = Clock::get()?.unix_timestamp as u64;
        if current_time >= market.expires_at {
            return Err(CustomError::MarketExpired.into());
        }

        // Determine the current supply of the token
        let (mut current_supply, a, b) = if ctx.accounts.token_mint.key() == market.yes_token_mint {
            (
                market.yes_token_supply,
                market.curve_param_a,
                market.curve_param_b,
            )
        } else {
            (
                market.no_token_supply,
                market.curve_param_a,
                market.curve_param_b,
            )
        };

        // Calculate the price per token based on the bonding curve
        let price_per_token = calculate_price(current_supply, a, b);

        // Calculate the amount of SOL to return to the user
        let sol_to_return = price_per_token
            .checked_mul(params.amount_token)
            .unwrap()
            .checked_div(1_000_000_000)
            .unwrap();

        // Calculate the fee and adjust the SOL to return
        let fee = (sol_to_return as u128)
            .checked_mul(vault.swap_fee_percent as u128)
            .unwrap()
            .checked_div(10000)
            .unwrap() as u64;
        let amount_after_fee = sol_to_return.checked_sub(fee).unwrap();

        // Ensure there is sufficient liquidity in the pool
        if sol_to_return > market.sol_liquidity_pool {
            return Err(CustomError::InsufficientLiquidityProvision.into());
        }

        // Update the market state with the new supply and SOL liquidity
        if ctx.accounts.token_mint.key() == market.yes_token_mint {
            market.yes_token_supply = market.yes_token_supply.checked_sub(params.amount_token).unwrap();
            current_supply = market.yes_token_supply;
            yes_token_supply = market.yes_token_supply;
        } else if ctx.accounts.token_mint.key() == market.no_token_mint {
            market.no_token_supply = market.no_token_supply.checked_sub(params.amount_token).unwrap();
            current_supply = market.no_token_supply;
            no_token_supply = market.no_token_supply;
        }

        market.sol_liquidity_pool = market
            .sol_liquidity_pool
            .checked_sub(sol_to_return)
            .unwrap();
        
        msg!("Pot: {}", market.sol_liquidity_pool);

        // Burn the tokens from the seller accountc
        burn(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Burn {
                    mint: ctx.accounts.token_mint.to_account_info(),
                    from: ctx.accounts.seller_ata.to_account_info(),
                    authority: ctx.accounts.seller.to_account_info(),
                },
            ),
            params.amount_token,
        )?;

        // Transfer SOL from the market to the fee wallet and seller
        // Transfer fee to the fee wallet
        **ctx
            .accounts
            .market
            .to_account_info()
            .try_borrow_mut_lamports()? -= fee;
        **ctx.accounts.fee_wallet.try_borrow_mut_lamports()? += fee;

        // Transfer SOL to the seller
        **ctx
            .accounts
            .market
            .to_account_info()
            .try_borrow_mut_lamports()? -= amount_after_fee;
        **ctx.accounts.seller.try_borrow_mut_lamports()? += amount_after_fee;

        // Recalculate the price per token after updating the supply
        let updated_price_per_token = calculate_price(current_supply, a, b);

        // Emit the TokensSold event
        emit!(TokensSold {
            seller: ctx.accounts.seller.key(),
            market: ctx.accounts.market.key(),
            token_mint: ctx.accounts.token_mint.key(),
            amount_token: params.amount_token,
            sol_returned: amount_after_fee,
            updated_price_per_token: updated_price_per_token
        });

        // Log the details to the transaction log
        msg!("TokensSold Event:");
        msg!("Seller: {}", ctx.accounts.seller.key());
        msg!("Market: {}", ctx.accounts.market.key());
        msg!("Token Mint: {}", ctx.accounts.token_mint.key());
        msg!("Amount Token: {}", params.amount_token);
        msg!("SOL Returned: {}", amount_after_fee);
        msg!("Updated Price per Token: {}", updated_price_per_token);
        msg!("Yes Token Supply: {}", yes_token_supply);
        msg!("No Token Supply: {}", no_token_supply);

        Ok(())
    }
}

// Define the event struct for when tokens are sold
#[event]
pub struct TokensSold {
    pub seller: Pubkey,
    pub market: Pubkey,
    pub token_mint: Pubkey,
    pub amount_token: u64,
    pub sol_returned: u64,
    pub updated_price_per_token: u64
}
