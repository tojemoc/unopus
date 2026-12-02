import type { UserRole } from '~/lib/authApi'

export const USER_ROLES: UserRole[] = ['viewer', 'editor', 'admin']

/** Rundown / piece mutations — viewers are read-only. */
export function canEditRundown(role: UserRole | undefined | null): boolean {
	return role === 'editor' || role === 'admin'
}

export function isAdminRole(role: UserRole | undefined | null): boolean {
	return role === 'admin'
}

export function roleLabel(role: UserRole): string {
	switch (role) {
		case 'viewer':
			return 'Viewer'
		case 'editor':
			return 'Editor'
		case 'admin':
			return 'Admin'
		default:
			return role
	}
}
