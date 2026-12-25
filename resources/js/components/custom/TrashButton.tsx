import { Link } from '@inertiajs/react';
import { IconTrash } from '@tabler/icons-react';
////////////////////////////////////////////////////////////////
import { HeaderButtonProps } from '@/types';

export const TrashButton = ({ className = '' }: HeaderButtonProps) => {

    const href = 'trash.index';
    const title = 'корзина';
    const Icon = IconTrash;

    return (
        <Link
            href={route(href)}
            title={title}
            className={`inline-flex items-center justify-center h-9 px-3 text-black border hover:bg-black hover:text-white transition-colors cursor-pointer ${className} border-l border-t border-0`}
        >
            <Icon stroke={2} className="w-6 h-6" />
        </Link>
    );
};
