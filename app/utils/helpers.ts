export function convertBytesToReadableSize(bytes: number): string {
	if (bytes === 0) return '0 Bytes'
	const k = 1024
	const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
	const i = Math.floor(Math.log(bytes) / Math.log(k))
	return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function parseDate(date?: number) {
	if (!date || typeof date !== 'number') return 'Unknown Time'
	try {
		let d = new Date(date)
		return (
			d.toLocaleDateString('en-US', {
				year: 'numeric',
				month: 'short',
				day: 'numeric'
			}) +
			' at ' +
			d.toLocaleTimeString('en-US')
		)
	} catch (e) {
		return 'Unknown Time'
	}
}
