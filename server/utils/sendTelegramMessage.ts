export default async (obj: {
	text: string
	parse_mode?: 'Markdown' | 'MarkdownV2' | 'HTML'
}) => {
	try {
		const got = await fetch(
			`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
			{
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Accept': 'application/json'
				},
				body: JSON.stringify({
					chat_id: process.env.TELEGRAM_CHAT_ID,
					...obj
				})
			}
		)
		if (!got.ok) {
			const body = await got.text()
			if (!body) {
				throw new Error(`Telegram API error: ${got.status} ${got.statusText}`)
			}
			throw new Error(
				`Telegram API error: ${got.status} ${got.statusText}\n${await got.text()}`
			)
		}
	} catch (e) {
		console.error(e)
	}
}
