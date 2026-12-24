import { Link } from '@inertiajs/react';
import { IconHome2 } from '@tabler/icons-react';
////////////////////////////////////////////////////////////////
import { HeaderButtonProps } from '@/types';

export const HomeButton = ({ className = '' }: HeaderButtonProps) => {

    const href = 'phones.index';
    const title = 'главная';
    const Icon = IconHome2;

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
