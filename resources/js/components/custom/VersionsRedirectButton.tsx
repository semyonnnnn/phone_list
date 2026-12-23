import { Link } from '@inertiajs/react';
import { IconDatabaseCog } from '@tabler/icons-react';


export const VersionsRedirectButton = () => {
    return (
        <Link
            href={route('versions.index')}
            title={'страница версий'}
            className={`inline-flex items-center justify-center h-9 bg-black text-white border hover:bg-[#222] transition-colors cursor-pointer gap-3 border-[.1rem]-white px-8 py-5`}
        >
            <span>страница версий</span>
            <IconDatabaseCog stroke={2} className="w-6 h-6" />
        </Link>
    );
};
