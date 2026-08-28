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
