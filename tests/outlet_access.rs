use app::models::{Order, Outlet, OutletMembership, OutletRole, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn cashiers_cannot_reach_another_outlet(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    create!(OutletMembership::factory() { user: &user }).await?;
    let other = Outlet::factory().create().await?;
    let order = create!(Order::factory() { outlet: &other }).await?;

    for path in [
        format!("/outlets/{}/menu-items", other.id),
        format!("/outlets/{}/orders", other.id),
        format!("/orders/{}", order.id),
    ] {
        app.get(path).acting_as(&user).await.assert_not_found();
    }
    app.post(format!("/outlets/{}/orders", other.id))
        .acting_as(&user)
        .json(json!({
            "checkout_key": "7f3c2a91-0000-4000-8000-00000000e04b",
            "items": [{ "outlet_menu_item_id": order.id, "quantity": 1 }],
            "cash_received": 30_000,
        }))
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn kitchen_staff_cannot_sell(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet, role: OutletRole::Kitchen }).await?;

    app.get(format!("/outlets/{}/menu-items", outlet.id))
        .acting_as(&user)
        .await
        .assert_not_found();

    Ok(())
}
