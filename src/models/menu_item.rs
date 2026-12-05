use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::models::OutletMenuItem;

#[model]
pub struct MenuItem {
    pub id: Uuid,
    pub name: String,
    #[serde(skip)]
    pub created_at: Timestamp,
    #[serde(skip)]
    pub updated_at: Timestamp,

    #[has_many]
    pub outlet_menu_items: HasMany<OutletMenuItem>,
}

#[factory(MenuItem)]
pub struct MenuItemFactory;

impl MenuItemFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<MenuItem> {
        create!(MenuItem { name: fake.word() })
    }
}
