use crate::models::{Outlet, User};
use laravel::Enum;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum OutletRole {
    Owner,
    Cashier,
    Kitchen,
}

#[model]
pub struct OutletMembership {
    pub id: Uuid,
    pub user_id: Uuid,
    pub outlet_id: Uuid,
    pub role: OutletRole,

    #[serde(skip)]
    pub created_at: Timestamp,
    #[serde(skip)]
    pub updated_at: Timestamp,

    #[belongs_to]
    pub outlet: BelongsTo<Outlet>,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

#[factory(OutletMembership)]
pub struct OutletMembershipFactory;

impl OutletMembershipFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<OutletMembership> {
        create!(OutletMembership {
            user: User::factory(),
            outlet: Outlet::factory(),
            role: OutletRole::Cashier,
        })
    }
}
