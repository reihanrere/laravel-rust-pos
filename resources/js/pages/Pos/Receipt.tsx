interface Props {
    order: { id: string; total: number; status: string };
}

export default function Receipt({ order }: Props) {
    return <div className="p-6">Struk {order.id}</div>;
}