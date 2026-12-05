use laravel::inertia::{self, Page, props};
use laravel::pagination::{Paginator, current_page};
use serde::Serialize;

#[derive(Serialize)]
pub struct Activity {
    id: u64,
    actor: &'static str,
    action: String,
    at: String,
}

const TOTAL: u64 = 57;
const PER_PAGE: u64 = 15;

/// A long activity feed for the `LoadMoreList` demo, newest first.
pub async fn index() -> Page {
    let page = current_page();
    let first = (page - 1) * PER_PAGE;
    let activities = (first..TOTAL.min(first + PER_PAGE)).map(activity).collect();

    inertia::render(
        "Preview/LoadMore",
        props! {
            activities => inertia::scroll(Paginator::new(activities, TOTAL, PER_PAGE, page)),
        },
    )
}

fn activity(index: u64) -> Activity {
    let minutes = 21 * 60 - index * 7;
    let (actor, action) = match index % 4 {
        0 => ("Rani", format!("Transaksi #A-{} dibayar", 1100 - index)),
        1 => ("Dimas", "Stok Beras dikoreksi −2 kg".to_owned()),
        2 => ("Rani", format!("Order meja {} dikirim ke dapur", index % 12 + 1)),
        _ => ("Dimas", "Menu Es Teh Manis diubah".to_owned()),
    };

    Activity {
        id: TOTAL - index,
        actor,
        action,
        at: format!("{:02}:{:02}", minutes / 60, minutes % 60),
    }
}
