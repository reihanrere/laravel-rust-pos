use crate::models::{
    Order, OrderItem, OrderStatus, Outlet, OutletMenuItem, OutletPolicy, Payment, PaymentMethod, PaymentStatus, User,
};
use laravel::http::Query;
use laravel::inertia::{Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::{Timestamp, civil::Date};
use laravel::validation::invalid;
use laravel::{db, inertia, input};
use serde::Serialize;
use serde_json::json;
use std::collections::{HashMap, HashSet};

#[derive(Serialize)]
pub struct StatusStat {
    count: u64,
    total: i64,
}

// Outlets have no timezone column yet, and every branch is in WIB.
const OUTLET_TIMEZONE: &str = "Asia/Jakarta";

type Period = Option<(Timestamp, Timestamp)>;

fn day_period(date: Date) -> laravel::Result<(Timestamp, Timestamp)> {
    let start = date.in_tz(OUTLET_TIMEZONE)?;
    let end = date.tomorrow()?.in_tz(OUTLET_TIMEZONE)?;

    Ok((start.timestamp(), end.timestamp()))
}

// Accepts "142", "0142" or "DGO-0142". Anything else matches no order.
fn searched_number(search: &str) -> i64 {
    search
        .rsplit(['-', '#'])
        .next()
        .and_then(|digits| digits.trim().parse().ok())
        .unwrap_or(0)
}

async fn status_stat(outlet: &Outlet, status: OrderStatus, period: Period) -> laravel::Result<StatusStat> {
    let orders = || {
        outlet
            .orders()
            .filter(Order::status.eq(status))
            .when_some(period, |query, (start, end)| {
                query
                    .filter(Order::created_at.ge(start))
                    .filter(Order::created_at.lt(end))
            })
    };

    Ok(StatusStat {
        count: orders().count().await?,
        total: orders().sum(Order::total).await?.unwrap_or(0),
    })
}

#[laravel::query]
#[derive(Serialize)]
pub struct OrderFilters {
    status: Option<OrderStatus>,
    date: Option<Date>,
    q: Option<String>,
    #[default = 1]
    #[validate(min_value(1))]
    page: u32,
}
pub async fn index(
    user: Authenticated<User>,
    outlet: Outlet,
    Query(filters): Query<OrderFilters>,
) -> laravel::Result<Page> {
    user.authorize(OutletPolicy::sell, &outlet).await?;

    let period = filters.date.map(day_period).transpose()?;
    let number = filters.q.as_deref().map(searched_number);

    let orders = outlet
        .orders()
        .when_some(period, |query, (start, end)| {
            query
                .filter(Order::created_at.ge(start))
                .filter(Order::created_at.lt(end))
        })
        .when_some(number, |query, number| query.filter(Order::number.eq(number)))
        .when_some(filters.status, |query, status| query.filter(Order::status.eq(status)))
        .latest(Order::created_at)
        .with((Order::order_items, Order::payments))
        .paginate(10)
        .await?
        .with_query_string();

    let paid = status_stat(&outlet, OrderStatus::Paid, period).await?;
    let pending = status_stat(&outlet, OrderStatus::Pending, period).await?;
    let cancelled = status_stat(&outlet, OrderStatus::Cancelled, period).await?;
    let average_paid = paid.total.checked_div(paid.count as i64).unwrap_or(0);
    let stats = json!({ "paid": paid, "pending": pending, "cancelled": cancelled, "average_paid": average_paid });

    Ok(inertia::render(
        "Orders/Index",
        props! { outlet, orders, filters, stats },
    ))
}

#[input]
#[validate(anyone)]
pub struct StoreOrder {
    #[validate(required)]
    checkout_key: Uuid,
    #[validate(bail, required, max_items(50))]
    items: Vec<StoreOrderItem>,
    #[validate(required, min_value(0))]
    cash_received: i64,
}

#[laravel::input]
pub struct StoreOrderItem {
    #[validate(required)]
    outlet_menu_item_id: Uuid,
    #[validate(required, min_value(1), max_value(99))]
    quantity: i32,
}

pub async fn store(
    user: Authenticated<User>,
    outlet: Outlet,
    Valid(input): Valid<StoreOrder>,
) -> laravel::Result<Redirect> {
    user.authorize(OutletPolicy::sell, &outlet).await?;
    if let Some(order) = Order::query()
        .filter(Order::outlet_id.eq(outlet.id))
        .filter(Order::checkout_key.eq(input.checkout_key))
        .first()
        .await?
    {
        return Ok(redirect!(show, &order));
    }

    let ids: Vec<Uuid> = input.items.iter().map(|item| item.outlet_menu_item_id).collect();
    let menu_items: HashMap<Uuid, OutletMenuItem> = outlet
        .outlet_menu_items()
        .filter(OutletMenuItem::is_active.eq(true))
        .filter(OutletMenuItem::id.is_in(&ids))
        .with(OutletMenuItem::menu_item)
        .get()
        .await?
        .into_iter()
        .map(|menu| (menu.id, menu))
        .collect();

    let mut seen = HashSet::new();
    let mut total: i64 = 0;
    for (index, item) in input.items.iter().enumerate() {
        if !seen.insert(item.outlet_menu_item_id) {
            invalid!(format!("items.{index}.outlet_menu_item_id") => "Menu ini sudah ada di pesanan.");
        }
        let Some(menu) = menu_items.get(&item.outlet_menu_item_id) else {
            invalid!(format!("items.{index}.outlet_menu_item_id") => "Menu tidak tersedia di outlet ini.");
        };
        total += menu.price * i64::from(item.quantity);
    }

    if input.cash_received < total {
        invalid!(cash_received => format!("Uang kurang Rp{}.", total - input.cash_received));
    }

    let saved = db::transaction(async |_| {
        let mut locked = Outlet::query()
            .filter(Outlet::id.eq(outlet.id))
            .lock_for_update()
            .first_or_fail()
            .await?;
        update!(locked { last_order_number += 1 }).await?;

        let order = create!(Order {
            outlet: &outlet,
            checkout_key: input.checkout_key,
            status: OrderStatus::Paid,
            total,
            number: locked.last_order_number
        })
        .await?;

        for item in &input.items {
            let menu = &menu_items[&item.outlet_menu_item_id];
            create!(OrderItem {
                order: &order,
                outlet_menu_item: menu,
                menu_name: &menu.menu_item.name,
                unit_price: menu.price,
                quantity: item.quantity,
                subtotal: menu.price * i64::from(item.quantity),
            })
            .await?;
        }

        create!(Payment {
            order: &order,
            method: PaymentMethod::Cash,
            status: PaymentStatus::Succeeded,
            amount: total,
            cash_received: input.cash_received,
            change_amount: input.cash_received - total,
            paid_at: laravel::now(),
        })
        .await?;

        Ok(order)
    })
    .await;

    match saved {
        Ok(order) => {
            inertia::flash("toast", json!({ "type": "success", "title": "Pembayaran berhasil" }))?;
            Ok(redirect!(show, &order))
        }
        Err(error) if db::is_unique_violation(&error) => {
            let order = Order::query()
                .filter(Order::outlet_id.eq(outlet.id))
                .filter(Order::checkout_key.eq(input.checkout_key))
                .first_or_fail()
                .await?;
            Ok(redirect!(show, &order))
        }
        Err(error) => Err(error),
    }
}

pub async fn show(user: Authenticated<User>, mut order: Order) -> laravel::Result<Page> {
    order.load((Order::outlet, Order::order_items, Order::payments)).await?;
    user.authorize(OutletPolicy::sell, &order.outlet).await?;

    Ok(inertia::render("Pos/Receipt", props! { order }))
}
