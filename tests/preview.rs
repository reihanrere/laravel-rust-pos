use app::models::Outlet;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_component_preview_is_hidden_outside_local(app: Application) {
    for path in [
        "/_preview",
        "/_preview/options?q=beras",
        "/_preview/load-more",
        "/_preview/menu",
        "/_preview/kasir",
        "/_preview/dapur",
        "/_preview/login",
    ] {
        app.get(path).await.assert_not_found();
    }
}

#[laravel::test]
async fn demo_persona_is_not_shared_outside_local(app: Application) -> laravel::Result<()> {
    let outlet = Outlet::factory().create().await?;

    app.get(format!("/outlets/{}/menu-items", outlet.id))
        .await
        .assert_inertia()
        .equals("auth.user", serde_json::Value::Null)
        .has_count("outlets", 0)
        .equals("activeOutlet", serde_json::Value::Null)
        .equals("shift", serde_json::Value::Null);

    Ok(())
}
