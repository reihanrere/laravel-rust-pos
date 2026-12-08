use app::models::{Order, Outlet};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn history_lists_only_the_outlets_orders(app: Application) -> laravel::Result<()> {
    let outlet = Outlet::factory().create().await?;
    let order = create!(Order::factory() { outlet: &outlet }).await?;
    Order::factory().create().await?;

    app.get(format!("/outlets/{}/orders", outlet.id))
        .await
        .assert_inertia()
        .component("Orders/Index")
        .has_count("orders.data", 1)
        .equals("orders.data.0.number", order.number);

    Ok(())
}