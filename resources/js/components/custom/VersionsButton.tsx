import { Link } from '@inertiajs/react';
import { IconDatabaseCog, IconHome2 } from '@tabler/icons-react';

interface VersionsButtonProps {
    className?: string;
}

export const VersionsButton = ({ className = '' }: VersionsButtonProps) => {

    const isVersions = route().current('versions.*');

    const { href, title, Icon } = isVersions ?
        {
            href: 'phones.index',
            title: 'главная',
            Icon: IconHome2,
        } : {
            href: 'versions.index',
            title: 'версии',
            Icon: IconDatabaseCog,
        };



    return (
        <Link
            href={route(href)}
            title={title}
            className={`inline-flex items-center justify-center h-9 px-3 bg-black text-white border border-black hover:bg-[#222] transition-colors cursor-pointer ${className}`}
        >
            <Icon stroke={2} className="w-6 h-6" />
        </Link>
    );
};
