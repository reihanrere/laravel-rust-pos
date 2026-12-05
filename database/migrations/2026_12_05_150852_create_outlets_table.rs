use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("outlets", |table| {
            table.uuid("id").primary();
            table.string("name");
            table.timestamps();
        })
        .await
}
