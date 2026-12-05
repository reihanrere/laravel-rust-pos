interface MenuItem {
    id: string;
    price: number;
    menu_item: { name: string };
}

interface Props {
    outlet: { id: string; name: string };
    menuItems: MenuItem[];
}

export default function Index({ outlet, menuItems }: Props) {
    return (
        <main className="p-6">
            <h1 className="text-xl font-semibold">{outlet.name}</h1>
            <ul className="mt-4 space-y-2">
                {menuItems.map((item) => (
                    <li key={item.id} className="flex justify-between">
                        <span>{item.menu_item.name}</span>
                        <span>Rp{item.price.toLocaleString('id-ID')}</span>
                    </li>
                ))}
            </ul>
        </main>
    );
}
