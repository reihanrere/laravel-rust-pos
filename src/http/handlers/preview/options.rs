use laravel::prelude::*;
use serde::Serialize;

#[laravel::query]
pub struct OptionSearch {
    #[default]
    q: String,
}

#[derive(Serialize)]
pub struct Choice {
    value: String,
    label: &'static str,
    description: &'static str,
}

const INGREDIENTS: &[(&str, &str)] = &[
    ("Air mineral galon", "galon"),
    ("Ayam fillet", "kg"),
    ("Ayam potong", "ekor"),
    ("Bawang merah", "kg"),
    ("Bawang putih", "kg"),
    ("Beras", "kg"),
    ("Cabai merah", "kg"),
    ("Cabai rawit", "kg"),
    ("Daun bawang", "ikat"),
    ("Daun jeruk", "ikat"),
    ("Es batu", "kg"),
    ("Garam", "kg"),
    ("Gula aren", "kg"),
    ("Gula pasir", "kg"),
    ("Jeruk nipis", "kg"),
    ("Kecap manis", "botol"),
    ("Kemiri", "kg"),
    ("Kol", "kg"),
    ("Kopi robusta", "kg"),
    ("Lengkuas", "kg"),
    ("Mentimun", "kg"),
    ("Mie telur", "kg"),
    ("Minyak goreng", "liter"),
    ("Saus sambal", "botol"),
    ("Saus tiram", "botol"),
    ("Santan", "liter"),
    ("Sawi hijau", "ikat"),
    ("Serai", "ikat"),
    ("Susu kental manis", "kaleng"),
    ("Teh melati", "pak"),
    ("Telur ayam", "kg"),
    ("Tomat", "kg"),
];

/// Ingredients whose name contains `q`, at most 20, for the `SearchSelect` demo.
pub async fn index(Query(search): Query<OptionSearch>) -> Json<Vec<Choice>> {
    let needle = search.q.trim().to_lowercase();

    Json(
        INGREDIENTS
            .iter()
            .enumerate()
            .filter(|(_, (name, _))| name.to_lowercase().contains(&needle))
            .take(20)
            .map(|(index, &(label, unit))| Choice {
                value: format!("ingredient-{}", index + 1),
                label,
                description: unit,
            })
            .collect(),
    )
}
