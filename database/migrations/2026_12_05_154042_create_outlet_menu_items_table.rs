use laravel::db::{AnyTransaction, col};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("outlet_menu_items", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("outlet_id").constrained().restrict_on_delete();
            table.foreign_uuid("menu_item_id").constrained().restrict_on_delete();
            table.big_integer("price");
            table.boolean("is_active").default(true);
            table.timestamps();

            table.unique(["outlet_id", "menu_item_id"]);
            table.check("outlet_menu_items_price_check", col("price").ge(0));
        })
        .await
}
