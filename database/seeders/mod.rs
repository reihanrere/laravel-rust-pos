use laravel::db::seeder;
use laravel::model::create;

use crate::models::{MenuItem, Outlet, OutletMenuItem, User};

// The sample menu of the design (frame 01.2), so the POS looks like the mockups out of the box.
const MENU: [(&str, i64, bool); 16] = [
    ("Nasi Goreng Kampung", 28_000, true),
    ("Nasi Goreng Seafood", 35_000, true),
    ("Mie Goreng Jawa", 26_000, true),
    ("Mie Kuah Ayam", 25_000, true),
    ("Ayam Bakar Madu", 32_000, true),
    ("Ayam Penyet Sambal Ijo", 30_000, true),
    ("Soto Betawi", 29_000, true),
    ("Sate Ayam 10 Tusuk", 30_000, true),
    ("Gado-gado", 22_000, true),
    ("Tahu Telur", 20_000, false),
    ("Kerupuk Udang", 5_000, true),
    ("Tempe Mendoan", 12_000, true),
    ("Es Teh Manis", 6_000, true),
    ("Es Jeruk", 9_000, true),
    ("Kopi Susu Gula Aren", 18_000, true),
    ("Air Mineral", 5_000, true),
];

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    // User::factory().count(10).create().await?;

    create!(User::factory() {
        name: "Test User",
        email: "test@example.com",
    })
    .await?;

    let outlet = create!(Outlet::factory() { name: "Cabang Dago" }).await?;

    for (name, price, is_active) in MENU {
        let menu_item = create!(MenuItem::factory() { name }).await?;
        create!(OutletMenuItem::factory() {
            outlet: &outlet,
            menu_item: &menu_item,
            price,
            is_active,
        })
        .await?;
    }

    Ok(())
}
