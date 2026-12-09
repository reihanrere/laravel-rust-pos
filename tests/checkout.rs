use app::models::{Order, Outlet, OutletMembership, OutletMenuItem, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn cash_checkout_stores_the_order_items_and_payment(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    let rice = create!(OutletMenuItem::factory() { outlet: &outlet, price: 28_000 }).await?;
    let tea = create!(OutletMenuItem::factory() { outlet: &outlet, price: 11_000 }).await?;
    let key = "7f3c2a91-0000-4000-8000-00000000e04b";

    let response = app
        .post(format!("/outlets/{}/orders", outlet.id))
        .acting_as(&user)
        .json(json!({
            "checkout_key": key,
            "items": [
                { "outlet_menu_item_id": rice.id, "quantity": 1 },
                { "outlet_menu_item_id": tea.id, "quantity": 2 },
            ],
            "cash_received": 60_000,
        }))
        .await;

    let order = Order::query().first_or_fail().await?;
    response.assert_redirect_to(format!("/orders/{}", order.id));
    app.assert_database_has("orders", json!({ "status": "paid", "total": 50_000 }))
        .await;
    app.assert_database_count("order_items", 2).await;
    app.assert_database_has(
        "order_items",
        json!({ "unit_price": 11_000, "quantity": 2, "subtotal": 22_000 }),
    )
    .await;
    app.assert_database_has(
        "payments",
        json!({ "status": "succeeded", "amount": 50_000, "cash_received": 60_000, "change_amount": 10_000 }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn insufficient_cash_is_rejected(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    let rice = create!(OutletMenuItem::factory() { outlet: &outlet, price: 50_000 }).await?;

    app.post(format!("/outlets/{}/orders", outlet.id))
        .acting_as(&user)
        .json(json!({
            "checkout_key": "7f3c2a91-0000-4000-8000-00000000e04b",
            "items": [{ "outlet_menu_item_id": rice.id, "quantity": 1 }],
            "cash_received": 45_000,
        }))
        .await
        .assert_invalid(&["cash_received"]);

    app.assert_database_empty("orders").await;
    app.assert_database_empty("payments").await;

    Ok(())
}

#[laravel::test]
async fn retrying_with_the_same_key_keeps_one_order(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    let rice = create!(OutletMenuItem::factory() { outlet: &outlet, price: 28_000 }).await?;
    let body = json!({
        "checkout_key": "7f3c2a91-0000-4000-8000-00000000e04b",
        "items": [{ "outlet_menu_item_id": rice.id, "quantity": 1 }],
        "cash_received": 30_000,
    });

    app.post(format!("/outlets/{}/orders", outlet.id))
        .acting_as(&user)
        .json(body.clone())
        .await;
    app.post(format!("/outlets/{}/orders", outlet.id))
        .acting_as(&user)
        .json(body)
        .await
        .assert_redirect();

    app.assert_database_count("orders", 1).await;
    app.assert_database_count("payments", 1).await;

    Ok(())
}

#[laravel::test]
async fn inactive_and_other_outlet_menu_items_are_rejected(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    let inactive = create!(OutletMenuItem::factory() { outlet: &outlet, is_active: false }).await?;
    let elsewhere = OutletMenuItem::factory().create().await?;

    app.post(format!("/outlets/{}/orders", outlet.id))
        .acting_as(&user)
        .json(json!({
            "checkout_key": "7f3c2a91-0000-4000-8000-00000000e04b",
            "items": [
                { "outlet_menu_item_id": inactive.id, "quantity": 1 },
                { "outlet_menu_item_id": elsewhere.id, "quantity": 1 },
            ],
            "cash_received": 500_000,
        }))
        .await
        .assert_invalid(&["items.0.outlet_menu_item_id"]);

    app.assert_database_empty("orders").await;

    Ok(())
}

#[laravel::test]
async fn an_empty_cart_is_rejected(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;

    app.post(format!("/outlets/{}/orders", outlet.id))
        .acting_as(&user)
        .json(json!({
            "checkout_key": "7f3c2a91-0000-4000-8000-00000000e04b",
            "items": [],
            "cash_received": 0,
        }))
        .await
        .assert_invalid(&["items"]);

    Ok(())
}

#[laravel::test]
async fn a_successful_checkout_flashes_a_toast(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    let rice = create!(OutletMenuItem::factory() { outlet: &outlet, price: 28_000 }).await?;

    app.post(format!("/outlets/{}/orders", outlet.id))
        .acting_as(&user)
        .json(json!({
            "checkout_key": "7f3c2a91-0000-4000-8000-00000000e04b",
            "items": [{ "outlet_menu_item_id": rice.id, "quantity": 1 }],
            "cash_received": 30_000,
        }))
        .follow_redirects()
        .await
        .assert_inertia()
        .component("Pos/Receipt")
        .flash("toast.title", "Pembayaran berhasil");

    Ok(())
}

#[laravel::test]
async fn the_receipt_shows_items_and_payment(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let outlet = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &outlet }).await?;
    let rice = create!(OutletMenuItem::factory() { outlet: &outlet, price: 28_000 }).await?;

    app.post(format!("/outlets/{}/orders", outlet.id))
        .acting_as(&user)
        .json(json!({
            "checkout_key": "7f3c2a91-0000-4000-8000-00000000e04b",
            "items": [{ "outlet_menu_item_id": rice.id, "quantity": 1 }],
            "cash_received": 30_000,
        }))
        .follow_redirects()
        .await
        .assert_inertia()
        .equals("order.outlet.name", outlet.name.clone())
        .has_count("order.order_items", 1)
        .equals("order.payments.0.change_amount", 2_000);

    Ok(())
}

#[laravel::test]
async fn order_numbers_count_up_per_outlet_and_ignore_retries(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let dago = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &dago }).await?;
    let kemang = Outlet::factory().create().await?;
    create!(OutletMembership::factory() { user: &user, outlet: &kemang }).await?;
    let dago_rice = create!(OutletMenuItem::factory() { outlet: &dago, price: 28_000 }).await?;
    let kemang_rice = create!(OutletMenuItem::factory() { outlet: &kemang, price: 28_000 }).await?;

    // The second request repeats the first key, as a cashier's retry would.
    for (outlet, menu, key) in [
        (&dago, &dago_rice, "7f3c2a91-0000-4000-8000-000000000001"),
        (&dago, &dago_rice, "7f3c2a91-0000-4000-8000-000000000001"),
        (&dago, &dago_rice, "7f3c2a91-0000-4000-8000-000000000002"),
        (&kemang, &kemang_rice, "7f3c2a91-0000-4000-8000-000000000003"),
    ] {
        app.post(format!("/outlets/{}/orders", outlet.id))
            .acting_as(&user)
            .json(json!({
                "checkout_key": key,
                "items": [{ "outlet_menu_item_id": menu.id, "quantity": 1 }],
                "cash_received": 30_000,
            }))
            .await
            .assert_redirect();
    }

    app.assert_database_count("orders", 3).await;
    for (outlet, number) in [(&dago, 1), (&dago, 2), (&kemang, 1)] {
        app.assert_database_has("orders", json!({ "outlet_id": outlet.id, "number": number }))
            .await;
    }
    app.assert_database_has("outlets", json!({ "id": dago.id, "last_order_number": 2 }))
        .await;

    Ok(())
}
