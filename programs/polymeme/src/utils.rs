pub fn calculate_price(supply: u64, a: u64, b: u64) -> u64 {
    // price = a * supply^2 + b
    let price = a
        .checked_mul(supply.checked_mul(supply).unwrap())
        .unwrap()
        .checked_add(b)
        .unwrap();
    price
}
