use app::models::{Outlet, OutletMenuItem};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_outlet_menu_lists_only_active_items(app: Application) -> laravel::Result<()> {
    let outlet = Outlet::factory().create().await?;
    OutletMenuItem::factory()
        .count(2)
        .for_(OutletMenuItem::outlet, &outlet)
        .create()
        .await?;
    create!(OutletMenuItem::factory() { outlet: &outlet, is_active: false }).await?;

    app.get(&format!("/outlets/{}/menu-items", outlet.id))
        .await
        .assert_inertia()
        .component("Outlets/MenuItems/Index")
        .has_count("menuItems", 2);

    Ok(())
}
