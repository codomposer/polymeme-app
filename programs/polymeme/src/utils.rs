use crate::*;

pub fn calculate_price(supply: u64, a: u64, b: u64) -> u64 {
    let scale_factor: u64 = 1_000_000_000;
    let scaled_supply = supply.checked_div(scale_factor).unwrap();
    // price = a * supply^2 + b
    let scaled_price = a
        .checked_mul(scaled_supply)
        .unwrap()
        .checked_mul(scaled_supply) // a * supply^2
        .unwrap()
        .checked_div(10000)
        .unwrap()
        .checked_add(b) // Add the constant b
        .unwrap();

    scaled_price
}

pub fn check_param(curve_param: u64) -> Result<()> {
    // Check if `curve_param` is zero
    if curve_param == 0 {
        return Err(CustomError::ParameterIsZero.into());
    }
    Ok(())
}
