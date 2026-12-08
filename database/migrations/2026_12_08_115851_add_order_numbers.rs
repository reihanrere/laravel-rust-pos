use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("outlets", |table| {
            table.string("code").default("OUT");
            table.big_integer("last_order_number").default(0);
        })
        .await?;
    tx.schema()
        .alter("orders", |table| {
            table.big_integer("number").default(0);
        })
        .await?;
    tx.query("UPDATE orders SET number = n.rn FROM (SELECT id, row_number() OVER (PARTITION BY outlet_id ORDER BY created_at, id) AS rn FROM orders) AS n WHERE orders.id = n.id").statement().await?;
    tx.query("UPDATE outlets SET last_order_number = (SELECT COALESCE(MAX(number), 0) FROM orders WHERE orders.outlet_id = outlets.id)").statement().await?;
    tx.query("UPDATE outlets SET code = 'DGO' WHERE name = 'Cabang Dago'").statement().await?;
    tx.schema()
        .alter("orders", |table| {
            table.unique(["outlet_id", "number"]);
        })
        .await?;

    Ok(())
}
