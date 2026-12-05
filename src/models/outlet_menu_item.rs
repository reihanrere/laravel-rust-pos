use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::models::{MenuItem, Outlet};

#[model]
pub struct OutletMenuItem {
    pub id: Uuid,
    pub outlet_id: Uuid,
    pub menu_item_id: Uuid,
    pub price: i64,
    #[default]
    pub is_active: bool,

    #[serde(skip)]
    pub created_at: Timestamp,
    #[serde(skip)]
    pub updated_at: Timestamp,

    #[belongs_to]
    pub outlet: BelongsTo<Outlet>,
    #[belongs_to]
    pub menu_item: BelongsTo<MenuItem>,
}

#[factory(OutletMenuItem)]
pub struct OutletMenuItemFactory;

impl OutletMenuItemFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<OutletMenuItem> {
        create!(OutletMenuItem {
            outlet: Outlet::factory(),
            menu_item: MenuItem::factory(),
            price: fake.number(5_000..=100_000),
        })
    }
}
