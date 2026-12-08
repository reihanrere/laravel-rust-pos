use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;
use laravel::{Enum, model::BelongsTo};
use serde::{Deserialize, Serialize};

use crate::models::{OrderItem, Outlet, Payment};

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum OrderStatus {
    Pending,
    Paid,
    Cancelled,
}

#[model]
pub struct Order {
    pub id: Uuid,
    pub outlet_id: Uuid,
    pub shift_id: Option<Uuid>,
    pub checkout_key: Uuid,
    pub number: i64,
    #[default]
    pub status: OrderStatus,
    pub total: i64,
    #[serde(skip)]
    pub created_at: Timestamp,
    #[serde(skip)]
    pub updated_at: Timestamp,

    #[belongs_to]
    pub outlet: BelongsTo<Outlet>,

    #[has_many]
    pub order_items: HasMany<OrderItem>,

    #[has_many]
    pub payments: HasMany<Payment>,
}

#[factory(Order)]
pub struct OrderFactory;

impl OrderFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Order> {
        create!(Order {
            outlet: Outlet::factory(),
            checkout_key: fake.uuid(),
            total: fake.number(10_000..=500_000),
            number: fake.number(1..=1_000_000),
        })
    }

    pub fn paid(self) -> Self {
        self.state(|order, _| order.status(OrderStatus::Paid))
    }

    pub fn cancelled(self) -> Self {
        self.state(|order, _| order.status(OrderStatus::Cancelled))
    }
}
