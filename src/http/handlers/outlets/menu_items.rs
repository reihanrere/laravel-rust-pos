use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Outlet, OutletMenuItem, OutletPolicy, User};

pub async fn index(user: Authenticated<User>, outlet: Outlet) -> laravel::Result<Page> {
    user.authorize(OutletPolicy::sell, &outlet).await?;

    let mut menu_items = outlet
        .outlet_menu_items()
        .filter(OutletMenuItem::is_active.eq(true))
        .with(OutletMenuItem::menu_item)
        .get()
        .await?;
    menu_items.sort_by(|a, b| a.menu_item.name.cmp(&b.menu_item.name));

    Ok(inertia::render(
        "Pos/Index",
        props! {
            outlet,
            menuItems => menu_items,
        },
    ))
}
