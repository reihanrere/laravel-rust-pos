use crate::models::{OutletMembership, User};
use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::{Value, json};

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let demo = if request.path().starts_with("/_preview") {
            Some(request.query::<DemoPersona>().await?)
        } else {
            None
        };

        let user: Option<User> = request.user().await?;

        let memberships = match &user {
            Some(user) => {
                OutletMembership::query()
                    .filter(OutletMembership::user_id.eq(user.id))
                    .with(OutletMembership::outlet)
                    .get()
                    .await?
            }
            None => Default::default(),
        };

        let active = memberships
            .iter()
            .find(|m| request.path().starts_with(&format!("/outlets/{}/", m.outlet_id)))
            .or_else(|| memberships.first());

        let auth_user = user.as_ref().zip(active).map(|(user, m)| {
            let initials: String = user
                .name
                .split_whitespace()
                .take(2)
                .filter_map(|w| w.chars().next())
                .collect();
            json!({ "name": user.name, "initials": initials, "role": m.role })
        });
        let outlets: Vec<Value> = memberships
            .iter()
            .map(|m| json!({ "id": m.outlet_id, "name": m.outlet.name }))
            .collect();
        let active_outlet = active.map(|m| json!({ "id": m.outlet_id, "name": m.outlet.name }));

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            auth => json!({ "user": demo.as_ref().map(DemoPersona::user).or(auth_user) }),
            outlets => demo.as_ref().map_or(json!(outlets), |_| demo_outlets()),
            activeOutlet => demo.as_ref().map(DemoPersona::active_outlet).or(active_outlet),
            shift => demo.as_ref().and_then(DemoPersona::shift),
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}

/// Stand-in user, outlets and shift for local development until authentication exists.
/// `?persona=cashier` switches to the cashier, `?shift=none` closes the shift and `?outlet=demo-kemang`
/// makes Kemang the active outlet (what the sidebar's outlet switcher sends).
#[laravel::query]
struct DemoPersona {
    #[default]
    persona: String,
    #[default]
    shift: String,
    #[default]
    outlet: String,
}

impl DemoPersona {
    fn is_cashier(&self) -> bool {
        self.persona == "cashier"
    }

    fn user(&self) -> Value {
        if self.is_cashier() {
            json!({ "name": "Rani Pratiwi", "initials": "RP", "role": "cashier" })
        } else {
            json!({ "name": "Dimas Pratama", "initials": "DP", "role": "owner" })
        }
    }

    fn active_outlet(&self) -> Value {
        let outlets = demo_outlets();
        let chosen = outlets
            .as_array()
            .and_then(|all| all.iter().find(|outlet| outlet["id"] == self.outlet.as_str()));

        chosen.unwrap_or(&outlets[0]).clone()
    }

    fn shift(&self) -> Option<Value> {
        (self.shift != "none").then(|| json!({ "number": 12, "openedAt": "08:02", "cashier": "Rani" }))
    }
}

fn demo_outlets() -> Value {
    json!([
        { "id": "demo-dago", "name": "Cabang Dago" },
        { "id": "demo-kemang", "name": "Cabang Kemang" },
    ])
}
