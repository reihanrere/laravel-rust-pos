use laravel::inertia::{self, Page, props};

use crate::models::{Outlet, OutletMenuItem};

pub async fn index(outlet: Outlet) -> laravel::Result<Page> {
    let menu_items = outlet
        .outlet_menu_items()
        .filter(OutletMenuItem::is_active.eq(true))
        .with(OutletMenuItem::menu_item)
        .get()
        .await?;

    Ok(inertia::render(
        "Outlets/MenuItems/Index",
        props! {
            outlet,
            menuItems => menu_items,
        },
    ))
}
