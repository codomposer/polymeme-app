use anchor_lang::prelude::*;

declare_id!("2VRWNVPFfKtgn4Cqm44aQJ1TS7pADEJbgYAhXXyiFzW4");

#[program]
pub mod polymeme {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Greetings from: {:?}", ctx.program_id);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize {}
