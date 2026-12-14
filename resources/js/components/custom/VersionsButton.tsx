import { Link } from '@inertiajs/react';
import { IconDatabaseCog, IconHome2 } from '@tabler/icons-react';

interface VersionsButtonProps {
    className?: string;
}

export const VersionsButton = ({ className = '' }: VersionsButtonProps) => {

    const current_link = route().current('phones.*') ? 'versions.index' : 'phones.index';



    return (
        <Link
            href={route(current_link)}
            title="версии"
            className={`inline-flex items-center justify-center h-9 px-3 bg-black text-white border border-black hover:bg-[#222] transition-colors cursor-pointer ${className}`}
        >
            <IconDatabaseCog stroke={2} className="w-6 h-6" />
            <IconHome2 stroke={2} />
        </Link>
    );
};
