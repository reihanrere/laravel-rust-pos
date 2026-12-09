use app::models::{MenuItem, Outlet, OutletMembership, OutletMenuItem, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_pos_lists_only_active_menu_items_of_the_outlet(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    OutletMenuItem::factory()
        .count(2)
        .for_(OutletMenuItem::outlet, &outlet)
        .create()
        .await?;
    create!(OutletMenuItem::factory() { outlet: &outlet, is_active: false }).await?;
    OutletMenuItem::factory().create().await?;

    app.get(format!("/outlets/{}/menu-items", outlet.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Pos/Index")
        .has_count("menuItems", 2);

    Ok(())
}

#[laravel::test]
async fn the_pos_sorts_menu_items_by_name(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    for name in ["Soto Betawi", "Es Teh Manis", "Nasi Goreng Kampung"] {
        let menu_item = create!(MenuItem::factory() { name }).await?;
        create!(OutletMenuItem::factory() { outlet: &outlet, menu_item: &menu_item }).await?;
    }

    app.get(format!("/outlets/{}/menu-items", outlet.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .equals("menuItems.0.menu_item.name", "Es Teh Manis")
        .equals("menuItems.1.menu_item.name", "Nasi Goreng Kampung")
        .equals("menuItems.2.menu_item.name", "Soto Betawi");

    Ok(())
}
