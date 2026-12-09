pub mod menu_items;
pub mod orders;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{OutletMembership, User};

#[laravel::auth::page(home)]
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let memberships = OutletMembership::query()
        .filter(OutletMembership::user_id.eq(user.id))
        .with(OutletMembership::outlet)
        .get()
        .await?;

    Ok(inertia::render("Auth/PickOutlet", props! { user, memberships }))
}
