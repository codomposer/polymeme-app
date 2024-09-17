pub fn calculate_price(supply: u64, a: u64, b: u64) -> u64 {
    let scale_factor: u64 = 1_000_000_000; 
    let scaled_supply = supply.checked_div(scale_factor).unwrap();
    // price = a * supply^2 + b
    let scaled_price = a
        .checked_div(10000)
        .unwrap()
        .checked_mul(scaled_supply)
        .unwrap()
        .checked_mul(scaled_supply)   // a * supply^2
        .unwrap()
        .checked_add(b)               // Add the constant b
        .unwrap();

    scaled_price
}
