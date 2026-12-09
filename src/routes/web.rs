use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;
use laravel::routing::resource;

use crate::http::handlers::outlets;

pub fn routes(route: &mut Router) {
    resource!(outlets::menu_items::{index});
    resource!(outlets::orders::{index, store, show}).shallow();

    route.inertia("/login", "Auth/Login");

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
