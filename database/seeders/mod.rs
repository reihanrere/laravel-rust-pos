use laravel::db::seeder;
use laravel::model::create;

use crate::models::{MenuItem, Outlet, OutletMembership, OutletMenuItem, OutletRole, User};

const OUTLETS: [(&str, &str); 2] = [("Cabang Dago", "DGO"), ("Cabang Cinere", "CNR")];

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

const USERS: [(&str, &str, OutletRole); 3] = [
    ("Owner", "owner@example.com", OutletRole::Owner),
    ("Cashier", "cashier@example.com", OutletRole::Cashier),
    ("Kitchen", "kitchen@example.com", OutletRole::Kitchen),
];

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let mut menu_items = Vec::new();

    for (name, price, is_active) in MENU {
        let menu_item = create!(MenuItem::factory() {
            name
        })
        .await?;

        menu_items.push((menu_item, price, is_active));
    }

    let mut users = Vec::new();

    for (name, email, role) in USERS {
        let user = create!(User::factory() {
            name,
            email,
        })
        .await?;

        users.push((user, role));
    }

    for (name, code) in OUTLETS {
        let outlet = create!(Outlet::factory() { name, code }).await?;

        for (menu_item, price, is_active) in &menu_items {
            create!(OutletMenuItem::factory() {
                outlet: &outlet,
                menu_item,
                price: *price,
                is_active: *is_active,
            })
            .await?;
        }

        for (user, role) in &users {
            create!(OutletMembership::factory() {
                user,
                outlet: &outlet,
                role: *role,
            })
            .await?;
        }
    }

    Ok(())
}
