pub mod state;
pub mod ins;
pub mod utils;

use state::*;
use ins::*;
use utils::*;

use anchor_lang::prelude::*;

declare_id!("2VRWNVPFfKtgn4Cqm44aQJ1TS7pADEJbgYAhXXyiFzW4");

#[program]
pub mod polymeme {
    use super::*;

    pub fn create_prediction(
        ctx: Context<CreatePrediction>,
        market_name: String,
        expires_at: u64,
        query: String,
        curve_params: (u64, u64),
    ) -> Result<()> {
        let market = &mut ctx.accounts.market;
        market.market_name = market_name;
        market.expires_at = expires_at;
        market.query = query;
        market.yes_token_supply = 0;
        market.no_token_supply = 0;
        market.sol_liquidity_pool = 0;
        market.curve_params = curve_params;

        // Initialize Yes and No tokens and bonding curves
        Ok(())
    }

    pub fn buy_tokens(
        ctx: Context<BuyTokens>,
        amount_sol: u64,
        token_type: TokenType,
    ) -> Result<()> {
        let market = &mut ctx.accounts.market;
    
        // Determine the current supply of the token
        let (current_supply, a, b) = match token_type {
            TokenType::Yes => (market.yes_token_supply, market.curve_params.0, market.curve_params.1),
            TokenType::No => (market.no_token_supply, market.curve_params.0, market.curve_params.1),
        };
    
        // Calculate the price per token based on the bonding curve
        let price_per_token = calculate_price(current_supply, a, b);
    
        // Calculate the number of tokens that can be bought with the provided SOL
        let tokens_to_mint = amount_sol.checked_div(price_per_token).unwrap();
    
        // Update the market state with the new supply and SOL liquidity
        match token_type {
            TokenType::Yes => {
                market.yes_token_supply = market.yes_token_supply.checked_add(tokens_to_mint).unwrap();
            },
            TokenType::No => {
                market.no_token_supply = market.no_token_supply.checked_add(tokens_to_mint).unwrap();
            },
        }
    
        market.sol_liquidity_pool = market.sol_liquidity_pool.checked_add(amount_sol).unwrap();
    
        // Mint the tokens to the buyer
        // (Minting logic should be here based on the token_type)
    
        Ok(())
    }

    pub fn sell_tokens(
        ctx: Context<SellTokens>,
        amount_token: u64,
        token_type: TokenType,
    ) -> Result<()> {
        let market = &mut ctx.accounts.market;
    
        // Determine the current supply of the token
        let (current_supply, a, b) = match token_type {
            TokenType::Yes => (market.yes_token_supply, market.curve_params.0, market.curve_params.1),
            TokenType::No => (market.no_token_supply, market.curve_params.0, market.curve_params.1),
        };
    
        // Calculate the price per token based on the bonding curve
        let price_per_token = calculate_price(current_supply, a, b);
    
        // Calculate the amount of SOL to return to the user
        let sol_to_return = price_per_token.checked_mul(amount_token).unwrap();
    
        // Update the market state with the new supply and SOL liquidity
        match token_type {
            TokenType::Yes => {
                market.yes_token_supply = market.yes_token_supply.checked_sub(amount_token).unwrap();
            },
            TokenType::No => {
                market.no_token_supply = market.no_token_supply.checked_sub(amount_token).unwrap();
            },
        }
    
        market.sol_liquidity_pool = market.sol_liquidity_pool.checked_sub(sol_to_return).unwrap();
    
        // Transfer SOL from the vault to the seller
        // (Transfer logic should be here using anchor_spl::token::transfer)
    
        Ok(())
    }
}