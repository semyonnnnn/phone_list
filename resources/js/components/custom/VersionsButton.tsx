import { Link } from '@inertiajs/react';
import { IconDatabaseCog } from '@tabler/icons-react';
////////////////////////////////////////////////////////////////
import { HeaderButtonProps } from '@/types';

export const VersionsButton = ({ className = '' }: HeaderButtonProps) => {

    const href = 'versions.index';
    const title = 'версии';
    const Icon = IconDatabaseCog;

    return (
        <Link
            href={route(href)}
            title={title}
            className={`inline-flex items-center justify-center h-9 px-3 text-black border hover:bg-black hover:text-white transition-colors cursor-pointer ${className} border-l border-b border-0`}
        >
            <Icon stroke={2} className="w-6 h-6" />
        </Link>
    );
};
