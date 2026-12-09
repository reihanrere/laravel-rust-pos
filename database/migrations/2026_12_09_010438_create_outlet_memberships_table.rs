use laravel::db::{AnyTransaction, col};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("outlet_memberships", |table| {
            table.uuid("id").primary();
            table.foreign_uuid("user_id").constrained().restrict_on_delete();
            table.foreign_uuid("outlet_id").constrained().restrict_on_delete();
            table.string("role");
            table.timestamps();

            table.unique(["user_id", "outlet_id"]);
            table.check(
                "outlet_memberships_role_check",
                col("role").is_in(["owner", "cashier", "kitchen"]),
            );
        })
        .await
}
