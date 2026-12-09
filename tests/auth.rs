use app::models::{OutletMembership, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn users_can_log_in(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?; // password factory: "password"

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to("/outlets") // ganti saat point 6
        .assert_authenticated_as(&user);

    Ok(())
}

#[laravel::test]
async fn wrong_password_is_rejected(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "salah")])
        .await
        .assert_invalid(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn users_can_log_out(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/logout")
        .acting_as(&user)
        .await
        .assert_redirect_to("/login")
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn users_only_see_their_own_outlets(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let membership = create!(OutletMembership::factory() { user: &user }).await?;
    OutletMembership::factory().create().await?;

    app.get("/outlets")
        .acting_as(&user)
        .await
        .assert_inertia()
        .component("Auth/PickOutlet")
        .has_count("memberships", 1)
        .equals("memberships.0.outlet.id", membership.outlet_id.to_string());

    Ok(())
}
