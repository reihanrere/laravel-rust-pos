use laravel::auth::{Access, policy};
use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;

use crate::models::{Order, OutletMembership, OutletMenuItem, OutletRole, User};

#[model]
pub struct Outlet {
    pub id: Uuid,
    pub name: String,
    pub code: String,
    pub last_order_number: i64,

    #[serde(skip)]
    pub created_at: Timestamp,
    #[serde(skip)]
    pub updated_at: Timestamp,

    #[has_many]
    pub outlet_menu_items: HasMany<OutletMenuItem>,

    #[has_many]
    pub orders: HasMany<Order>,
}

pub struct OutletPolicy;

#[policy]
impl OutletPolicy {
    pub async fn sell(user: &User, outlet: &Outlet) -> laravel::Result<Access> {
        let allowed = OutletMembership::query()
            .filter(OutletMembership::user_id.eq(user.id))
            .filter(OutletMembership::outlet_id.eq(outlet.id))
            .filter(OutletMembership::role.is_in([OutletRole::Owner, OutletRole::Cashier]))
            .exists()
            .await?;

        Ok(if allowed {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        })
    }
}

#[factory(Outlet)]
pub struct OutletFactory;

impl OutletFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Outlet> {
        create!(Outlet {
            name: fake.company(),
            code: fake.alphanumeric(3).to_uppercase(),
            last_order_number: 0
        })
    }
}
