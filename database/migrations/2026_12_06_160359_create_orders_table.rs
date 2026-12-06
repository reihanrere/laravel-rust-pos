use laravel::db::{AnyTransaction, col};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("orders", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("outlet_id").constrained().restrict_on_delete();
            table.uuid("shift_id").nullable();
            table.uuid("checkout_key").unique();
            table.string("status").default("pending");
            table.big_integer("total");
            table.timestamps();

            table.check(
                "orders_status_check",
                col("status").is_in(["pending", "paid", "cancelled"]),
            );
            table.check("orders_total_check", col("total").ge(0));
        })
        .await
}
