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

#[laravel::test]
async fn history_filters_by_status(app: Application) -> laravel::Result<()> {
    let outlet = Outlet::factory().create().await?;
    create!(Order::factory().paid() { outlet: &outlet }).await?;
    create!(Order::factory().cancelled() { outlet: &outlet }).await?;

    app.get(format!("/outlets/{}/orders?status=cancelled", outlet.id))
        .await
        .assert_inertia()
        .has_count("orders.data", 1)
        .equals("orders.data.0.status", "cancelled");

    Ok(())
}

#[laravel::test]
async fn history_stats_ignore_the_status_filter(app: Application) -> laravel::Result<()> {
    let outlet = Outlet::factory().create().await?;
    create!(Order::factory().paid() { outlet: &outlet, total: 30_000 }).await?;
    create!(Order::factory().paid() { outlet: &outlet, total: 50_000 }).await?;
    create!(Order::factory().cancelled() { outlet: &outlet, total: 9_000 }).await?;
    Order::factory().paid().create().await?;

    app.get(format!("/outlets/{}/orders?status=cancelled", outlet.id))
        .await
        .assert_inertia()
        .equals("stats.paid.count", 2)
        .equals("stats.paid.total", 80_000)
        .equals("stats.pending.total", 0)
        .equals("stats.average_paid", 40_000);

    Ok(())
}
