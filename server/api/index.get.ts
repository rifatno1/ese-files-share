export default defineEventHandler(async event => {
	const { res } = modifyH3(event)
	try {
		return res.send({
			status: 'success',
			message: 'API is working correctly',
			timestamp: Date.now()
		})
	} catch (e) {
		console.error(e)
		return res.sendStatus(500)
	}
})
