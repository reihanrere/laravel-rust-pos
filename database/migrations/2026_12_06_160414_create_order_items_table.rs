use laravel::db::{AnyTransaction, col};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("order_items", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("order_id").constrained().restrict_on_delete();
            table
                .foreign_uuid("outlet_menu_item_id")
                .constrained()
                .restrict_on_delete();
            table.string("menu_name");
            table.big_integer("unit_price");
            table.integer("quantity");
            table.big_integer("subtotal");
            table.timestamp("created_at").use_current();

            table.check("order_items_quantity_check", col("quantity").gt(0));
            table.check("order_items_unit_price_check", col("unit_price").ge(0));
            table.check("order_items_subtotal_check", col("subtotal").ge(0));
        })
        .await
}
