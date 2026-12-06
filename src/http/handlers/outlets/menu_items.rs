use laravel::inertia::{self, Page, props};

use crate::models::{Outlet, OutletMenuItem};

pub async fn index(outlet: Outlet) -> laravel::Result<Page> {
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
