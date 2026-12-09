use app::models::{Order, Outlet, OutletMembership, User};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::Timestamp;

#[laravel::test]
async fn history_lists_only_the_outlets_orders(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    let order = create!(Order::factory() { outlet: &outlet }).await?;
    Order::factory().create().await?;

    app.get(format!("/outlets/{}/orders", outlet.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Orders/Index")
        .has_count("orders.data", 1)
        .equals("orders.data.0.number", order.number)
        .has_count("orders.data.0.payments", 0);

    Ok(())
}

#[laravel::test]
async fn history_filters_by_status(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    create!(Order::factory().paid() { outlet: &outlet }).await?;
    create!(Order::factory().cancelled() { outlet: &outlet }).await?;

    app.get(format!("/outlets/{}/orders?status=cancelled", outlet.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .has_count("orders.data", 1)
        .equals("orders.data.0.status", "cancelled");

    Ok(())
}

#[laravel::test]
async fn history_stats_ignore_the_status_filter(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    create!(Order::factory().paid() { outlet: &outlet, total: 30_000 }).await?;
    create!(Order::factory().paid() { outlet: &outlet, total: 50_000 }).await?;
    create!(Order::factory().cancelled() { outlet: &outlet, total: 9_000 }).await?;
    Order::factory().paid().create().await?;

    app.get(format!("/outlets/{}/orders?status=cancelled", outlet.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .equals("stats.paid.count", 2)
        .equals("stats.paid.total", 80_000)
        .equals("stats.pending.total", 0)
        .equals("stats.average_paid", 40_000);

    Ok(())
}

#[laravel::test]
async fn history_searches_by_order_number(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    create!(Order::factory() { outlet: &outlet, number: 7 }).await?;
    create!(Order::factory() { outlet: &outlet, number: 142 }).await?;

    app.get(format!("/outlets/{}/orders?q=DGO-0142", outlet.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .has_count("orders.data", 1)
        .equals("orders.data.0.number", 142);
    app.get(format!("/outlets/{}/orders?q=abc", outlet.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .has_count("orders.data", 0);

    Ok(())
}

#[laravel::test]
async fn history_filters_by_the_day_in_western_indonesia_time(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    // 6 December in WIB runs from 17:00 UTC on the 5th to 17:00 UTC on the 6th.
    for (number, created_at) in [
        (1, "2026-12-05T16:59:59Z"),
        (2, "2026-12-05T17:00:00Z"),
        (3, "2026-12-06T16:59:59Z"),
        (4, "2026-12-06T17:00:00Z"),
    ] {
        let created_at: Timestamp = created_at.parse()?;
        create!(Order::factory().paid() { outlet: &outlet, number, total: 10_000, created_at }).await?;
    }

    app.get(format!("/outlets/{}/orders?date=2026-12-06", outlet.id))
        .acting_as(&user)
        .await
        .assert_inertia()
        .has_count("orders.data", 2)
        .equals("stats.paid.count", 2)
        .equals("stats.paid.total", 20_000);

    Ok(())
}
