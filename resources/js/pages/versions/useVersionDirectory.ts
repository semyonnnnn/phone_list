
import { VersionPageProps } from "@/pages/versions/types"

export function usePhoneDirectory(
    flash: VersionPageProps['flash'],
    isDatabaseEmpty: boolean,
) {
    return { isDatabaseEmpty };
}