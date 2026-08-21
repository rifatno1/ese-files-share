export type EachNotificationType = {
	message: string
	isError: boolean
	key: string
	timeoutID: any
}

export function setNotification(message: string, isError: boolean = false) {
	if (import.meta.server) return

	const notifications = useState<EachNotificationType[]>(
		'notifications',
		() => []
	)

	const key = globalThis.crypto.randomUUID()
	const timeoutID = setTimeout(() => {
		const ind = notifications.value.findIndex(el => el.key === key)
		if (ind === -1) return
		notifications.value.splice(ind, 1)
	}, 8 * 1000)

	notifications.value.push({
		message,
		isError,
		key,
		timeoutID
	})
}

export function getNotification() {
	return useState<EachNotificationType[]>('notifications', () => [])
}
