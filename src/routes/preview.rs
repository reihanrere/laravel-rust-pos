use laravel::prelude::*;

use crate::http::handlers::preview;

pub fn routes(route: &mut Router) {
    route.inertia("/_preview", "Preview/Components");
    route.get("/_preview/options", preview::options::index);
    route.get("/_preview/load-more", preview::activity::index);
    route.inertia("/_preview/menu", "Preview/Menu");
    route.inertia("/_preview/tutup-shift", "Preview/ShiftClose");
    route.inertia("/_preview/kasir", "Preview/Kasir");
    route.inertia("/_preview/dapur", "Preview/Kitchen");
    route.inertia("/_preview/login", "Preview/Login");
    route.inertia("/_preview/pilih-outlet", "Preview/PickOutlet");
}
