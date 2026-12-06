use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::models::{Order, OutletMenuItem};

#[model]
pub struct OrderItem {
    pub id: Uuid,
    pub order_id: Uuid,
    pub outlet_menu_item_id: Uuid,
    pub menu_name: String,
    pub unit_price: i64,
    pub quantity: i32,
    pub subtotal: i64,
    #[serde(skip)]
    pub created_at: Timestamp,

    #[belongs_to]
    pub order: BelongsTo<Order>,

    #[belongs_to]
    pub outlet_menu_item: BelongsTo<OutletMenuItem>,
}

#[factory(OrderItem)]
pub struct OrderItemFactory;

impl OrderItemFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<OrderItem> {
        let unit_price: i64 = fake.number(5_000..=100_000);
        let quantity: i32 = fake.number(1..=5);

        create!(OrderItem {
            order: Order::factory(),
            outlet_menu_item: OutletMenuItem::factory(),
            menu_name: fake.word(),
            unit_price,
            quantity,
            subtotal: unit_price * i64::from(quantity),
        })
    }
}
