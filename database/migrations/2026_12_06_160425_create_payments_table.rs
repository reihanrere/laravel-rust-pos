use laravel::db::{AnyTransaction, col};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("payments", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("order_id").constrained().restrict_on_delete();
            table.string("method");
            table.string("status").default("pending");
            table.big_integer("amount");
            table.big_integer("cash_received").nullable();
            table.big_integer("change_amount").nullable();
            table.string("provider_reference").nullable().unique();
            table.timestamp("paid_at").nullable();
            table.timestamps();

            table.check(
                "payments_status_check",
                col("status").is_in(["pending", "succeeded", "failed"]),
            );
            table.check("payments_method_check", col("method").is_in(["cash"]));
            table.check("payments_amount_check", col("amount").ge(0));
        })
        .await?;

    tx.query(
        "CREATE UNIQUE INDEX payments_order_id_succeeded_unique
         ON payments (order_id)
         WHERE status = 'succeeded'",
    )
    .statement()
    .await?;

    Ok(())
}
