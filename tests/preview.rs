use app::models::{Outlet, OutletMembership, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_component_preview_is_hidden_outside_local(app: Application) {
    for path in [
        "/_preview",
        "/_preview/options?q=beras",
        "/_preview/load-more",
        "/_preview/menu",
        "/_preview/pos",
        "/_preview/kitchen",
        "/_preview/login",
    ] {
        app.get(path).await.assert_not_found();
    }
}

#[laravel::test]
async fn shared_props_come_from_the_signed_in_user(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;

    app.get(format!("/outlets/{}/menu-items", outlet.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .equals("auth.user.name", user.name.clone())
        .equals("auth.user.role", "cashier")
        .has_count("outlets", 1)
        .equals("activeOutlet.id", outlet.id.to_string())
        .equals("shift", serde_json::Value::Null);

    Ok(())
}
