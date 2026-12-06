use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;
use laravel::{Enum, model::BelongsTo};
use serde::{Deserialize, Serialize};

use crate::models::Order;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PaymentStatus {
    Pending,
    Succeeded,
    Failed,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PaymentMethod {
    Cash,
}

#[model]
pub struct Payment {
    pub id: Uuid,
    pub order_id: Uuid,
    pub method: PaymentMethod,
    #[default]
    pub status: PaymentStatus,
    pub amount: i64,
    pub cash_received: Option<i64>,
    pub change_amount: Option<i64>,
    pub provider_reference: Option<String>,
    pub paid_at: Option<Timestamp>,
    #[serde(skip)]
    pub created_at: Timestamp,
    #[serde(skip)]
    pub updated_at: Timestamp,

    #[belongs_to]
    pub order: BelongsTo<Order>,
}

#[factory(Payment)]
pub struct PaymentFactory;

impl PaymentFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Payment> {
        let amount: i64 = fake.number(10_000..=500_000);

        create!(Payment {
            order: Order::factory(),
            method: PaymentMethod::Cash,
            amount,
            cash_received: amount,
            change_amount: 0,
        })
    }

    pub fn succeeded(self) -> Self {
        self.state(|payment, _| payment.status(PaymentStatus::Succeeded).paid_at(laravel::now()))
    }

    pub fn failed(self) -> Self {
        self.state(|payment, _| payment.status(PaymentStatus::Failed))
    }
}
