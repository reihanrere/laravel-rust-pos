use laravel::db::seeder;
use laravel::model::create;

use crate::models::{Outlet, OutletMenuItem, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    // User::factory().count(10).create().await?;

    create!(User::factory() {
        name: "Test User",
        email: "test@example.com",
    })
    .await?;

    let outlet = create!(Outlet::factory() { name: "Outlet Pusat" }).await?;

    OutletMenuItem::factory()
        .count(8)
        .for_(OutletMenuItem::outlet, &outlet)
        .create()
        .await?;

    Ok(())
}
