const pad2 = (value: number) => String(value).padStart(2, '0')

/** Format local editorial timestamps as DD.MM.YYYY, HH:mm:ss. */
export function formatDateTime(timestamp: string | number | Date): string {
	const date = timestamp instanceof Date ? timestamp : new Date(timestamp)
	if (Number.isNaN(date.getTime())) return ''
	return `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}.${date.getFullYear()}, ${pad2(
		date.getHours()
	)}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`
}
